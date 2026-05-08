import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { MapPin, Linkedin, Twitter, Globe, UserPlus, UserCheck, Edit, Facebook, Instagram, Youtube, Phone, Mail, MessageSquare } from "lucide-react";
import SkillEndorsements from "../components/members/SkillEndorsements";
import TrainingsSection from "../components/members/TrainingsSection";
import ConnectionButton from "../components/members/ConnectionButton";
import PageMeta from "../components/shared/PageMeta";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import TextWithMentions from "../components/shared/TextWithMentions";
import ShareButton from "../components/shared/ShareButton";
import { toast } from "sonner";
import { X, Send } from "lucide-react";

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
  new_clients: { label: "Find Clients", color: "#eb00b0" },
  networking: { label: "Network", color: "#bffa30" },
  mentorship: { label: "Mentorship", color: "#48f1d0" },
  learning_training: { label: "Learn & Grow", color: "#144fd9" },
  local_organizing: { label: "Organize Locally", color: "#ffaffc" },
  issue_collaboration: { label: "Issue Collaboration", color: "#00bf63" },
};

export default function MemberProfileView() {
  const urlParams = new URLSearchParams(window.location.search);
  const slug = decodeURIComponent(window.location.pathname.split("/").pop());
  const profileId = urlParams.get("id"); // Fallback for old links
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
      // Try slug first (user_email), fallback to id
      let r = [];
      if (slug && slug !== "MemberProfileView") {
        r = await base44.entities.MemberProfile.filter({ user_email: slug, status: "approved" });
      }
      if (r.length === 0 && profileId) {
        r = await base44.entities.MemberProfile.filter({ id: profileId, status: "approved" });
      }
      return r[0];
    },
    enabled: !!slug || !!profileId,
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

  const { data: follows = [] } = useQuery({
    queryKey: ["member-follow", profileId, user?.email],
    queryFn: () => base44.entities.MemberFollow.filter({ follower_email: user.email, following_email: profile?.user_email }),
    enabled: !!user && !!profile,
  });

  const { data: memberships = [] } = useQuery({
    queryKey: ["member-orgs", profile?.user_email],
    queryFn: () => base44.entities.OrgMembership.filter({ user_email: profile.user_email }),
    enabled: !!profile,
  });

  const { data: badges = [] } = useQuery({
    queryKey: ["member-badges", profile?.user_email],
    queryFn: () => base44.entities.Badge.filter({ user_email: profile.user_email }, "-earned_at"),
    enabled: !!profile,
  });

  const { data: validations = [] } = useQuery({
    queryKey: ["member-validations", profile?.user_email],
    queryFn: () => base44.entities.SkillValidation.filter({ member_email: profile.user_email, is_approved_by_member: true }),
    enabled: !!profile,
  });

  const { data: allOrgs = [] } = useQuery({
    queryKey: ["all-orgs-for-member"],
    queryFn: () => base44.entities.Organization.filter({ status: "approved" }),
    enabled: memberships.length > 0,
  });

  useEffect(() => {
    setIsFollowing(follows.length > 0);
  }, [follows]);

  const handleFollow = async () => {
    if (!user) return base44.auth.redirectToLogin();
    if (isFollowing) {
      await base44.entities.MemberFollow.delete(follows[0].id);
      setIsFollowing(false);
    } else {
      await base44.entities.MemberFollow.create({ follower_email: user.email, following_email: profile.user_email });
      setIsFollowing(true);
    }
    queryClient.invalidateQueries({ queryKey: ["member-follow", profileId, user?.email] });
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
  const memberOrgs = allOrgs.filter((o) => memberships.some((m) => m.org_id === o.id));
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

  // Gate: myProfile must be approved to view others
  if (!isOwnProfile && myProfile?.status !== "approved") {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <p className="text-black/40 font-medium">Your profile must be approved to view member profiles.</p>
        <Link to={createPageUrl("MemberProfileEdit")}><Button className="mt-4 bg-black text-white rounded-full">Complete Your Profile</Button></Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <PageMeta
        title={profile.full_name}
        description={profile.bio ? profile.bio.replace(/[#*>\-`]/g, "").slice(0, 200) : `View ${profile.full_name}'s profile on GAIN Power.`}
        image={profile.headshot}
      />
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-6 items-start">
        <div className="w-24 h-24 rounded-full bg-black/5 shrink-0 overflow-hidden flex items-center justify-center">
          {profile.headshot
            ? <img src={profile.headshot} alt={profile.full_name} className="w-full h-full object-cover" />
            : <span className="text-3xl font-bold text-black/15">{profile.full_name?.[0]}</span>}
        </div>
        <div className="flex-1">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl font-bold">{profile.full_name}</h1>
                {badges.length > 0 && (
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full border border-amber-200">
                    {badges.length} Badge{badges.length !== 1 ? "s" : ""}
                  </span>
                )}
              </div>
              {profile.pronouns && <span className="text-xs text-black/40">{profile.pronouns}</span>}
              {profile.current_title && (
                <p className="text-black/60 text-sm mt-1">
                  {profile.current_title}{profile.current_employer ? ` · ${profile.current_employer}` : ""}
                </p>
              )}
              {profile.location && (
                <p className="flex items-center gap-1 text-xs text-black/40 mt-1">
                  <MapPin className="w-3 h-3" /> {profile.location}
                </p>
              )}
              {(isOwnProfile || (isConnection && profile.show_email_to_connections)) && (
                <p className="flex items-center gap-1 text-xs text-black/60 mt-2">
                  <Mail className="w-3 h-3" />
                  <a href={`mailto:${profile.user_email}`} className="hover:underline">{profile.user_email}</a>
                </p>
              )}
              {profile.phone_number && (isOwnProfile || (isConnection && profile.show_phone_to_connections)) && (
                <p className="flex items-center gap-1 text-xs text-black/60 mt-1">
                  <Phone className="w-3 h-3" />
                  <a href={`tel:${profile.phone_number}`} className="hover:underline">{profile.phone_number}</a>
                </p>
              )}
            </div>
            <div className="flex gap-2">
              {isOwnProfile ? (
                <Link to={createPageUrl("MemberProfileEdit")}>
                  <Button variant="outline" size="sm" className="rounded-full"><Edit className="w-4 h-4 mr-1.5" /> Edit Profile</Button>
                </Link>
              ) : (
                <>
                  <Button variant={isFollowing ? "outline" : "default"} size="sm" className={`rounded-full ${!isFollowing ? "bg-black text-white" : ""}`} onClick={handleFollow}>
                    {isFollowing ? <><UserCheck className="w-4 h-4 mr-1.5" /> Following</> : <><UserPlus className="w-4 h-4 mr-1.5" /> Follow</>}
                  </Button>
                  <ConnectionButton currentUser={user} currentUserProfile={myProfile} targetProfile={profile} />
                  <Button variant="outline" size="sm" className="rounded-full" onClick={() => setShowMessageModal(true)}>
                    <MessageSquare className="w-4 h-4 mr-1.5" /> Message
                  </Button>
                </>
              )}
              <ShareButton className="rounded-full" title={profile.full_name} url={`${window.location.origin}/functions/socialShare?type=member&id=${profile.id}`} />
            </div>
          </div>

          {/* Social links */}
          <div className="flex flex-wrap gap-2 mt-3">
            {profile.linkedin_url && (
              <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-[#0077b5]/10 hover:bg-[#0077b5] text-[#0077b5] hover:text-white flex items-center justify-center transition-all" title="LinkedIn">
                <Linkedin className="w-4 h-4" />
              </a>
            )}
            {profile.facebook_url && (
              <a href={profile.facebook_url} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-[#1877f2]/10 hover:bg-[#1877f2] text-[#1877f2] hover:text-white flex items-center justify-center transition-all" title="Facebook">
                <Facebook className="w-4 h-4" />
              </a>
            )}
            {profile.twitter_url && (
              <a href={profile.twitter_url} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-black/10 hover:bg-black text-black/70 hover:text-white flex items-center justify-center transition-all" title="X / Twitter">
                <Twitter className="w-4 h-4" />
              </a>
            )}
            {profile.instagram_url && (
              <a href={profile.instagram_url} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-gradient-to-br from-[#f58529] via-[#dd2a7b] to-[#8134af] hover:opacity-80 text-white flex items-center justify-center transition-all" title="Instagram">
                <Instagram className="w-4 h-4" />
              </a>
            )}
            {profile.bluesky_url && (
              <a href={profile.bluesky_url} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-[#1285fe]/10 hover:bg-[#1285fe] text-[#1285fe] hover:text-white flex items-center justify-center transition-all" title="Bluesky">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 10.8c-1.087-2.114-4.046-6.053-6.798-7.995C2.566.944 1.561 1.266.902 1.565.139 1.908 0 3.08 0 3.768c0 .69.378 5.65.624 6.479.815 2.736 3.713 3.66 6.383 3.364.136-.02.275-.038.415-.054-2.36.257-5.417 1.202-5.417 3.084 0 .992.335 1.359 1.649 1.359 3.498 0 5.086-1.943 6.346-4.829 1.26 2.886 2.848 4.829 6.346 4.829 1.314 0 1.649-.367 1.649-1.359 0-1.882-3.057-2.827-5.417-3.084.14.016.279.034.415.054 2.67.296 5.568-.628 6.383-3.364.246-.829.624-5.789.624-6.479 0-.688-.139-1.86-.902-2.203-.659-.299-1.664-.621-4.3 1.24C16.046 4.748 13.087 8.687 12 10.8z"/></svg>
              </a>
            )}
            {profile.tiktok_url && (
              <a href={profile.tiktok_url} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-black/10 hover:bg-black text-black/70 hover:text-white flex items-center justify-center transition-all" title="TikTok">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/></svg>
              </a>
            )}
            {profile.youtube_url && (
              <a href={profile.youtube_url} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-[#ff0000]/10 hover:bg-[#ff0000] text-[#ff0000] hover:text-white flex items-center justify-center transition-all" title="YouTube">
                <Youtube className="w-4 h-4" />
              </a>
            )}
            {profile.medium_url && (
              <a href={profile.medium_url} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-black/10 hover:bg-black text-black/70 hover:text-white flex items-center justify-center transition-all" title="Medium">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M13.54 12a6.8 6.8 0 0 1-6.77 6.82A6.8 6.8 0 0 1 0 12a6.8 6.8 0 0 1 6.77-6.82A6.8 6.8 0 0 1 13.54 12zM20.96 12c0 3.54-1.51 6.42-3.38 6.42-1.87 0-3.39-2.88-3.39-6.42s1.52-6.42 3.39-6.42 3.38 2.88 3.38 6.42M24 12c0 3.17-.53 5.75-1.19 5.75-.66 0-1.19-2.58-1.19-5.75s.53-5.75 1.19-5.75C23.47 6.25 24 8.83 24 12z"/></svg>
              </a>
            )}
            {profile.substack_url && (
              <a href={profile.substack_url} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-[#ff6719]/10 hover:bg-[#ff6719] text-[#ff6719] hover:text-white flex items-center justify-center transition-all" title="Substack">
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M22.539 8.242H1.46V5.406h21.08v2.836zM1.46 10.812V24L12 18.11 22.54 24V10.812H1.46zM22.54 0H1.46v2.836h21.08V0z"/></svg>
              </a>
            )}
            {profile.website_url && (
              <a href={profile.website_url} target="_blank" rel="noopener noreferrer" className="w-9 h-9 rounded-full bg-black/10 hover:bg-black text-black/70 hover:text-white flex items-center justify-center transition-all" title="Website">
                <Globe className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="mt-8 space-y-8">
        {profile.here_to?.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-black/40 uppercase tracking-wider mb-2">I'm Here To...</h2>
            <div className="flex flex-wrap gap-2">
              {profile.here_to.map((item) => {
                const config = HERE_TO_CONFIG[item] || { label: item, color: "#000" };
                return (
                  <span
                    key={item}
                    className="text-xs font-medium px-3 py-1.5 rounded-full border"
                    style={{
                      backgroundColor: config.color + "15",
                      borderColor: config.color + "30",
                      color: config.color,
                    }}
                  >
                    {config.label}
                  </span>
                );
              })}
            </div>
          </div>
        )}

        {profile.bio && (
          <div>
            <h2 className="text-sm font-semibold text-black/40 uppercase tracking-wider mb-2">About</h2>
            <p className="text-sm leading-relaxed text-black/70 whitespace-pre-wrap"><TextWithMentions text={profile.bio} /></p>
          </div>
        )}

        {profile.democracy_involvement && (
          <div>
            <h2 className="text-sm font-semibold text-black/40 uppercase tracking-wider mb-2">Involvement in Democracy & Advocacy</h2>
            <p className="text-sm leading-relaxed text-black/70 whitespace-pre-wrap"><TextWithMentions text={profile.democracy_involvement} /></p>
          </div>
        )}

        {(profile.gain_looking_for || profile.gain_offering) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {profile.gain_looking_for && (
              <div className="border border-[#144fd9]/20 rounded-2xl p-4 bg-[#144fd9]/[0.03]">
                <p className="text-[10px] font-black uppercase tracking-widest text-[#144fd9] mb-2">Looking to GAIN</p>
                <p className="text-sm text-black/70 leading-relaxed">{profile.gain_looking_for}</p>
              </div>
            )}
            {profile.gain_offering && (
              <div className="border border-[#eb00b0]/20 rounded-2xl p-4 bg-[#eb00b0]/[0.03]">
                <p className="text-[10px] font-black uppercase tracking-widest text-[#eb00b0] mb-2">Offering to GAIN</p>
                <p className="text-sm text-black/70 leading-relaxed">{profile.gain_offering}</p>
              </div>
            )}
          </div>
        )}

        {validations.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-black/40 uppercase tracking-wider mb-3">Professional Validations</h2>
            <div className="space-y-3">
              {validations.map((val) => (
                <div key={val.id} className="border border-[#144fd9]/20 bg-[#144fd9]/[0.02] rounded-xl p-4 relative">
                  <div className="absolute top-4 right-4 text-[10px] font-bold text-[#144fd9] uppercase bg-[#144fd9]/10 px-2 py-0.5 rounded-full">
                    {val.skill_category}
                  </div>
                  <p className="text-sm text-black/80 italic pr-24">"{val.public_endorsement}"</p>
                  <p className="text-xs text-black/50 mt-2 font-medium">— {val.advisor_name}, GAIN Power Advisor</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {badges.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-black/40 uppercase tracking-wider mb-3">Badges & Achievements</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {badges.map((badge) => (
                <div key={badge.id} className="border border-black/8 rounded-xl p-4 flex flex-col items-center text-center bg-white hover:border-black/15 transition-all">
                  <div className="text-3xl mb-2">{badge.badge_icon}</div>
                  <h3 className="font-bold text-sm mb-1">{badge.badge_name}</h3>
                  <p className="text-xs text-black/50 leading-relaxed mb-2">{badge.description}</p>
                  <p className="text-[10px] text-black/30 mt-auto font-medium">Earned {new Date(badge.earned_at).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <SkillEndorsements
          profile={profile}
          currentUser={user}
          currentUserProfile={myProfile}
          isOwnProfile={isOwnProfile}
        />

        <TrainingsSection memberEmail={profile.user_email} />

        {values.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-black/40 uppercase tracking-wider mb-2">Values</h2>
            <div className="flex flex-wrap gap-2">
              {values.map(([key, label]) => (
                <Badge key={key} className="bg-[#48f1d0]/10 text-[#00bf63] border-0 text-xs">{label}</Badge>
              ))}
            </div>
          </div>
        )}

        {memberOrgs.length > 0 && (
          <div>
            <h2 className="text-sm font-semibold text-black/40 uppercase tracking-wider mb-2">
              {isOwnProfile ? "My Directory Pages" : "Directory Pages"}
            </h2>
            <div className="flex flex-wrap gap-3">
              {memberOrgs.map((org) => (
                <Link key={org.id} to={org.slug ? `/org/${org.slug}` : `/org/${org.id}`} className="flex items-center gap-2 border border-black/10 rounded-xl px-3 py-2 hover:border-black/30 transition-all">
                  <div className="w-6 h-6 rounded bg-black/5 flex items-center justify-center overflow-hidden">
                    {org.logo ? <img src={org.logo} className="w-full h-full object-cover" /> : <span className="text-[10px] font-bold text-black/20">{org.org_name?.[0]}</span>}
                  </div>
                  <span className="text-xs font-medium">{org.org_name}</span>
                </Link>
              ))}
            </div>
          </div>
        )}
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
                  className="w-full px-4 py-2.5 border border-black/15 rounded-xl text-sm focus:outline-none focus:border-black/40"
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
                  className="w-full px-4 py-2.5 border border-black/15 rounded-xl text-sm focus:outline-none focus:border-black/40 resize-none"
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
    </div>
  );
}