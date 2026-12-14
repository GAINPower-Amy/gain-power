import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams, useNavigate } from "react-router-dom";
import { createPageUrl } from "../utils";
import { Linkedin, Twitter, Globe, Facebook, Instagram, Zap, Target, Heart, Building2, Calendar, Mail } from "lucide-react";
import SkillEndorsements from "../components/members/SkillEndorsements";
import TrainingsSection from "../components/members/TrainingsSection";
import MemberSubstackFeed from "../components/members/MemberSubstackFeed";
import ProfileReviewsSection from "../components/members/ProfileReviewsSection";
import ConnectionButton from "../components/members/ConnectionButton";
import { safeUrl } from "@/lib/safeUrl";
import PageMeta from "../components/shared/PageMeta";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import TextWithMentions from "../components/shared/TextWithMentions";
import ShareButton from "../components/shared/ShareButton";
import VideoInput from "../components/shared/VideoInput";
import { toast } from "sonner";
import { X, Send, Video } from "lucide-react";
import QuickAccessBar from "@/components/shared/QuickAccessBar";
import MemberCover from "../components/members/MemberCover";
import PremiumUpsell from "@/components/shared/PremiumUpsell";

const WEBSITE_TYPE_LABELS = {
  personal: "Personal Website",
  portfolio: "Portfolio",
  blog: "Blog",
  company: "Company / Organization Website",
  donation_fundraising: "Donation / Fundraising Website",
  link_hub: "Link Hub / Link-in-Bio",
  campaign: "Campaign Website",
  newsletter: "Newsletter",
  other: "Other Website",
};

const VALUES_LABELS = {
  values_pro_democracy: "Pro-Democracy",
  values_reproductive_freedom: "Reproductive Freedom",
  values_union_friendly: "Union-Friendly",
  values_climate_action: "Climate Action",
  values_racial_justice: "Racial Justice",
  values_gender_equity: "Gender Equity",
};

const HERE_TO_CONFIG = {
  job_opportunities: { label: "Find Jobs", color: "#12ccf7" },
  hiring_talent: { label: "Hire Talent", color: "#22b370" },
  new_clients: { label: "Find Clients", color: "#000000" },
  networking: { label: "Network", color: "#bffa30" },
  mentorship: { label: "Career Advice", color: "#48f1d0" },
  learning_training: { label: "Learn & Grow", color: "#144fd9" },
  local_organizing: { label: "Organize Locally", color: "#000000" },
  issue_collaboration: { label: "Issue Collaboration", color: "#22b370" },
};

const OPEN_TO_META = {
  employment: { label: "Open to employment", color: "#22b370" },
  freelance: { label: "Open to freelance work", color: "#12ccf7" },
  collaboration: { label: "Open to collaboration", color: "#144fd9" },
  speaking: { label: "Open to speaking engagements", color: "#000000" },
  training_workshops: { label: "Open to training / workshops", color: "#48f1d0" },
  career_advice: { label: "Open to sharing career advice", color: "#000000" },
  media_commentary: { label: "Available for media commentary / interviews", color: "#22b370" },
};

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
  const values = Object.entries(VALUES_LABELS).filter(([key]) => profile?.[key]);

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
    <div className="min-h-screen bg-[#fafafa] pt-8 pb-20 font-sans text-slate-900">
      <PageMeta
        title={profile.full_name}
        description={profile.bio ? profile.bio.replace(/[#*>\-`]/g, "").slice(0, 200) : `View ${profile.full_name}'s profile on GAIN Power.`}
        image={profile.share_image || profile.headshot}
        imageAlt={profile.share_image_alt || profile.full_name}
      />
      
      <div className="max-w-[1128px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6">
        {/* Left Column (Main Content) */}
        <div className="space-y-4">
          {/* Intro Card */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden relative mb-6">
            {/* Cover Image */}
            <div className="h-32 sm:h-40 bg-black relative">
              <MemberCover src={profile.cover_image} alt="Cover" />
            </div>
            
            <div className="px-6 pb-6 relative">
              <div className="flex flex-col sm:flex-row gap-6 items-start">
                <div className="relative shrink-0 -mt-16 sm:-mt-24 z-10 mb-2">
                  <div className={`w-32 h-32 sm:w-48 sm:h-48 rounded-full border-[6px] border-white bg-slate-300 overflow-hidden flex items-center justify-center`}>
                    {profile.headshot
                      ? <img src={profile.headshot} alt={profile.full_name} className="w-full h-full object-cover" />
                      : <span className="text-5xl font-bold text-white">{profile.full_name?.[0]}</span>}
                  </div>
                  {(() => {
                    const cats = profile.open_to_categories || [];
                    const isWork = profile.open_to_work || cats.includes("employment");
                    const isHiring = profile.open_to_hiring;
                    const isNetworking = cats.includes("networking") || profile.here_to?.includes("networking");
                    
                    if (isWork) return (
                      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 z-20 bg-[#22b370] text-white text-xs sm:text-sm font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-md border-2 border-white whitespace-nowrap">Open to Work</div>
                    );
                    if (isHiring) return (
                      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 z-20 bg-[#12ccf7] text-black text-xs sm:text-sm font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-md border-2 border-white whitespace-nowrap">Hiring</div>
                    );
                    if (isNetworking) return (
                      <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 z-20 bg-[#12ccf7] text-white text-xs sm:text-sm font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-md border-2 border-white whitespace-nowrap">Networking</div>
                    );
                    return null;
                  })()}
                </div>
                
                <div className="flex-1 pt-2 sm:pt-4">
                  <div className="flex items-center flex-wrap gap-2 mb-1">
                    <h1 className="text-3xl font-bold text-slate-900">{profile.full_name}</h1>
                    {profile.pronouns && <span className="text-xl text-slate-700">({profile.pronouns})</span>}
                  </div>
                  
                  {badges.length > 0 && (
                    <p className="text-slate-800 text-lg mb-0.5">
                      {badges.length} Badge{badges.length !== 1 ? "s" : ""}
                    </p>
                  )}
                  
                  {profile.current_title && (
                    <p className="text-slate-800 text-lg mb-0.5">
                      {profile.current_title}{profile.current_employer ? ` at ${profile.current_employer}` : ""}
                    </p>
                  )}
                  
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-base text-slate-800 mt-1 mb-6">
                    {profile.location && (
                      <span>{profile.location} <span className="mx-1">·</span> <span className="text-[#144fd9] font-bold cursor-pointer hover:underline">Contact info</span></span>
                    )}

                    {(isOwnProfile || (isConnection && profile.show_email_to_connections)) && profile.user_email && (
                      <span>{profile.user_email}</span>
                    )}
                    
                    {profile.phone_number && (isOwnProfile || (isConnection && profile.show_phone_to_connections)) && (
                      <span>{profile.phone_number}</span>
                    )}
                    
                    <span>
                      {connectionCount > 500 ? '500+' : connectionCount} connections
                    </span>

                    {(() => {
                      const n = profile.open_to_categories?.length || profile.here_to?.length || 0;
                      return n > 0 ? <span><span className="mx-1">·</span> Open to {n}</span> : null;
                    })()}
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-3">
                    {isOwnProfile ? (
                      <Link to={createPageUrl("MemberProfileEdit")}>
                        <Button variant="outline" className="rounded-full font-semibold border-2 border-[#144fd9] text-[#144fd9] bg-white hover:bg-[#144fd9]/10 h-10 px-6 text-sm">Edit profile</Button>
                      </Link>
                    ) : (
                      <>
                        <ConnectionButton currentUser={user} currentUserProfile={myProfile} targetProfile={profile} className="rounded-full font-semibold border-2 border-[#144fd9] text-[#144fd9] bg-white hover:bg-[#144fd9]/10 h-10 px-6 text-sm" variant="outline" />
                        <Button variant="outline" className="rounded-full font-semibold border-2 border-[#144fd9] text-[#144fd9] bg-white hover:bg-[#144fd9]/10 h-10 px-6 text-sm" onClick={() => setShowMessageModal(true)}>
                          Message
                        </Button>
                        <Button variant={isFollowing ? "outline" : "default"} className={`rounded-full font-semibold h-10 px-6 text-sm ${!isFollowing ? "bg-[#144fd9] hover:bg-[#144fd9]/90 text-white" : "border-2 border-[#144fd9] text-[#144fd9] bg-white hover:bg-[#144fd9]/10"}`} onClick={handleFollow}>
                          {isFollowing ? "Following" : "Follow"}
                        </Button>
                      </>
                    )}
                    <ShareButton className="rounded-full font-semibold border-2 border-[#144fd9] text-[#144fd9] bg-white hover:bg-[#144fd9]/10 h-10 px-6 text-sm" variant="outline" title={profile.full_name} url={`${window.location.origin}/functions/socialShare?type=member&id=${profile.id}`} />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Availability */}
          {(() => {
            const cats = Array.isArray(profile.open_to_categories) ? profile.open_to_categories : [];
            if (!cats.length) return null;
            const advisLive = !!profile.calendar_link;
            const rows = cats
              .map((c) => ({ c, meta: OPEN_TO_META[c] }))
              .filter((r) => r.meta && !(r.c === "career_advice" && !advisLive && !isOwnProfile));
            if (!rows.length) return null;
            return (
              <div className="bg-white rounded-xl border border-slate-200 p-6 mb-6">
                <h2 className="text-lg font-black uppercase tracking-tight text-slate-900 mb-4 flex items-center gap-2">
                  <Target className="w-5 h-5 text-[#144fd9]" /> Availability
                </h2>
                <div className="flex flex-wrap gap-2">
                  {rows.map(({ c, meta }) => (
                    <span key={c} className="inline-flex items-center rounded-full px-3 py-1.5 text-sm font-semibold border" style={{ borderColor: meta.color, color: meta.color, background: `${meta.color}14` }}>
                      {meta.label}
                    </span>
                  ))}
                </div>
                {rows.some((r) => r.c === "training_workshops") && profile.open_to_training_description && (
                  <p className="mt-4 text-sm text-slate-700"><span className="font-semibold">Trains & speaks on:</span> {profile.open_to_training_description}</p>
                )}
                {rows.some((r) => r.c === "career_advice") && (
                  <div className="mt-4">
                    {advisLive ? (
                      <a href={safeUrl(profile.calendar_link)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-[#144fd9] text-white font-semibold px-5 py-2 text-sm hover:bg-[#144fd9]/90">
                        <Calendar className="w-4 h-4" /> Book an advising session
                      </a>
                    ) : (
                      <span className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-3 py-1.5">Add a personal calendar link to make advising live</span>
                    )}
                  </div>
                )}
                {profile.public_contact_email && (
                  <div className="mt-4">
                    <a href={`mailto:${encodeURIComponent(profile.public_contact_email)}?subject=${encodeURIComponent("GAIN Power invite")}`} className="inline-flex items-center gap-2 rounded-full border-2 border-[#144fd9] text-[#144fd9] bg-white font-semibold px-5 py-2 text-sm hover:bg-[#144fd9]/10">
                      <Mail className="w-4 h-4" /> Email me to invite
                    </a>
                    <p className="text-xs text-slate-500 mt-2">For training, panels, and media interviews.</p>
                  </div>
                )}
              </div>
            );
          })()}

          {/* The GAIN Exchange - Unique GAIN Section */}
          {(profile.gain_looking_for || profile.gain_offering || profile.gained_from_gain_power) && (
            <div className="bg-gradient-to-br from-[#12ccf7]/10 via-[#bffa30]/10 to-black rounded-xl border border-[#12ccf7]/30 p-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-black/5 rounded-full blur-3xl"></div>
              <h2 className="text-xl font-black uppercase tracking-tight text-[#1a1a1a] mb-6 flex items-center gap-2">
                <Zap className="w-5 h-5 text-[#144fd9]" /> The GAIN Exchange
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {profile.gain_looking_for && (
                  <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-white shadow-sm">
                    <p className="text-[10px] font-black uppercase tracking-widest text-[#144fd9] mb-2 flex items-center gap-1.5">
                      <Target className="w-3 h-3" /> Seeking to build &amp; GAIN power
                    </p>
                    <p className="text-sm text-slate-800 leading-relaxed font-medium">{profile.gain_looking_for}</p>
                  </div>
                )}
                
                {profile.gain_offering && (
                  <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-white shadow-sm">
                    <p className="text-[10px] font-black uppercase tracking-widest text-black mb-2 flex items-center gap-1.5">
                      <Heart className="w-3 h-3" /> Paying it forward
                    </p>
                    <p className="text-sm text-slate-800 leading-relaxed font-medium">{profile.gain_offering}</p>
                  </div>
                )}

                {profile.gained_from_gain_power && (
                  <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-white shadow-sm md:col-span-2">
                    <p className="text-[10px] font-black uppercase tracking-widest text-[#22b370] mb-2 flex items-center gap-1.5">
                      <Zap className="w-3 h-3" /> What I've GAINed here
                    </p>
                    <p className="text-sm text-slate-800 leading-relaxed font-medium">{profile.gained_from_gain_power}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Elevator Pitch Video */}
          {profile.video_pitch_url && (
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Video className="w-5 h-5 text-[#144fd9]" /> Elevator Pitch
              </h2>
              <div className="rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                <VideoInput url={profile.video_pitch_url} readOnly={true} />
              </div>
            </div>
          )}

          {/* About Card */}
          {profile.bio && (
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h2 className="text-xl font-bold mb-4">About</h2>
              <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap"><TextWithMentions text={profile.bio} /></p>
            </div>
          )}

          {/* Member Newsletter Feed */}
          {safeUrl(profile.substack_url) && (
            <MemberSubstackFeed substackUrl={profile.substack_url} memberName={profile.full_name?.split(" ")[0] || "Member"} />
          )}

          {/* Values Highlight Card */}
          {values.length > 0 && (
            <div className="bg-gradient-to-r from-[#12ccf7]/10 via-[#bffa30]/10 to-black rounded-xl border border-[#12ccf7]/20 p-6">
              <h2 className="text-xl font-bold mb-4 text-[#1a1a1a] flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#12ccf7]"></span> My Core Values
              </h2>
              <div className="flex flex-wrap gap-2">
                {values.map(([key, label]) => (
                  <Badge key={key} className="bg-white text-black border border-black/10 text-sm font-semibold px-3 py-1.5 rounded-full shadow-sm">
                    {label}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Expertise & Interest Tags */}
          {(profile.expertise_tags?.length > 0 || profile.interest_tags?.length > 0) && (
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h2 className="text-xl font-bold mb-5">Expertise &amp; Interests</h2>
              <div className="space-y-5">
                {profile.expertise_tags?.length > 0 && (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#144fd9] mb-3">Areas of Expertise</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {profile.expertise_tags.map(tag => (
                        <Badge key={tag} className="bg-[#144fd9]/10 text-[#144fd9] border border-[#144fd9]/20 text-xs font-semibold px-2.5 py-1 rounded-full">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                {profile.interest_tags?.length > 0 && (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-black mb-3">Areas of Interest &amp; Advocacy</h3>
                    <div className="flex flex-wrap gap-1.5">
                      {profile.interest_tags.map(tag => (
                        <Badge key={tag} className="bg-black/5 text-black border border-black/10 text-xs font-semibold px-2.5 py-1 rounded-full">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Involvement Card */}
          {profile.democracy_involvement && (
            <div className="bg-white rounded-xl border border-slate-200 p-6 relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-black"></div>
              <h2 className="text-xl font-bold mb-4 text-[#1a1a1a]">Involvement in Democracy &amp; Advocacy</h2>
              <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap"><TextWithMentions text={profile.democracy_involvement} /></p>
            </div>
          )}
          
          {/* Professional Experience — current employers, then past (LinkedIn / resume style) */}
          {(() => {
            const current = sortedWorkRelationships.filter((r) => r.is_current);
            const past = sortedWorkRelationships.filter((r) => !r.is_current);
            if (!current.length && !past.length) return null;
            const Row = ({ rel }) => {
              const org = orgMap.get(rel.org_id);
              const start = rel.start_date ? new Date(`${rel.start_date}T00:00:00`).toLocaleDateString(undefined, { month: "short", year: "numeric" }) : null;
              const end = rel.is_current ? "Present" : (rel.end_date ? new Date(`${rel.end_date}T00:00:00`).toLocaleDateString(undefined, { month: "short", year: "numeric" }) : null);
              const relationshipLabel = rel.relationship_type?.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
              return (
                <div className="flex gap-4 py-4">
                  <Link to={`/org/${org?.slug || rel.org_id}`} className="w-14 h-14 rounded-xl shrink-0 bg-slate-100 border border-slate-200 flex items-center justify-center overflow-hidden">
                    {org?.logo ? <img src={org.logo} alt={org.org_name} className="w-full h-full object-cover" /> : <Building2 className="w-6 h-6 text-slate-400" />}
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-base text-slate-900">{rel.title}</h3>
                      {rel.is_verified && <Badge className="bg-[#144fd9]/10 text-[#144fd9] border-0 text-[10px]">Verified</Badge>}
                    </div>
                    <Link to={`/org/${org?.slug || rel.org_id}`} className="text-sm font-medium text-slate-700 hover:text-[#144fd9] hover:underline">{rel.org_name || org?.org_name}</Link>
                    <p className="text-xs text-slate-500 mt-1 capitalize">{relationshipLabel}{start || end ? ` · ${start || ""}${start && end ? " – " : ""}${end || ""}` : ""}</p>
                    {rel.description && <p className="text-sm text-slate-700 mt-2 leading-relaxed whitespace-pre-wrap">{rel.description}</p>}
                  </div>
                </div>
              );
            };
            return (
              <div className="bg-white rounded-xl border border-slate-200 p-6">
                <h2 className="text-xl font-bold mb-5">Experience</h2>
                {current.length > 0 && (
                  <div className="mb-5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Current employer{current.length !== 1 ? "s" : ""}</h3>
                    <div className="divide-y divide-slate-100">{current.map((rel) => <Row key={rel.id} rel={rel} />)}</div>
                  </div>
                )}
                {past.length > 0 && (
                  <div>
                    {current.length > 0 && <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1 mt-3">Past employers</h3>}
                    <div className="divide-y divide-slate-100">{past.map((rel) => <Row key={rel.id} rel={rel} />)}</div>
                  </div>
                )}
              </div>
            );
          })()}

          {/* Validations / Recommendations */}
          {validations.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h2 className="text-xl font-bold mb-4">Recommendations</h2>
              <div className="space-y-4">
                {validations.map((val, index) => (
                  <div key={val.id} className={index !== validations.length - 1 ? 'border-b border-slate-100 pb-4' : ''}>
                    <p className="text-sm font-semibold text-slate-900 mb-1">{val.advisor_name}</p>
                    <p className="text-xs text-slate-500 mb-2">GAIN Power Advisor, verified {val.skill_category}</p>
                    <p className="text-sm text-slate-800 leading-relaxed">"{val.public_endorsement}"</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Endorsements Section */}
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <SkillEndorsements
              profile={profile}
              currentUser={user}
              currentUserProfile={myProfile}
              isOwnProfile={isOwnProfile}
            />
          </div>

          {/* Peer Reviews Section */}
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <ProfileReviewsSection 
              profile={profile} 
              currentUser={user} 
              currentUserProfile={myProfile} 
              isOwnProfile={isOwnProfile} 
            />
          </div>

          {/* Trainings Section */}
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <TrainingsSection memberEmail={profile.user_email} />
          </div>
        </div>

        {/* Right Column (Sidebar) */}
        <div className="space-y-4">
          {/* Upgrade to Premium — only if not own profile and user is free */}
          {!isOwnProfile && (myProfile?.membership_plan === 'free' || !myProfile?.membership_plan) && (
            <PremiumUpsell
              trigger="Viewing profiles"
              title="Upgrade to connect and message directly"
              description="Premium members can send unlimited messages, see who's viewed their profile, and get priority introductions."
              cta="View Plans"
            />
          )}

          {/* Social Links Card */}
          <div className="bg-white rounded-xl border border-slate-200 p-6">
            <h2 className="text-base font-bold mb-4">Social Links</h2>
            <div className="flex flex-col gap-3">
              {safeUrl(profile.linkedin_url) && (
                <a href={safeUrl(profile.linkedin_url)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-sm text-slate-600 hover:text-[#144fd9] group">
                  <Linkedin className="w-5 h-5 text-slate-400 group-hover:text-[#144fd9]" /> LinkedIn
                </a>
              )}
              {safeUrl(profile.twitter_url) && (
                <a href={safeUrl(profile.twitter_url)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-sm text-slate-600 hover:text-black group">
                  <Twitter className="w-5 h-5 text-slate-400 group-hover:text-black" /> X / Twitter
                </a>
              )}
              {safeUrl(profile.facebook_url) && (
                <a href={safeUrl(profile.facebook_url)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-sm text-slate-600 hover:text-[#144fd9] group">
                  <Facebook className="w-5 h-5 text-slate-400 group-hover:text-[#144fd9]" /> Facebook
                </a>
              )}
              {safeUrl(profile.instagram_url) && (
                <a href={safeUrl(profile.instagram_url)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-sm text-slate-600 hover:text-black group">
                  <Instagram className="w-5 h-5 text-slate-400 group-hover:text-black" /> Instagram
                </a>
              )}
              {safeUrl(profile.bluesky_url) && (
                <a href={safeUrl(profile.bluesky_url)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-sm text-slate-600 hover:text-[#12ccf7] group">
                  <Globe className="w-5 h-5 text-slate-400 group-hover:text-[#12ccf7]" /> Bluesky
                </a>
              )}
              {(profile.website_links?.length
                ? profile.website_links
                : (profile.website_url ? [{ type: "personal", url: profile.website_url }] : [])
              ).map((link, index) => (
                <a key={`${link.url}-${index}`} href={safeUrl(link.url) || "#"} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-sm text-slate-600 hover:text-[#144fd9] group">
                  <Globe className="w-5 h-5 text-slate-400 group-hover:text-[#144fd9]" />
                  {link.label || WEBSITE_TYPE_LABELS[link.type] || "Website"}
                </a>
              ))}
            </div>
            {(!profile.linkedin_url && !profile.twitter_url && !profile.facebook_url && !profile.website_url && !profile.website_links?.length && !profile.instagram_url && !profile.bluesky_url) && (
              <p className="text-sm text-slate-500 italic">No social links provided.</p>
            )}
          </div>

          {/* Badges Card */}
          {badges.length > 0 && (
            <div className="bg-white rounded-xl border border-slate-200 p-6">
              <h2 className="text-base font-bold mb-4">Badges</h2>
              <div className="space-y-3">
                {badges.map((badge) => (
                  <div key={badge.id} className="flex gap-3 items-center">
                    <div className="w-10 h-10 rounded-full bg-slate-50 flex items-center justify-center text-xl shrink-0 border border-slate-100">{badge.badge_icon}</div>
                    <div>
                      <h3 className="font-semibold text-sm text-slate-900 line-clamp-1">{badge.badge_name}</h3>
                      <p className="text-xs text-slate-500 line-clamp-1">{badge.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Send Message Modal */}
      {showMessageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-lg">Send Message to {profile.full_name}</h2>
              <button onClick={() => setShowMessageModal(false)} className="p-1.5 rounded-lg hover:bg-black/5">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-black/50 uppercase tracking-wide mb-1.5 block">
                  Subject (optional)
                </label>
                <input
                  type="text"
                  value={messageSubject}
                  onChange={(e) => setMessageSubject(e.target.value)}
                  placeholder="e.g. Collaboration on field program"
                  className="w-full px-4 py-2.5 border border-black/15 rounded-xl text-sm bg-white text-black placeholder-black/40 focus:outline-none focus:border-black/40"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-black/50 uppercase tracking-wide mb-1.5 block">
                  Message *
                </label>
                <textarea
                  value={messageContent}
                  onChange={(e) => setMessageContent(e.target.value)}
                  placeholder="Type your message here..."
                  rows={4}
                  className="w-full px-4 py-2.5 border border-black/15 rounded-xl text-sm bg-white text-black placeholder-black/40 focus:outline-none focus:border-black/40 resize-none"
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
                  <Send className="w-4 h-4" /> {sendingMessage ? "Sending..." : "Send Message"}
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