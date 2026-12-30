import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams, useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { X, Send, Video } from "lucide-react";
import SkillEndorsements from "@/components/members/SkillEndorsements";
import TrainingsSection from "@/components/members/TrainingsSection";
import MemberSubstackFeed from "@/components/members/MemberSubstackFeed";
import ProfileReviewsSection from "@/components/members/ProfileReviewsSection";
import { safeUrl } from "@/lib/safeUrl";
import PageMeta from "@/components/shared/PageMeta";
import { Button } from "@/components/ui/button";
import VideoInput from "@/components/shared/VideoInput";
import { toast } from "sonner";
import QuickAccessBar from "@/components/shared/QuickAccessBar";
import ProfileHero from "@/components/members/profile/ProfileHero";
import ProfileSection from "@/components/members/profile/ProfileSection";
import ProfileAbout from "@/components/members/profile/ProfileAbout";
import ProfileAvailability from "@/components/members/profile/ProfileAvailability";
import ProfileExperience from "@/components/members/profile/ProfileExperience";
import ProfileSkills from "@/components/members/profile/ProfileSkills";
import ProfileExchange from "@/components/members/profile/ProfileExchange";
import ProfileSidebar from "@/components/members/profile/ProfileSidebar";
import ProfileViewersCard from "@/components/members/ProfileViewersCard";

export default function MemberProfileView() {
  const navigate = useNavigate();
  const { slug: routeSlug } = useParams();
  const urlParams = new URLSearchParams(window.location.search);
  const slug = routeSlug || decodeURIComponent(window.location.pathname.split("/").pop());
  const profileId = urlParams.get("id"); // Fallback for old links

  // Legacy email-based profile URLs (/profile/<email>) must never render in place —
  // they leak the member's email in the address bar, history, and analytics.
  // Resolve the canonical slug and redirect; if none exists, fall through to "not found".
  const isEmailSlug = !!(slug && slug.includes('@'));
  useEffect(() => {
    if (!isEmailSlug) return;
    let cancelled = false;
    (async () => {
      try {
        const r = await base44.entities.MemberProfile.filter({ user_email: slug, status: "approved" });
        if (cancelled || !r.length) return;
        const p = r[0];
        // Email-in-URL leak guard: ALWAYS redirect an email-slug URL to the
        // canonical profile path (slug, falling back to id) — never render an
        // email address in the address bar, browser history, or analytics.
        const canonical = p.slug || p.id;
        if (canonical && canonical !== slug) {
          navigate(`/profile/${canonical}`, { replace: true });
        }
      } catch {}
    })();
    return () => { cancelled = true; };
  }, [isEmailSlug, slug, navigate]);
  const [user, setUser] = useState(null);
  const [myProfile, setMyProfile] = useState(null);
  const [isFollowing, setIsFollowing] = useState(false);
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [messageSubject, setMessageSubject] = useState("");
  const [messageContent, setMessageContent] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return base44.auth.redirectToLogin();
      const me = await base44.auth.me();
      setUser(me);
      const mp = await base44.entities.MemberProfile.filter({ user_email: me.email });
      setMyProfile(mp[0] || null);
    })();
  }, []);

  // Keyboard dismissal for the message dialog.
  useEffect(() => {
    if (!showMessageModal) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") setShowMessageModal(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [showMessageModal]);

  const { data: profile, isLoading } = useQuery({
    queryKey: ["member-profile", slug, profileId],
    queryFn: async () => {
      let r = [];
      if (slug && slug !== "MemberProfileView" && !slug.includes('@')) {
        r = await base44.entities.MemberProfile.filter({ slug: slug, status: "approved" });
      }
      // Never look up a record by an email-slug values — id fallback uses a
      // non-email id only, so an email in the URL can never surface a record.
      const fallbackId = profileId || (slug && !slug.includes('@') ? slug : null);
      if (r.length === 0 && fallbackId) {
        try {
          r = await base44.entities.MemberProfile.filter({ id: fallbackId, status: "approved" });
        } catch(e) {}
      }
      return r[0];
    },
    enabled: (!!slug && !isEmailSlug) || !!profileId,
  });

  // Record a profile view for "who viewed your profile". The server skips
  // self-views, admins and unapproved accounts, and keeps one per day.
  useEffect(() => {
    if (!profile?.id || !user?.email || user.email === profile.user_email) return;
    base44.functions.invoke("recordProfileView", { profile_id: profile.id }).catch(() => {});
  }, [profile?.id, user?.email]);

  const { data: connections = [] } = useQuery({
    queryKey: ["connection-accepted", user?.email, profile?.user_email],
    queryFn: () => base44.entities.Connection.filter({
      status: "accepted",
      $or: [
        { requester_email: user.email, recipient_email: profile.user_email },
        { requester_email: profile.user_email, recipient_email: user.email },
      ]
    }),
    enabled: !!user && !!profile,
  });

  const isConnection = connections.length > 0;

  // The profile's own total. A viewer can only read the connection records they are
  // part of, so the total is counted on the server, and it works when signed out too.
  const { data: connectionCount = 0 } = useQuery({
    queryKey: ["connection-count", profile?.user_email],
    queryFn: async () => {
      const res = await base44.functions.invoke("getMemberConnectionCount", { email: profile.user_email });
      return res.data?.count ?? 0;
    },
    enabled: !!profile?.user_email,
  });

  const { data: follows = [] } = useQuery({
    queryKey: ["member-follow", profileId, user?.email],
    queryFn: () => base44.entities.MemberFollow.filter({ follower_email: user.email, following_email: profile?.user_email }),
    enabled: !!user && !!profile,
  });

  const { data: workRelationships = [] } = useQuery({
    queryKey: ["member-work-relationships", profile?.user_email],
    queryFn: () => base44.entities.PersonOrganizationRelationship.filter({ person_email: profile.user_email, is_public: true }, "-is_current", 200),
    enabled: !!profile,
  });

  const { data: rawBadges = [] } = useQuery({
    queryKey: ["member-badges", profile?.user_email],
    queryFn: () => base44.entities.Badge.filter({ user_email: profile.user_email }, "-earned_at"),
    enabled: !!profile,
  });
  const badges = rawBadges.filter(b => b.status === "approved" || !b.status);

  const { data: validations = [] } = useQuery({
    queryKey: ["member-validations", profile?.user_email],
    queryFn: () => base44.entities.SkillValidation.filter({ member_email: profile.user_email, is_approved_by_member: true }),
    enabled: !!profile,
  });

  const relationshipOrgIds = [...new Set(workRelationships.map((r) => r.org_id).filter(Boolean))];
  const { data: allOrgs = [] } = useQuery({
    queryKey: ["all-orgs-for-member-work", relationshipOrgIds.join(",")],
    queryFn: () => relationshipOrgIds.length ? base44.entities.Organization.filter({ id: { $in: relationshipOrgIds }, status: "approved" }) : [],
    enabled: relationshipOrgIds.length > 0,
  });

  useEffect(() => {
    setIsFollowing(follows.length > 0);
  }, [follows]);

  const handleFollow = async () => {
    if (!user) return base44.auth.redirectToLogin();
    const wasFollowing = isFollowing;
    // Optimistic update for immediate UI feedback
    setIsFollowing(!wasFollowing);
    try {
      if (wasFollowing) {
        await base44.entities.MemberFollow.delete(follows[0].id);
      } else {
        await base44.entities.MemberFollow.create({ follower_email: user.email, following_email: profile.user_email });
      }
      queryClient.invalidateQueries({ queryKey: ["member-follow", profileId, user?.email] });
    } catch (error) {
      // Revert on failure
      setIsFollowing(wasFollowing);
      toast.error(wasFollowing ? "Failed to unfollow. Please try again." : "Failed to follow. Please try again.");
    }
  };

  const handleSendMessage = async () => {
    if (!messageContent.trim() || sendingMessage) return;
    setSendingMessage(true);
    
    try {
      const myConversations = await base44.entities.Conversation.filter({});
      let convo = myConversations.find(c => 
        c.participant_emails?.includes(user.email) && 
        c.participant_emails?.includes(profile.user_email) && 
        c.participant_emails?.length === 2
      );
      
      if (!convo) {
        convo = await base44.entities.Conversation.create({
          participant_emails: [user.email, profile.user_email],
          subject: messageSubject.trim() || "",
          archived_by: [],
        });
      }
      
      await base44.entities.Message.create({
        conversation_id: convo.id,
        sender_email: user.email,
        sender_name: user.full_name,
        content: messageContent.trim(),
        read_by: [user.email],
      });
      
      await base44.entities.Conversation.update(convo.id, {
        last_message: messageContent.trim().slice(0, 80),
        last_message_at: new Date().toISOString(),
        last_sender_email: user.email,
      });
      
      toast.success("Message sent successfully!");
      setShowMessageModal(false);
      setMessageContent("");
      setMessageSubject("");
    } catch (error) {
      toast.error("Failed to send message. Please try again.");
    } finally {
      setSendingMessage(false);
    }
  };

  const isOwnProfile = user?.email === profile?.user_email;
  const orgMap = new Map(allOrgs.map((o) => [o.id, o]));
  const sortedWorkRelationships = [...workRelationships].sort((a, b) => {
    if (!!a.is_current !== !!b.is_current) return a.is_current ? -1 : 1;
    return (b.start_date || "").localeCompare(a.start_date || "");
  });

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20">
        <div className="animate-pulse space-y-6">
          <div className="flex gap-6"><div className="w-24 h-24 bg-black/5 rounded-full" /><div className="flex-1 space-y-3"><div className="h-6 bg-black/5 rounded w-1/2" /><div className="h-4 bg-black/5 rounded w-1/3" /></div></div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <p className="text-black/40">Profile not found or not yet approved.</p>
      </div>
    );
  }

  // Gate: myProfile must be approved to view others (admins always bypass)
  if (!isOwnProfile && user?.role !== 'admin' && myProfile?.status !== "approved") {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <p className="text-black/40 font-medium">Your profile must be approved to view member profiles.</p>
        <Link to={createPageUrl("MemberProfileEdit")}><Button className="mt-4 bg-black text-white rounded-full">Complete Your Profile</Button></Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafa] pb-20 font-sans text-slate-900">
      <PageMeta
        title={profile.full_name}
        description={profile.bio ? profile.bio.replace(/[#*>\-`]/g, "").slice(0, 200) : `View ${profile.full_name}'s profile on GAIN Power.`}
        image={profile.share_image || profile.headshot}
        imageAlt={profile.share_image_alt || profile.full_name}
      />

      <main className="max-w-[1128px] mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <ProfileHero
          profile={profile}
          isOwnProfile={isOwnProfile}
          isConnection={isConnection}
          connectionCount={connectionCount}
          user={user}
          myProfile={myProfile}
          isFollowing={isFollowing}
          onFollow={handleFollow}
          onMessage={() => setShowMessageModal(true)}
        />

        <div className="mt-4 grid grid-cols-1 items-start gap-4 sm:mt-6 sm:gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          {/* Main column — the story, in reading order */}
          <div className="min-w-0 space-y-4 sm:space-y-5">
            <ProfileAbout profile={profile} />

            {profile.video_pitch_url && (
              <ProfileSection id="pitch" title="Elevator pitch" icon={Video}>
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                  <VideoInput url={profile.video_pitch_url} readOnly={true} />
                </div>
              </ProfileSection>
            )}

            <ProfileAvailability profile={profile} isOwnProfile={isOwnProfile} />

            <ProfileExperience relationships={sortedWorkRelationships} orgMap={orgMap} />

            <ProfileSkills profile={profile} />

            {profile.skills?.length > 0 && (
              <section
                aria-label="Skills and endorsements"
                className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6"
              >
                <SkillEndorsements
                  profile={profile}
                  currentUser={user}
                  currentUserProfile={myProfile}
                  isOwnProfile={isOwnProfile}
                />
              </section>
            )}

            <ProfileExchange profile={profile} />

            {validations.length > 0 && (
              <ProfileSection id="advisor-recommendations" title="Recommendations from advisors">
                <ul className="space-y-4">
                  {validations.map((val, index) => (
                    <li
                      key={val.id}
                      className={index !== validations.length - 1 ? "border-b border-slate-100 pb-4" : ""}
                    >
                      <p className="mb-1 text-sm font-semibold text-slate-900">{val.advisor_name}</p>
                      <p className="mb-2 text-xs text-slate-500">
                        GAIN Power Advisor, verified {val.skill_category}
                      </p>
                      <p className="text-sm leading-relaxed text-slate-800">"{val.public_endorsement}"</p>
                    </li>
                  ))}
                </ul>
              </ProfileSection>
            )}

            <section
              aria-label="Member recommendations"
              className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6"
            >
              <ProfileReviewsSection
                profile={profile}
                currentUser={user}
                currentUserProfile={myProfile}
                isOwnProfile={isOwnProfile}
              />
            </section>

            <TrainingsSection memberEmail={profile.user_email} />

            {safeUrl(profile.substack_url) && (
              <MemberSubstackFeed
                substackUrl={profile.substack_url}
                memberName={profile.full_name?.split(" ")[0] || "Member"}
              />
            )}
          </div>

          {/* Rail — links and recognition */}
          <aside aria-label="Links and badges" className="space-y-4 sm:space-y-5">
            {isOwnProfile && <ProfileViewersCard />}
            <ProfileSidebar profile={profile} badges={badges} />
          </aside>
        </div>
      </main>

      {/* Send Message Modal */}
      {showMessageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="message-modal-title"
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6"
          >
            <div className="flex items-center justify-between mb-5">
              <h2 id="message-modal-title" className="font-bold text-lg">Send Message to {profile.full_name}</h2>
              <button
                type="button"
                aria-label="Close message dialog"
                onClick={() => setShowMessageModal(false)}
                className="p-1.5 rounded-lg hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#144fd9] focus-visible:ring-offset-2"
              >
                <X aria-hidden="true" className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label htmlFor="message-subject" className="text-xs font-semibold text-black/50 uppercase tracking-wide mb-1.5 block">
                  Subject (optional)
                </label>
                <input
                  id="message-subject"
                  type="text"
                  value={messageSubject}
                  onChange={(e) => setMessageSubject(e.target.value)}
                  placeholder="e.g. Collaboration on field program"
                  className="w-full px-4 py-2.5 border border-black/15 rounded-xl text-sm bg-white text-black placeholder-black/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#144fd9] focus:border-black/40"
                />
              </div>
              <div>
                <label htmlFor="message-body" className="text-xs font-semibold text-black/50 uppercase tracking-wide mb-1.5 block">
                  Message *
                </label>
                <textarea
                  id="message-body"
                  value={messageContent}
                  onChange={(e) => setMessageContent(e.target.value)}
                  placeholder="Type your message here..."
                  rows={4}
                  className="w-full px-4 py-2.5 border border-black/15 rounded-xl text-sm bg-white text-black placeholder-black/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#144fd9] focus:border-black/40 resize-none"
                  autoFocus
                />
              </div>
              <div className="flex gap-3 justify-end pt-2">
                <Button variant="outline" onClick={() => setShowMessageModal(false)} className="rounded-full">
                  Cancel
                </Button>
                <Button
                  onClick={handleSendMessage}
                  disabled={!messageContent.trim() || sendingMessage}
                  className="rounded-full gap-2 bg-black text-white hover:bg-black/80"
                >
                  <Send aria-hidden="true" className="w-4 h-4" /> {sendingMessage ? "Sending..." : "Send Message"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
      <QuickAccessBar />
    </div>
  );
}