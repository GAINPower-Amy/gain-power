import { ORG_TYPE_LABELS, SECTOR_LABELS, getOrganizationSector } from "@/lib/organizationTaxonomy";
import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { safeUrl } from "@/lib/safeUrl";
import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle2, MapPin, Globe, Linkedin, Bookmark, Heart, Building2, Users, FileText, Calendar, Briefcase,
  BookOpen, Phone, Star, ThumbsUp, DollarSign, AtSign, TrendingUp, Settings, ExternalLink
  } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link, useParams } from "react-router-dom";
import { getMemberUrl } from "../utils/profileUrls";
import MarkdownWithMentions from "../components/shared/MarkdownWithMentions";
import JobCard from "../components/shared/JobCard";
import VideoPlayer from "../components/shared/VideoPlayer";
import EventCard from "../components/shared/EventCard";
import CalendarView from "@/components/events/CalendarView";
import ViewModeToggle from "@/components/events/ViewModeToggle";
import PostCard from "../components/shared/PostCard";
import MemberPostCard from "../components/feed/MemberPostCard";
import PremiumLock from "../components/shared/PremiumLock";
import ImpactDashboardTab from "../components/org/ImpactDashboardTab";
import CaseStudiesTab from "../components/org/CaseStudiesTab";
import SocialFeedTab from "../components/org/SocialFeedTab";
import ClientsTab from "../components/org/ClientsTab";
import ContactTab from "../components/org/ContactTab";
import PageMeta from "../components/shared/PageMeta";
import ReviewCard from "../components/reviews/ReviewCard";
import ReviewForm from "../components/reviews/ReviewForm";
import ClaimOrgButton from "../components/org/ClaimOrgButton";
import ShareButton from "../components/shared/ShareButton";
import RequestIntroDialog from "../components/directory/RequestIntroDialog";
import ActivitySignals from "../components/directory/ActivitySignals";
import PremiumUpsell from "../components/shared/PremiumUpsell";
import { Sparkles, MessageSquare } from "lucide-react";
import QuickAccessBar from "@/components/shared/QuickAccessBar";
import OrgPhotoEditOverlay from "@/components/org/OrgPhotoEditOverlay";
import { publicList, isRecordId } from "@/lib/publicContent";
import { TARGET_CONSTITUENCIES_LABELS, labelFor } from "@/lib/orgFieldLabels";


const BUDGET_SCALE_LABELS = {
  "under_1m": "Under $1M",
  "1m_to_5m": "$1M - $5M",
  "5m_to_20m": "$5M - $20M",
  "20m_plus": "$20M+",
};

const LEGAL_STRUCTURE_LABELS = {
  "501c3": "501(c)(3)",
  "501c4": "501(c)(4)",
  "501c5": "501(c)(5)",
  "501c6": "501(c)(6)",
  "federal_superpac": "Super PAC",
  "federal_pac": "Federal PAC",
  "state_pac": "State PAC",
  "other_nonprofit": "Nonprofit",
  "for_profit": "For-Profit",
  "other": "Other",
};


const VALUES_LABELS = {
  values_pro_democracy: "Pro-Democracy",
  values_reproductive_freedom: "Reproductive Freedom",
  values_union_friendly: "Union-Friendly",
  values_climate_action: "Climate Action",
  values_racial_justice: "Racial Justice",
  values_gender_equity: "Gender Equity",
};

// An org is "paid" if they have any membership plan other than "none"
const isPaidOrg = (org) => org?.membership_plan && org.membership_plan !== "none";

const AVAILABILITY_CONFIG = {
  accepting_clients: { label: "✦ Accepting New Clients", color: "bg-[#22b370] text-white" },
  limited_availability: { label: "◐ Limited Availability", color: "bg-amber-400 text-black" },
  at_capacity: { label: "✕ At Capacity", color: "bg-red-500 text-white" },
};

export default function OrgProfile() {
  const { slug: routeSlug } = useParams();
  const urlParams = new URLSearchParams(window.location.search);
  const slug = routeSlug || decodeURIComponent(window.location.pathname.split("/").pop());
  return <OrgProfileView slug={slug} orgId={urlParams.get("id")} />;
}

// The profile itself. The /org/:slug page renders it full width; the directory's
// zoom panel renders this same component inside its panel, so visibility rules,
// premium locks and the claim button behave identically in both places.
export function OrgProfileView({ slug: slugProp, orgId: orgIdProp, embedded = false, initialOrg = null, deferHeavy = false, intro = null }) {
  const urlParams = new URLSearchParams(window.location.search);
  const slug = slugProp || decodeURIComponent(window.location.pathname.split("/").pop());
  const orgId = orgIdProp ?? urlParams.get("id"); // Fallback for old links
  const [user, setUser] = useState(null);
  const [isFollowed, setIsFollowed] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isOrgMember, setIsOrgMember] = useState(false);
  const [isIntroOpen, setIsIntroOpen] = useState(false);
  const [eventsView, setEventsView] = useState("list");

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (auth) setUser(await base44.auth.me());
    })();
  }, []);

  const { data: queryOrg, isLoading } = useQuery({
    queryKey: ["org", slug, orgId],
    queryFn: async () => {
      // Try slug first, fallback to id — via the public pipe (works for logged-out visitors).
      // publicList can rate-limit (429) or error; swallow those so the direct-SDK fallback below still runs.
      let orgs = [];
      if (slug && slug !== "OrgProfile") {
        orgs = await publicList("Organization", { slug }).catch(() => []) || [];
        if (orgs.length === 0 && isRecordId(slug)) {
          orgs = await publicList("Organization", { id: slug }).catch(() => []) || [];
        }
      }
      if (orgs.length === 0 && isRecordId(orgId)) {
        orgs = await publicList("Organization", { id: orgId }).catch(() => []) || [];
      }
      // Fallback for owners/admins previewing non-approved orgs (RLS allows their own records)
      if (orgs.length === 0) {
        if (slug && slug !== "OrgProfile") {
          let d = await base44.entities.Organization.filter({ slug });
          if (!d.length && isRecordId(slug)) d = await base44.entities.Organization.filter({ id: slug });
          if (d.length) orgs = d;
        }
        if (orgs.length === 0 && isRecordId(orgId)) {
          const d = await base44.entities.Organization.filter({ id: orgId });
          if (d.length) orgs = d;
        }
      }
      return orgs[0];
    },
    enabled: !!slug || !!orgId,
  });

  // The card that opened the panel already knows the name, logo and tagline, so
  // the profile paints immediately and fills in the rest when the record lands.
  const org = queryOrg || initialOrg;

  const resolvedOrgId = org?.id || orgId;

  const { data: publicMemberships = [] } = useQuery({
    queryKey: ["public-org-memberships", resolvedOrgId],
    queryFn: () => base44.entities.OrgMembership.filter({ org_id: resolvedOrgId, is_public_team_member: true }),
    enabled: !!resolvedOrgId,
  });

  const memberEmails = publicMemberships.map(m => m.user_email);

  const { data: employeeProfiles = [] } = useQuery({
    queryKey: ["employee-profiles", memberEmails.join(",")],
    queryFn: () => {
      if (memberEmails.length === 0) return [];
      return base44.entities.MemberProfile.filter({ user_email: { $in: memberEmails }, status: "approved" });
    },
    enabled: memberEmails.length > 0,
  });

  const { data: mentionedMembers = [] } = useQuery({
    queryKey: ["org-mentioned-members", org?.slug, org?.org_name],
    queryFn: async () => {
      if (!org) return [];
      const slugMention = org.slug || '___nonexistent___';
      const nameMention = org.org_name ? org.org_name.replace(/\s+/g, '') : '___nonexistent___';
      return base44.entities.MemberProfile.filter({
        status: "approved",
        $or: [
          { bio: { $regex: `@${slugMention}`, $options: "i" } },
          { bio: { $regex: `@${nameMention}`, $options: "i" } }
        ]
      });
    },
    enabled: !!org,
  });

  const allTeamProfilesMap = new Map();
  employeeProfiles.forEach(p => allTeamProfilesMap.set(p.id, p));
  mentionedMembers.forEach(p => allTeamProfilesMap.set(p.id, p));
  const allTeamProfiles = Array.from(allTeamProfilesMap.values());

  const { data: mentions = [] } = useQuery({
    queryKey: ["org-mentions", org?.slug, org?.org_name],
    queryFn: async () => {
      if (!org) return [];
      const slugMention = org.slug || '___nonexistent___';
      const nameMention = org.org_name ? org.org_name.replace(/\s+/g, '') : '___nonexistent___';
      const filter = {
        $or: [
          { body: { $regex: `@${slugMention}`, $options: "i" } },
          { body: { $regex: `@${nameMention}`, $options: "i" } }
        ]
      };
      const [orgPosts, memberPosts] = await Promise.all([
        publicList("Post", { ...filter, status: "published" }),
        base44.entities.MemberPost.filter(filter)
      ]);
      return [
        ...orgPosts.map(p => ({ ...p, _type: 'post' })),
        ...memberPosts.map(p => ({ ...p, _type: 'member_post' }))
      ].sort((a, b) => new Date(b.published_at || b.created_date) - new Date(a.published_at || a.created_date));
    },
    enabled: !!org,
  });

  const { data: posts = [] } = useQuery({
    queryKey: ["org-posts", resolvedOrgId],
    queryFn: () => publicList("Post", { org_id: resolvedOrgId, status: "published" }, "-published_at", 20),
    enabled: !!resolvedOrgId,
  });

  const { data: events = [] } = useQuery({
    queryKey: ["org-events", resolvedOrgId],
    queryFn: () => publicList("Event", { org_id: resolvedOrgId, status: "published" }, "start_time", 20),
    enabled: !!resolvedOrgId,
  });

  const { data: jobs = [] } = useQuery({
    queryKey: ["org-jobs", org?.id],
    queryFn: () => publicList("Job", { org_id: org?.id, status: "published" }, "-published_at", 50),
    enabled: !!org?.id,
  });

  const { data: employerBrandProfiles = [] } = useQuery({
    queryKey: ["employer-brand", resolvedOrgId],
    queryFn: () => base44.entities.EmployerBrandProfile.filter({ org_id: resolvedOrgId, status: "published" }, "-updated_date", 1),
    enabled: !!resolvedOrgId,
  });
  const employerBrand = employerBrandProfiles[0];

  const { data: personOrgRelationships = [] } = useQuery({
    queryKey: ["person-org-relationships", resolvedOrgId],
    queryFn: () => base44.entities.PersonOrganizationRelationship.filter({ org_id: resolvedOrgId, is_current: true, is_public: true, is_verified: true }, "sort_order", 100),
    enabled: !!resolvedOrgId,
  });

  const relationshipEmails = personOrgRelationships.map((r) => r.person_email).filter(Boolean);
  const { data: relationshipProfiles = [] } = useQuery({
    queryKey: ["relationship-profiles", relationshipEmails.join(",")],
    queryFn: () => relationshipEmails.length
      ? base44.entities.MemberProfile.filter({ user_email: { $in: relationshipEmails }, status: "approved" }, null, 100)
      : [],
    enabled: relationshipEmails.length > 0,
  });

  const { data: providerServices = [] } = useQuery({
    queryKey: ["provider-services", resolvedOrgId],
    queryFn: () => base44.entities.ProviderService.filter({ provider_org_id: resolvedOrgId, status: "active" }, "-featured", 100),
    enabled: !!resolvedOrgId,
  });

  const { data: follows = [] } = useQuery({
    queryKey: ["org-follows", resolvedOrgId, user?.email],
    queryFn: () => base44.entities.OrgFollow.filter({ org_id: resolvedOrgId, follower_email: user.email }),
    enabled: !!resolvedOrgId && !!user,
  });

  const { data: orgAccess } = useQuery({
    queryKey: ["org-membership-check", resolvedOrgId, user?.id],
    queryFn: async () => {
      const response = await base44.functions.invoke("getMyOrgAccess", { org_id: resolvedOrgId });
      return response?.data?.access || null;
    },
    enabled: !!resolvedOrgId && !!user,
  });

  const { data: caseStudies = [] } = useQuery({
    queryKey: ["case-studies", resolvedOrgId],
    queryFn: () => base44.entities.CaseStudy.filter({ org_id: resolvedOrgId, status: "published" }, "sort_order", 20),
    enabled: !!resolvedOrgId,
  });

  const { data: testimonials = [] } = useQuery({
    queryKey: ["testimonials", resolvedOrgId],
    queryFn: () => base44.entities.Testimonial.filter({ org_id: resolvedOrgId, status: "published" }, "sort_order", 20),
    enabled: !!resolvedOrgId,
  });

  const { data: recommendations = [] } = useQuery({
    queryKey: ["recommendations", resolvedOrgId, user?.id],
    queryFn: async () => {
      const response = await base44.functions.invoke("getOrgRecommendations", { org_id: resolvedOrgId });
      return response?.data?.results || [];
    },
    enabled: !!resolvedOrgId,
  });

  const { data: verifiedRelationships = [] } = useQuery({
    queryKey: ["verified-provider-relationships", resolvedOrgId],
    queryFn: () => base44.entities.ProviderClientRelationship.filter({ provider_org_id: resolvedOrgId, verification_status: "verified", is_public: true }, "-cycle_year", 200),
    enabled: !!resolvedOrgId,
  });

  const { data: impactMetrics = [] } = useQuery({
    queryKey: ["org-impact-metrics", resolvedOrgId],
    queryFn: () => base44.entities.OrgImpactMetric.filter({ org_id: resolvedOrgId }, "-created_date"),
    enabled: !!resolvedOrgId,
  });

  const queryClient = useQueryClient();

  const { data: savedLists = [] } = useQuery({
    queryKey: ["saved-org-lists", user?.email],
    queryFn: () => base44.entities.SavedList.filter({ user_email: user.email }),
    enabled: !!user,
  });

  useEffect(() => {
    setIsFollowed(follows.length > 0);
  }, [follows]);

  useEffect(() => {
    setIsBookmarked(savedLists.some((list) => Array.isArray(list.org_ids) && list.org_ids.includes(resolvedOrgId)));
  }, [savedLists, resolvedOrgId]);

  useEffect(() => {
    setIsOrgMember(!!orgAccess?.can_edit);
  }, [orgAccess]);

  useEffect(() => {
    if (org && org.id) {
      base44.functions.invoke("trackOrgEvent", { org_id: org.id, event_type: "view" }).catch(() => {});
    }
  }, [org?.id, user?.email]);

  const handleFollow = async () => {
    if (!user) return base44.auth.redirectToLogin();
    if (isFollowed) {
      if (follows[0]) await base44.entities.OrgFollow.delete(follows[0].id);
      setIsFollowed(false);
    } else {
      await base44.entities.OrgFollow.create({ org_id: resolvedOrgId, follower_email: user.email });
      setIsFollowed(true);
    }
    queryClient.invalidateQueries({ queryKey: ["org-follows", resolvedOrgId, user.email] });
  };

  const handleBookmark = async () => {
    if (!user) return base44.auth.redirectToLogin();
    const defaultList = savedLists.find((list) => list.is_default) || savedLists[0];
    if (!defaultList) {
      await base44.entities.SavedList.create({
        user_email: user.email,
        list_name: "Saved Organizations",
        org_ids: [resolvedOrgId],
        is_default: true,
      });
      setIsBookmarked(true);
    } else {
      const currentIds = Array.isArray(defaultList.org_ids) ? defaultList.org_ids : [];
      const nextIds = isBookmarked
        ? currentIds.filter((id) => id !== resolvedOrgId)
        : [...new Set([...currentIds, resolvedOrgId])];
      await base44.entities.SavedList.update(defaultList.id, { org_ids: nextIds });
      setIsBookmarked(!isBookmarked);
    }
    queryClient.invalidateQueries({ queryKey: ["saved-org-lists", user.email] });
  };

  if (!org && isLoading) {
    return (
      <div>
        {/* Cover skeleton */}
        <div className="h-48 md:h-64 bg-gradient-to-r from-black/5 via-black/10 to-black/5 animate-pulse" />
        
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          {/* Header skeleton */}
          <div className="flex flex-col md:flex-row gap-6 -mt-12 relative z-10">
            <div className="w-24 h-24 rounded-2xl border-4 border-white bg-white shadow-md" />
            <div className="flex-1 pt-2 md:pt-8 space-y-3">
              <div className="h-8 bg-black/5 rounded-lg w-64 animate-pulse" />
              <div className="h-4 bg-black/5 rounded w-96 animate-pulse" />
              <div className="flex gap-2">
                <div className="h-6 w-32 bg-black/5 rounded-full animate-pulse" />
                <div className="h-6 w-24 bg-black/5 rounded-full animate-pulse" />
              </div>
            </div>
          </div>

          {/* Tabs skeleton */}
          <div className="mt-8 border-b border-black/10 flex gap-4">
            {Array(6).fill(0).map((_, i) => (
              <div key={i} className="h-10 w-20 bg-black/5 rounded-t animate-pulse" />
            ))}
          </div>

          {/* Content skeleton */}
          <div className="py-8 space-y-4">
            <div className="h-4 bg-black/5 rounded w-full animate-pulse" />
            <div className="h-4 bg-black/5 rounded w-5/6 animate-pulse" />
            <div className="h-4 bg-black/5 rounded w-4/6 animate-pulse" />
          </div>
        </div>
      </div>
    );
  }

  if (!org) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center">
        <Building2 className="w-12 h-12 text-black/10 mx-auto" />
        <p className="mt-4 text-black/40">Organization not found.</p>
      </div>
    );
  }

  // The zoom panel passes its own header and overview; the /org/:slug page keeps
  // its existing cover and header untouched.
  const introNode = typeof intro === "function" ? intro(org, { user, isOrgMember }) : intro;

  const paid = isPaidOrg(org);
  const values = Object.entries(VALUES_LABELS).filter(([key]) => org[key]);

  // Placeholder blurred content for locked sections
  const fakeCaseStudies = [
    { id: "1", title: "Winning the State Senate Race", client_name: "Campaign X", challenge: "Needed to flip a red district.", solution: "Targeted digital ads and field program.", result: "+12pts swing, won by 4%", tags: ["digital", "field"] },
    { id: "2", title: "Grassroots Fundraising Push", client_name: "PAC Y", challenge: "Needed to raise $500k in 60 days.", solution: "Small-dollar email program with matching.", result: "$620k raised from 4,200 donors", tags: ["fundraising"] },
  ];
  const fakeTestimonials = [
    { id: "1", quote: "They transformed our digital strategy and helped us win a race everyone said was unwinnable.", author_name: "Campaign Manager", author_title: "Campaign Manager", author_org: "State Senate Campaign" },
    { id: "2", quote: "Best vendor we've worked with. On-time, on-budget, and results-driven.", author_name: "Political Director", author_title: "Political Director", author_org: "State Party Committee" },
  ];

  return (
    <div>
      <PageMeta
        title={org.org_name}
        description={org.tagline || org.about?.replace(/[#*>\-`]/g, "").slice(0, 200)}
        image={org.share_image || org.cover_image || org.logo}
        imageAlt={org.share_image_alt || org.org_name}
      />
      {introNode}

      {/* Cover — the page's own; the panel brings its artwork header instead */}
      {!introNode && <div className={`bg-black relative group/cover ${embedded ? "h-36 md:h-44" : "h-48 md:h-64"}`}>
        {org.cover_image && <img src={org.cover_image} alt="" className="w-full h-full object-cover" />}
        {(user?.role === "admin" || isOrgMember) && (
          <div className="absolute inset-0 opacity-0 group-hover/cover:opacity-100 transition-opacity">
            <OrgPhotoEditOverlay
              orgId={resolvedOrgId}
              field="cover_image"
              align="bottom-right"
              onSaved={() => queryClient.invalidateQueries({ queryKey: ["org", slug, orgId] })}
              onCleared={() => queryClient.invalidateQueries({ queryKey: ["org", slug, orgId] })}
            />
          </div>
        )}
        {paid && (
          <div className="absolute top-4 right-4 bg-black/80 text-white text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full flex items-center gap-1.5">
            <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" /> Premium Member
          </div>
        )}
        {org.availability_status && AVAILABILITY_CONFIG[org.availability_status] && (
          <div className={`absolute bottom-4 left-4 text-[11px] font-bold px-3 py-1.5 rounded-full ${AVAILABILITY_CONFIG[org.availability_status].color}`}>
            {AVAILABILITY_CONFIG[org.availability_status].label}
          </div>
        )}
      </div>}

      <div className={embedded ? "px-4 sm:px-6" : "max-w-5xl mx-auto px-4 sm:px-6"}>
        {/* Header */}
        {!introNode && <div className="relative -mt-16 mb-6">
          <div className="w-28 h-28 rounded-2xl border-4 border-white bg-white shadow-lg overflow-hidden flex items-center justify-center relative z-10 mb-4 group/logo">
            {org.logo ? (
              <img src={org.logo} alt={org.org_name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-3xl font-bold text-black/10">{org.org_name?.[0]}</span>
            )}
            {(user?.role === "admin" || isOrgMember) && (
              <div className="absolute inset-0 opacity-0 group-hover/logo:opacity-100 transition-opacity">
                <OrgPhotoEditOverlay
                  orgId={resolvedOrgId}
                  field="logo"
                  align="center"
                  compact
                  onSaved={() => queryClient.invalidateQueries({ queryKey: ["org", slug, orgId] })}
                  onCleared={() => queryClient.invalidateQueries({ queryKey: ["org", slug, orgId] })}
                />
              </div>
            )}
          </div>
          <div className="bg-white rounded-2xl shadow-lg p-6">
            <div className="flex items-start justify-between flex-wrap gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl md:text-3xl font-bold">{org.org_name}</h1>
                  {(org.is_verified || org.verification_status === 'verified') && <CheckCircle2 className="w-6 h-6 text-[#12ccf7]" />}
                </div>
                {org.tagline && <p className="text-black/50 mt-1">{org.tagline}</p>}
                <div className="flex items-center gap-3 mt-3 flex-wrap">
                  <Badge variant="outline" className="border-black/10 text-black/60">
                    {ORG_TYPE_LABELS[org.org_type] || org.org_type}
                  </Badge>
                  {getOrganizationSector(org) && <Badge variant="outline">{SECTOR_LABELS[getOrganizationSector(org)]}</Badge>}
                  {org.hgl_portfolio && (
                    org.hgl_profile_url ? (
                      <a href={org.hgl_profile_url} target="_blank" rel="noopener noreferrer" title="See the Higher Ground Labs portfolio profile">
                        <Badge className="bg-indigo-50 text-indigo-800 border border-indigo-200 hover:bg-indigo-100">HGL Portfolio ↗</Badge>
                      </a>
                    ) : (
                      <Badge className="bg-indigo-50 text-indigo-800 border border-indigo-200">HGL Portfolio</Badge>
                    )
                  )}
                  {org.claim_status === 'approved' && (
                    <Badge variant="outline" className="border-[#12ccf7]/40 text-[#0e86a8] bg-[#12ccf7]/5">Managed by organization</Badge>
                  )}
                  {(jobs.length > 0 || employerBrand?.actively_recruiting || org.hiring_status === 'actively_hiring') && (
                    <Badge className="bg-[#bffa30]/35 text-green-900 border border-[#bffa30]/60">We’re Hiring</Badge>
                  )}
                  {org.legal_structure && (
                    <Badge variant="outline" className="border-black/10 text-black/60">
                      {LEGAL_STRUCTURE_LABELS[org.legal_structure]}
                    </Badge>
                  )}
                  {org.primary_location && (
                    <span className="flex items-center gap-1 text-xs text-black/40">
                      <MapPin className="w-3 h-3" /> {org.primary_location}
                    </span>
                  )}
                  {org.remote_only && (
                    <span className="text-xs text-[#22b370] font-medium">Remote</span>
                  )}
                </div>
                <div className="mt-3">
                  <ActivitySignals orgId={resolvedOrgId} />
                </div>
                {providerServices.length > 0 && (org.marketplace_last_confirmed_at || org.marketplace_last_updated_at) && (
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-black/45">
                    {org.marketplace_last_confirmed_at && <span>Last confirmed by provider: {new Date(org.marketplace_last_confirmed_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</span>}
                    {org.marketplace_last_updated_at && <span>Last updated: {new Date(org.marketplace_last_updated_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</span>}
                  </div>
                )}
                {(recommendations.length > 0 || verifiedRelationships.length > 0) && (
                  <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium text-black/60">
                    {recommendations.length > 0 && <span>{recommendations.length} member recommendation{recommendations.length !== 1 ? "s" : ""}</span>}
                    {recommendations.length > 0 && verifiedRelationships.length > 0 && <span>·</span>}
                    {verifiedRelationships.length > 0 && <span>{verifiedRelationships.length} verified engagement{verifiedRelationships.length !== 1 ? "s" : ""}</span>}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {user?.role === "admin" && (
                  <Link to={`/OrgEdit?id=${resolvedOrgId}`}>
                    <Button variant="outline" size="sm" className="rounded-full border-black/30 text-black hover:bg-black/5">
                      <Settings className="w-4 h-4 mr-1.5" /> Edit Org Details
                    </Button>
                  </Link>
                )}
                {isOrgMember && (
                  <Link to={`/EmployerBrandEdit?org_id=${resolvedOrgId}`}>
                    <Button variant="outline" size="sm" className="rounded-full">
                      <Settings className="w-4 h-4 mr-1.5" /> Manage Employer Profile
                    </Button>
                  </Link>
                )}
                {jobs.length > 0 && (
                  <Button onClick={() => document.querySelector('[value="jobs"]')?.click()} className="bg-black text-white hover:bg-black/85 rounded-full" size="sm">
                    <Briefcase className="w-4 h-4 mr-1.5" /> View Open Jobs
                  </Button>
                )}
                {jobs.length === 0 && employerBrand?.careers_page_url && (
                  <a href={employerBrand.careers_page_url} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="sm" className="rounded-full">
                      <ExternalLink className="w-4 h-4 mr-1.5" /> Careers Page
                    </Button>
                  </a>
                )}
                {['political_consulting', 'tech_data_vendor', 'creative_media_vendor', 'legal_compliance_accounting', 'fundraising_vendor', 'field_organizing_vendor', 'training_coaching'].includes(org.org_type) && (
                  <Button onClick={() => setIsIntroOpen(true)} className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full" size="sm">
                    <MessageSquare className="w-4 h-4 mr-1.5" /> Request Intro
                  </Button>
                )}
                {org.website && (
                  <a href={safeUrl(org.website)} target="_blank" rel="noopener noreferrer" onClick={() => {
                    base44.functions.invoke("trackOrgEvent", { org_id: org.id, event_type: "website_click" }).catch(() => {});
                  }}>
                    <Button variant="outline" size="sm" className="rounded-full">
                      <Globe className="w-4 h-4 mr-1.5" /> Website
                    </Button>
                  </a>
                )}
                {paid && org.donate_url && (
                  <a href={org.donate_url} target="_blank" rel="noopener noreferrer" onClick={() => {
                    base44.functions.invoke("trackOrgEvent", { org_id: org.id, event_type: "donate_click" }).catch(() => {});
                  }}>
                    <Button className="bg-black text-white hover:bg-black/80 rounded-full" size="sm">
                      <DollarSign className="w-4 h-4 mr-1.5" /> Donate
                    </Button>
                  </a>
                )}
                {paid && org.scheduling_link && (
                  <a href={org.scheduling_link} target="_blank" rel="noopener noreferrer" onClick={() => {
                    base44.functions.invoke("trackOrgEvent", { org_id: org.id, event_type: "schedule_click" }).catch(() => {});
                  }}>
                    <Button className="bg-[#144fd9] text-white hover:bg-[#144fd9]/90 rounded-full" size="sm">
                      <Calendar className="w-4 h-4 mr-1.5" /> Schedule Call
                    </Button>
                  </a>
                )}
                <ClaimOrgButton org={org} user={user} />
                
                <Button variant="outline" size="sm" className="rounded-full" onClick={handleFollow}>
                  <Heart className={`w-4 h-4 mr-1.5 ${isFollowed ? "fill-black text-black" : ""}`} />
                  {isFollowed ? "Following" : "Follow"}
                </Button>
                <Button variant="outline" size="icon" className="rounded-full w-9 h-9" onClick={handleBookmark}>
                  <Bookmark className={`w-4 h-4 ${isBookmarked ? "fill-black" : ""}`} />
                </Button>
                <ShareButton className="rounded-full" title={org.org_name} url={`${window.location.origin}/functions/socialShare?type=org&id=${org.id}`} />
              </div>
            </div>
          </div>
        </div>}

        {/* Tabs */}
        {deferHeavy ? (
          // The zoom panel mounts the tabs once the camera move has landed, so the
          // opening never waits on the heavier sections.
          <div className="mt-8 space-y-3" aria-hidden="true">
            <div className="h-10 bg-black/[0.04] rounded-lg w-full animate-pulse" />
            <div className="h-4 bg-black/[0.04] rounded w-3/4 animate-pulse" />
            <div className="h-4 bg-black/[0.04] rounded w-2/3 animate-pulse" />
            <div className="h-4 bg-black/[0.04] rounded w-1/2 animate-pulse" />
          </div>
        ) : (() => {
          // Sector-based ordering: companies lead with Services and move Events later; nonprofits keep the default order (Programs comes with its data field).
          // Companies use the shared sector rules (sector field, or inferred from org_type / legal structure).
          const isCompany = getOrganizationSector(org) === "business";
          // Parties, candidates and committees do not carry vendor-style Portfolio or Clients sections.
          const isPoliticalOrg = getOrganizationSector(org) === "political";
          const hiddenForSector = isPoliticalOrg ? ["case-studies", "testimonials"] : [];
          const leadTabs = isCompany ? ["about", "gigs"] : ["about"];
          const demotedTabs = isCompany ? ["events"] : [];
          const orderTabs = (list) => [
            ...leadTabs.map((v) => list.find((t) => t.value === v)).filter(Boolean),
            ...list.filter((t) => !leadTabs.includes(t.value) && !demotedTabs.includes(t.value)),
            ...list.filter((t) => demotedTabs.includes(t.value)),
          ];
          const availableTabs = orderTabs([
            { value: "about", label: "About", icon: Building2 },
            { value: "team", label: "Team", icon: Users, count: relationshipProfiles.length, isEmpty: relationshipProfiles.length === 0 },
            { value: "culture", label: "Culture", icon: Heart, isEmpty: !employerBrand && !org.culture_video_url },
            { value: "jobs", label: "Jobs", icon: Briefcase, count: jobs.length, isEmpty: jobs.length === 0 },
            { value: "gigs", label: "Services", icon: Sparkles, count: providerServices.length, isEmpty: providerServices.length === 0 && !isOrgMember },
            { value: "impact", label: "Impact", icon: TrendingUp, count: impactMetrics.length, isEmpty: impactMetrics.length === 0 && !isOrgMember },
            { value: "reviews", label: "Recommendations", icon: ThumbsUp, count: recommendations.length, isEmpty: recommendations.length === 0 && !user },
            // Portfolio and Clients are paid features. On free pages only the page's own
            // managers see them (with an upgrade prompt); visitors never see a locked tab.
            { value: "case-studies", label: "Portfolio", icon: BookOpen, premium: true, count: paid ? caseStudies.length : 0, isEmpty: paid ? caseStudies.length === 0 : !isOrgMember },
            { value: "testimonials", label: "Clients", icon: Building2, premium: true, count: paid ? testimonials.length : 0, isEmpty: paid ? testimonials.length === 0 : !isOrgMember },
            // Basic contact is free on every page.
            { value: "contact", label: "Contact", icon: Phone },
            { value: "posts", label: "Posts", icon: FileText, count: posts.length, isEmpty: posts.length === 0 },
            { value: "events", label: "Events", icon: Calendar, count: events.length, isEmpty: events.length === 0 },
            { value: "mentions", label: "Mentions", icon: AtSign, count: mentions.length, isEmpty: mentions.length === 0 },
            { value: "pricing", label: "Pricing & Rates", icon: DollarSign, count: 0, isEmpty: !org.pricing_narrative && !org.rate_sheet_url },
            ...(org.social_twitter || org.social_bluesky || org.social_instagram ? [{ value: "social", label: "Social", icon: Globe }] : []),
          ].filter(tab => !(org.hidden_tabs || []).includes(tab.value) && !hiddenForSector.includes(tab.value) && !tab.isEmpty));

          const defaultTab = availableTabs[0]?.value || "about";

          return (
            <Tabs defaultValue={defaultTab} className="mt-8">
              <TabsList className="bg-transparent border-b border-black/10 rounded-none w-full justify-start gap-0 h-auto p-0 overflow-x-auto">
                {availableTabs.map((tab) => (
                  <TabsTrigger
                    key={tab.value}
                value={tab.value}
                className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent data-[state=active]:shadow-none px-4 py-3 text-sm font-medium text-black/40 data-[state=active]:text-black whitespace-nowrap flex items-center gap-1.5"
              >
                {tab.label}
                {tab.premium && !paid && <span className="text-[8px] bg-black/10 px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wide">Pro</span>}
                {tab.count > 0 && (
                  <span className="text-[10px] bg-black/5 px-1.5 py-0.5 rounded-full">{tab.count}</span>
                )}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Recommendations */}
          <TabsContent value="reviews" className="py-8">
            <div className="space-y-8">
              {(recommendations.length > 0 || verifiedRelationships.length > 0) && (
                <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-8 text-center">
                  <div className="flex items-center justify-center gap-3 mb-3"><div className="w-16 h-16 rounded-full bg-[#22b370] text-white flex items-center justify-center"><ThumbsUp className="w-8 h-8" /></div></div>
                  <div className="flex flex-wrap justify-center gap-x-8 gap-y-3">
                    <div><p className="text-3xl font-bold">{recommendations.length}</p><p className="text-sm text-black/55">Member recommendation{recommendations.length !== 1 ? "s" : ""}</p></div>
                    <div><p className="text-3xl font-bold">{verifiedRelationships.length}</p><p className="text-sm text-black/55">Verified engagement{verifiedRelationships.length !== 1 ? "s" : ""}</p></div>
                    <div><p className="text-3xl font-bold">{recommendations.filter(r => r.would_serve_as_reference).length}</p><p className="text-sm text-black/55">Reference{recommendations.filter(r => r.would_serve_as_reference).length !== 1 ? "s" : ""} available</p></div>
                  </div>
                </div>
              )}

              {user && <ReviewForm orgId={resolvedOrgId} />}

              <div>
                <h3 className="text-lg font-semibold mb-4">{recommendations.length > 0 ? "Professional Recommendations" : "No Recommendations Yet"}</h3>
                {recommendations.length === 0 ? <p className="text-center py-12 text-black/40">No member recommendations have been published yet. This does not affect the provider's marketplace relevance or standing.</p> : <div className="space-y-4">{recommendations.map((review) => <ReviewCard key={review.id} review={review} canRespond={isOrgMember} />)}</div>}
              </div>
            </div>
          </TabsContent>

          {/* Impact Dashboard */}
          <TabsContent value="impact" className="py-0">
            <ImpactDashboardTab orgId={resolvedOrgId} isOwner={isOrgMember} metrics={impactMetrics} />
          </TabsContent>

          {/* About — always free */}
          <TabsContent value="about" className="py-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="md:col-span-2 space-y-8">
                {org.culture_video_url && (
                  <div className="mb-6">
                    <h3 className="text-base font-semibold mb-3 text-black">Meet the Team / Culture</h3>
                    <VideoPlayer url={org.culture_video_url} />
                  </div>
                )}
                {org.about && (
                  <div>
                    <MarkdownWithMentions text={org.about} allowHtml className="prose prose-sm max-w-none text-black/70 leading-relaxed" />
                  </div>
                )}
                
                {org.issue_focus?.length > 0 && (
                  <div>
                    <h3 className="text-base font-semibold mb-3 text-black">Issue Expertise</h3>
                    <div className="flex flex-wrap gap-2">
                      {org.issue_focus.map((t) => (
                        <span key={t} className="text-xs bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full border border-blue-100">
                          {t.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {org.target_constituencies?.length > 0 && (
                  <div>
                    <h3 className="text-base font-semibold mb-3 text-black">Communities Served</h3>
                    <div className="flex flex-wrap gap-2">
                      {org.target_constituencies.map((t) => (
                        <span key={t} className="text-xs bg-amber-50 text-amber-700 px-3 py-1.5 rounded-full border border-amber-100">
                          {labelFor(t, TARGET_CONSTITUENCIES_LABELS)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                
                {values.length > 0 && (
                  <div>
                    <h3 className="text-base font-semibold mb-3 text-black">Values Alignment</h3>
                    <div className="flex flex-wrap gap-2">
                      {values.map(([key, label]) => (
                        <Badge key={key} className="bg-[#22b370]/10 text-[#22b370] border border-[#22b370]/20 font-medium text-xs px-3 py-1.5">
                          {label}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
                
                {org.tags?.length > 0 && (
                  <div>
                    <h3 className="text-base font-semibold mb-3 text-black">Services</h3>
                    <div className="flex flex-wrap gap-2">
                      {org.tags.map((t) => (
                        <span key={t} className="text-xs bg-black/[0.04] hover:bg-black/[0.08] px-3 py-1.5 rounded-full border border-black/5 transition-colors">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              <div className="space-y-6">
                
                {/* Organizational Scale / Details */}
                {(org.founding_year || org.team_size || org.budget_scale) && (
                  <div>
                    <h3 className="text-sm font-semibold mb-3 text-black/60 uppercase tracking-wide">Organization Details</h3>
                    <div className="flex flex-col gap-2">
                      {org.founding_year && (
                        <div className="flex justify-between items-center bg-black/[0.02] p-2 rounded-md border border-black/5 text-sm">
                          <span className="text-black/60">Founded</span>
                          <span className="font-medium">{org.founding_year}</span>
                        </div>
                      )}
                      {org.team_size && (
                        <div className="flex justify-between items-center bg-black/[0.02] p-2 rounded-md border border-black/5 text-sm">
                          <span className="text-black/60">Team Size</span>
                          <span className="font-medium">{org.team_size} employees</span>
                        </div>
                      )}
                      {org.budget_scale && (
                        <div className="flex justify-between items-center bg-black/[0.02] p-2 rounded-md border border-black/5 text-sm">
                          <span className="text-black/60">Budget</span>
                          <span className="font-medium">{BUDGET_SCALE_LABELS[org.budget_scale]}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {(org.women_owned || org.bipoc_owned || org.unionized_workforce === "yes" || org.is_verified || org.verification_status === 'verified') && (
                  <div>
                    <h3 className="text-sm font-semibold mb-3 text-black/60 uppercase tracking-wide">Identity</h3>
                    <div className="flex flex-col gap-2">
                      {(org.is_verified || org.verification_status === 'verified') && (
                        <Badge className="bg-[#12ccf7]/10 text-[#12ccf7] border border-[#12ccf7]/20 text-xs font-medium px-3 py-1.5 w-fit flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Verified Organization
                        </Badge>
                      )}
                      {org.women_owned && (
                        <Badge className="bg-black/5 text-black border border-black/10 text-xs font-medium px-3 py-1.5 w-fit">
                          🏅 Women-Owned
                        </Badge>
                      )}
                      {org.bipoc_owned && (
                        <Badge className="bg-[#144fd9]/10 text-[#144fd9] border border-[#144fd9]/20 text-xs font-medium px-3 py-1.5 w-fit">
                          🏅 BIPOC-Owned
                        </Badge>
                      )}
                      {org.unionized_workforce === "yes" && (
                        <Badge className="bg-purple-100 text-purple-700 border border-purple-200 text-xs font-medium px-3 py-1.5 w-fit">
                          🤝 Unionized Workforce
                        </Badge>
                      )}
                      {org.progressive_clients_only && (
                        <Badge className="bg-blue-50 text-blue-700 border border-blue-200 text-xs font-medium px-3 py-1.5 w-fit">
                          💙 Democratic &amp; Progressive Clients Only
                        </Badge>
                      )}
                    </div>
                  </div>
                )}

                {/* Upgrade prompt */}
                {!org.featured && isOrgMember && (
                  <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-4 mt-6">
                    <div className="flex items-center gap-2 mb-2">
                      <Sparkles className="w-4 h-4 text-amber-600" />
                      <h4 className="font-semibold text-sm text-amber-900">Upgrade Your Listing</h4>
                    </div>
                    <p className="text-xs text-amber-700 mb-3">Strengthen your organization presence with richer employer branding, visibility, recruiting benefits and premium profile features.</p>
                    <Link to={`/OrgMembershipUpgrade?org_id=${org.id}`}>
                      <Button size="sm" className="w-full bg-amber-500 hover:bg-amber-600 text-white rounded-full text-xs font-bold uppercase tracking-wider shadow-sm">
                        Upgrade Now
                      </Button>
                    </Link>
                  </div>
                )}

                
                {/* Also hiring link */}
                {jobs.length > 0 && (
                  <div className="bg-[#bffa30]/20 border border-[#bffa30]/50 rounded-xl p-4 mt-4 flex items-center justify-between gap-4">
                    <div>
                      <h4 className="font-semibold text-sm text-green-900">We’re Hiring</h4>
                      <p className="text-xs text-green-800">This organization has {jobs.length} open position{jobs.length !== 1 ? 's' : ''}.</p>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => document.querySelector('[value="jobs"]')?.click()} className="bg-white rounded-full text-xs border-green-200 hover:bg-green-50 text-green-900">
                      View Jobs
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Portfolio — premium */}
          <TabsContent value="case-studies" className="py-8">
            <PremiumLock isPaid={paid} isOwner={isOrgMember} label="Portfolio is a Premium Feature">
              <CaseStudiesTab caseStudies={paid ? caseStudies : fakeCaseStudies} />
            </PremiumLock>
          </TabsContent>

          {/* Clients — premium */}
          <TabsContent value="testimonials" className="py-8">
            <PremiumLock isPaid={paid} isOwner={isOrgMember} label="Client List is a Premium Feature">
              <ClientsTab clients={paid ? testimonials : fakeTestimonials} />
            </PremiumLock>
          </TabsContent>

          {/* Contact — premium */}
          <TabsContent value="contact" className="py-8">
            <ContactTab org={org} user={user} />
          </TabsContent>

          {/* Team */}
          <TabsContent value="team" className="py-8">
            {relationshipProfiles.length === 0 ? (
              <p className="text-center py-12 text-black/30">No verified team members listed yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Current team from the professional graph */}
                {relationshipProfiles.map((mp) => {
                  const relationship = personOrgRelationships.find((r) => r.person_email === mp.user_email);
                  return (
                  <Link key={`relationship-${mp.id}`} to={getMemberUrl(mp)} className="border border-black/8 rounded-xl p-5 block hover:border-black/20 hover:shadow-md transition-all relative">
                    <div className="absolute top-3 right-3">
                      <Badge className="bg-[#12ccf7]/10 text-[#144fd9] border-0 text-[10px]">Current Team</Badge>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-full bg-black/5 shrink-0 overflow-hidden flex items-center justify-center">
                        {mp.headshot ? <img src={mp.headshot} alt={mp.full_name} className="w-full h-full object-cover" /> : <span className="text-lg font-bold text-black/15">{mp.full_name?.[0]}</span>}
                      </div>
                      <div>
                        <p className="font-semibold text-sm hover:text-[#144fd9] transition-colors">{mp.full_name}</p>
                        <p className="text-xs text-black/50">{relationship?.title || mp.current_title}</p>
                        {mp.pronouns && <p className="text-[10px] text-black/30">{mp.pronouns}</p>}
                      </div>
                    </div>
                    {mp.bio && <p className="text-xs text-black/50 mt-3 leading-relaxed line-clamp-3">{mp.bio}</p>}
                  </Link>
                )})}

              </div>
            )}
          </TabsContent>

          <TabsContent value="culture" className="py-8">
            <div className="max-w-4xl space-y-8">
              {(employerBrand?.culture_video_url || org.culture_video_url) && (
                <div>
                  <h3 className="text-lg font-semibold mb-3">Meet the Team</h3>
                  <VideoPlayer url={employerBrand?.culture_video_url || org.culture_video_url} />
                </div>
              )}
              {employerBrand ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {employerBrand.culture_summary && <div className="border border-black/10 rounded-2xl p-6"><h3 className="font-semibold mb-2">What It’s Like to Work Here</h3><p className="text-sm text-black/60 leading-relaxed">{employerBrand.culture_summary}</p></div>}
                  {employerBrand.employee_value_proposition && <div className="border border-black/10 rounded-2xl p-6"><h3 className="font-semibold mb-2">Why Join Us</h3><p className="text-sm text-black/60 leading-relaxed">{employerBrand.employee_value_proposition}</p></div>}
                  {employerBrand.team_story && <div className="border border-black/10 rounded-2xl p-6"><h3 className="font-semibold mb-2">Our Team</h3><p className="text-sm text-black/60 leading-relaxed">{employerBrand.team_story}</p></div>}
                  {employerBrand.values_in_practice && <div className="border border-black/10 rounded-2xl p-6"><h3 className="font-semibold mb-2">Values in Practice</h3><p className="text-sm text-black/60 leading-relaxed">{employerBrand.values_in_practice}</p></div>}
                  {employerBrand.professional_development && <div className="border border-black/10 rounded-2xl p-6"><h3 className="font-semibold mb-2">Professional Development</h3><p className="text-sm text-black/60 leading-relaxed">{employerBrand.professional_development}</p></div>}
                  {employerBrand.benefits_summary && <div className="border border-black/10 rounded-2xl p-6"><h3 className="font-semibold mb-2">Benefits</h3><p className="text-sm text-black/60 leading-relaxed">{employerBrand.benefits_summary}</p></div>}
                  {employerBrand.hiring_process && <div className="border border-black/10 rounded-2xl p-6"><h3 className="font-semibold mb-2">Hiring Process</h3><p className="text-sm text-black/60 leading-relaxed">{employerBrand.hiring_process}</p></div>}
                  {(employerBrand.workplace_model || employerBrand.workplace_details) && <div className="border border-black/10 rounded-2xl p-6"><h3 className="font-semibold mb-2">Workplace</h3><p className="text-sm text-black/60 leading-relaxed">{[employerBrand.workplace_model?.replace(/_/g, ' '), employerBrand.workplace_details].filter(Boolean).join(' — ')}</p></div>}
                </div>
              ) : (
                <p className="text-center py-12 text-black/30">This organization has not published its workplace culture profile yet.</p>
              )}
              {jobs.length > 0 && (
                <div className="bg-[#bffa30]/20 border border-[#bffa30]/50 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div><h3 className="font-semibold">We’re Hiring</h3><p className="text-sm text-black/60">Explore {jobs.length} open role{jobs.length !== 1 ? 's' : ''} at {org.org_name}.</p></div>
                  <Button variant="outline" onClick={() => document.querySelector('[value="jobs"]')?.click()} className="bg-white rounded-full">View Open Jobs</Button>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="posts" className="py-8">
            {posts.length === 0 ? (
              <p className="text-center py-12 text-black/30">No posts yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {posts.map((p) => <PostCard key={p.id} post={p} />)}
              </div>
            )}
          </TabsContent>

          <TabsContent value="mentions" className="py-8">
            {mentions.length === 0 ? (
              <p className="text-center py-12 text-black/30">No mentions yet.</p>
            ) : (
              <div className="space-y-4 max-w-2xl mx-auto">
                {mentions.map((p) => (
                  p._type === 'post' ? (
                    <PostCard key={p.id} post={p} />
                  ) : (
                    <MemberPostCard key={p.id} post={p} currentUser={user} />
                  )
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="events" className="py-8">
            {events.length === 0 ? (
              <p className="text-center py-12 text-black/30">No upcoming events.</p>
            ) : (
              <>
                <div className="flex justify-end mb-4">
                  <ViewModeToggle value={eventsView} onChange={setEventsView} />
                </div>
                {eventsView === "calendar" ? (
                  <div className="border border-black/10 rounded-2xl p-4">
                    <CalendarView events={events} />
                  </div>
                ) : (
                  <div className="space-y-3">
                    {events.map((e) => <EventCard key={e.id} event={e} />)}
                  </div>
                )}
              </>
            )}
          </TabsContent>

          <TabsContent value="jobs" className="py-8">
            {jobs.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-black/30">No open positions currently listed on GAIN Power.</p>
                {employerBrand?.open_to_general_interest && <p className="text-sm text-black/50 mt-2">This organization is open to hearing from prospective candidates.</p>}
                {employerBrand?.careers_page_url && <a href={employerBrand.careers_page_url} target="_blank" rel="noopener noreferrer"><Button variant="outline" className="rounded-full mt-4">Visit Careers Page</Button></a>}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-black/50">
                  <Badge variant="outline">Apply on GAIN</Badge><span>for jobs using GAIN’s native application workflow</span>
                  <Badge variant="outline">Employer Site</Badge><span>for synced jobs that send you to the organization’s application system</span>
                </div>
                {jobs.map((j) => (
                  <div key={j.id} className="space-y-2">
                    <Badge variant="outline" className="text-[10px]">{j.external_url ? "Employer Site" : "Apply on GAIN"}</Badge>
                    <JobCard job={j} />
                  </div>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="gigs" className="py-8">
            <div className="space-y-8">
              {providerServices.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-4">Services</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {providerServices.map((service) => (
                      <div key={service.id} className="border border-black/10 rounded-2xl p-6">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h4 className="font-semibold">{service.title}</h4>
                            <p className="text-xs text-black/40 mt-1">{service.service_category_slug?.replace(/-/g, ' ')}</p>
                          </div>
                          {service.featured && <Badge className="bg-[#12ccf7]/10 text-[#144fd9] border-0">Featured</Badge>}
                        </div>
                        {service.description && <p className="text-sm text-black/60 mt-4 leading-relaxed">{service.description}</p>}
                        <div className="flex flex-wrap gap-2 mt-4">
                          {service.starting_price != null && <Badge variant="outline">From ${service.starting_price}{service.price_unit ? ` ${service.price_unit}` : ''}</Badge>}
                          {service.request_quote_enabled && <Badge variant="outline">Request Quote</Badge>}
                          {service.buy_now_enabled && <Badge variant="outline">Buy Online</Badge>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="social">
            <SocialFeedTab org={org} />
          </TabsContent>

          <TabsContent value="pricing" className="py-8">
            <div className="max-w-3xl space-y-8">
              {org.open_to_selling_online && (
                <div className="bg-[#bffa30]/20 text-black p-4 rounded-xl border border-[#bffa30]/50 flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5 shrink-0" />
                  <div>
                    <h4 className="font-semibold">Open to selling services online</h4>
                    {org.join_marketplace && (
                      <p className="text-sm mt-1 text-black/70">This organization is also listed in our digital marketplace.</p>
                    )}
                  </div>
                </div>
              )}

              {org.pricing_narrative && (
                <div>
                  <h3 className="text-lg font-bold mb-4">Pricing &amp; Engagement Model</h3>
                  <MarkdownWithMentions text={org.pricing_narrative} className="prose prose-sm max-w-none text-black/70 leading-relaxed" />
                </div>
              )}
              
              {org.rate_sheet_url && (
                <div className="bg-black/[0.02] border border-black/10 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-[#144fd9]/10 text-[#144fd9] flex items-center justify-center">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-black">Official Rate Sheet</h4>
                      <p className="text-sm text-black/50">Download or view detailed pricing and service packages.</p>
                    </div>
                  </div>
                  <a href={org.rate_sheet_url} target="_blank" rel="noopener noreferrer">
                    <Button className="bg-[#144fd9] text-white hover:bg-[#144fd9]/90 rounded-full">
                      View Rate Sheet
                    </Button>
                  </a>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>
          );
        })()
        }
      </div>
      <RequestIntroDialog isOpen={isIntroOpen} onClose={() => setIsIntroOpen(false)} vendor={org} user={user} />
      {!embedded && <QuickAccessBar />}
    </div>
  );
}