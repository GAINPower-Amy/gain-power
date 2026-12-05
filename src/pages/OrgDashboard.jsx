import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { Plus, Building2, FileText, Calendar, Briefcase, Users, Edit, Eye, ChevronRight, Star, Ticket, BarChart2, HeartHandshake, ShieldCheck, CheckCircle2, MessageSquareQuote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import MembershipCredits from "../components/org/MembershipCredits";
import OrgCareersFeedCard from "@/components/org/OrgCareersFeedCard";
import PhotoUploadPrompt from "../components/org/PhotoUploadPrompt";
import OrgNextStepsWidget from "../components/dashboard/OrgNextStepsWidget";
import { toast } from "sonner";

const STATUS_COLORS = {
  draft: "bg-black/5 text-black/50",
  pending_approval: "bg-yellow-50 text-yellow-700",
  approved: "bg-green-50 text-green-700",
  denied: "bg-red-50 text-red-700",
  suspended: "bg-red-50 text-red-700",
};

export default function OrgDashboard() {
  const [user, setUser] = useState(null);
  const [authError, setAuthError] = useState(false);
  const [confirmingOrgId, setConfirmingOrgId] = useState(null);

  useEffect(() => {
    (async () => {
      try {
        const auth = await base44.auth.isAuthenticated();
        if (!auth) return base44.auth.redirectToLogin();
        setUser(await base44.auth.me());
      } catch {
        setAuthError(true);
      }
    })();
  }, []);

  const { data: managed = [], isPending: organizationsLoading, isError: organizationsError, refetch: refetchManaged } = useQuery({
    queryKey: ["my-managed-organizations", user?.id],
    queryFn: async () => {
      const response = await base44.functions.invoke("getMyOrganizations", {});
      return (response?.data || response)?.organizations || [];
    },
    enabled: !!user,
  });

  const memberships = managed.map((item) => item.membership);
  const allOrgs = managed.map((item) => item.organization);

  const { data: allMembers = [] } = useQuery({
    queryKey: ["all-members-for-org-dash"],
    queryFn: () => base44.entities.MemberProfile.filter({ status: 'approved' }, "-created_date", 200),
    enabled: memberships.length > 0,
  });

  const myOrgs = allOrgs;

  const confirmMarketplaceListing = async (org) => {
    setConfirmingOrgId(org.id);
    try {
      const response = await base44.functions.invoke("markMarketplaceListingFresh", { org_id: org.id, action: "confirmed" });
      await refetchManaged();
      toast.success(response?.data?.restored ? "Marketplace listing confirmed and restored." : "Marketplace listing confirmed as accurate.");
    } catch (error) {
      toast.error(error?.response?.data?.error || error?.message || "Unable to confirm the marketplace listing.");
    } finally {
      setConfirmingOrgId(null);
    }
  };

  if (authError) return <div role="alert" className="max-w-xl mx-auto p-8 text-center space-y-4"><p>We couldn't load your account. Please try again.</p><Button onClick={() => window.location.reload()}>Try Again</Button></div>;

  if (!user || organizationsLoading) return <div className="flex items-center justify-center min-h-[50vh]"><div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin" /></div>;

  if (organizationsError) return <div role="alert" className="max-w-xl mx-auto p-8 text-center space-y-4"><h1 className="text-2xl font-bold">My Organizations</h1><p>We couldn't load your organizations. Please try again before creating a new one.</p><Button onClick={() => refetchManaged()}>Try Again</Button></div>;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">My Organizations</h1>
          <p className="text-black/50 text-sm mt-1">Manage each organization’s profile, team, jobs, and events from one place.</p>
        </div>
        <Link to={createPageUrl("OrgEdit")}>
          <Button className="bg-black text-white hover:bg-black/80 rounded-full">
            <Plus className="w-4 h-4 mr-2" /> New Organization
          </Button>
        </Link>
      </div>

      <div className="mb-6 rounded-xl border border-black/10 bg-black/[0.02] p-4 text-sm">
        <p className="font-medium">Already listed in the directory?</p>
        <p className="mt-1 text-black/60">Find the existing organization and request management access from its page before creating another listing.</p>
        <Link to="/democracydirectory" className="inline-block mt-2 font-semibold text-[#144fd9] hover:underline">Find Your Organization</Link>
      </div>

      <OrgNextStepsWidget myOrgs={myOrgs} allOrgs={allOrgs} allMembers={allMembers} />

      {myOrgs.length === 0 ? (
        <div className="text-center py-20 border border-black/8 rounded-2xl">
          <Building2 className="w-12 h-12 text-black/10 mx-auto" />
          <p className="mt-4 text-black/40">You don’t manage any organizations yet.</p>
          <Link to={createPageUrl("OrgEdit")}>
            <Button className="mt-4 bg-black text-white hover:bg-black/80 rounded-full">
              <Plus className="w-4 h-4 mr-2" /> Create Your First Organization
            </Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {myOrgs.map((org) => {
            const membership = memberships.find((m) => m.org_id === org.id);
            return (
              <div key={org.id} className="border border-black/8 rounded-xl p-5 hover:border-black/20 transition-all">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-4 pb-4 border-b border-black/5">
                  <div className="flex gap-6 text-sm">
                    <div className="flex items-center gap-1.5 text-black/60">
                      <Eye className="w-4 h-4" /> 
                      <span className="font-semibold text-black">{org.view_count || 0}</span> Views
                    </div>
                    <div className="flex items-center gap-1.5 text-black/60">
                      <ChevronRight className="w-4 h-4" /> 
                      <span className="font-semibold text-black">{org.click_count || 0}</span> Interactions
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-4">
                  <div className="w-14 h-14 rounded-xl bg-black/5 shrink-0 overflow-hidden flex items-center justify-center">
                    {org.logo ? <img src={org.logo} className="w-full h-full object-cover" /> : <span className="text-xl font-bold text-black/15">{org.org_name?.[0]}</span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{org.org_name}</h3>
                      <Badge className={`text-[10px] ${STATUS_COLORS[org.status]}`}>{org.status?.replace("_", " ")}</Badge>
                      {membership && <Badge variant="outline" className="text-[10px] border-black/10">{membership.org_role === "primary_admin" || membership.org_role === "owner" ? "Primary Admin" : membership.org_role}</Badge>}
                    </div>
                    {org.tagline && <p className="text-xs text-black/40 mt-0.5 line-clamp-1">{org.tagline}</p>}
                    {(org.marketplace_last_confirmed_at || org.marketplace_last_updated_at) && <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-black/45">
                      {org.marketplace_last_confirmed_at && <span>Last confirmed {new Date(org.marketplace_last_confirmed_at).toLocaleDateString()}</span>}
                      {org.marketplace_last_updated_at && <span>Last updated {new Date(org.marketplace_last_updated_at).toLocaleDateString()}</span>}
                    </div>}
                    {org.marketplace_archived_for_staleness_at && <p className="mt-1.5 text-[11px] font-semibold text-amber-700">Marketplace listing archived for staleness. Confirm it to restore the listing.</p>}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Link to={createPageUrl("OrgProfile") + `?id=${org.id}`}>
                      <Button variant="outline" size="sm" className="rounded-full"><Eye className="w-4 h-4 mr-2" /> View Profile</Button>
                    </Link>
                    <Link to={createPageUrl("OrgEdit") + `?id=${org.id}`}>
                      <Button variant="outline" size="sm" className="rounded-full"><Edit className="w-4 h-4 mr-2" /> Edit Profile</Button>
                    </Link>
                  </div>
                </div>
                <div className="flex gap-2 mt-4 flex-wrap">
                  {(org.claim_status === "approved" || org.marketplace_archived_for_staleness_at) && <>
                    <Link to={`/marketplace/manage?org_id=${org.id}`}><Button variant="outline" size="sm" className="rounded-full text-xs border-[#144fd9]/20 text-[#144fd9]">Manage Marketplace Listing</Button></Link>
                    <Button onClick={() => confirmMarketplaceListing(org)} disabled={confirmingOrgId === org.id} variant="outline" size="sm" className="rounded-full text-xs border-green-200 bg-green-50 text-green-800 hover:bg-green-100">
                      <CheckCircle2 className="w-3.5 h-3.5 mr-1" /> {confirmingOrgId === org.id ? "Confirming…" : "Everything is still accurate"}
                    </Button>
                  </>}
                  {[
                    { label: "Recommendations", page: "OrgRecommendations", icon: MessageSquareQuote },
                    { label: "Analytics", page: "OrgAnalytics", icon: BarChart2 },
                    { label: "Invoices", page: "OrgInvoices", icon: FileText },
                    { label: "Team", page: "OrgTeamEdit", icon: Users },
                    { label: "Verify Team", page: "OrgRelationshipReview", icon: ShieldCheck },
                    { label: "Employer Branding", page: "EmployerBrandEdit", icon: HeartHandshake },
                    { label: "Posts", page: "OrgPostEdit", icon: FileText },
                    { label: "Events", page: "OrgEventEdit", icon: Calendar },
                    { label: "Check-In", page: "OrgEventTickets", icon: Ticket },
                    { label: "Jobs", page: "OrgJobDashboard", icon: Briefcase },
                  ].map((item) => (
                    <Link key={item.label} to={createPageUrl(item.page) + `?org_id=${org.id}`}>
                      <Button variant="outline" size="sm" className="rounded-full text-xs border-black/10">
                        <item.icon className="w-3 h-3 mr-1" /> Manage {item.label}
                      </Button>
                    </Link>
                  ))}
                  <Link to={createPageUrl("OrgPremiumEdit") + `?org_id=${org.id}`}>
                    <Button variant="outline" size="sm" className="rounded-full text-xs border-black/10 gap-1">
                      <Star className="w-3 h-3 text-yellow-500" /> Premium Content
                    </Button>
                  </Link>
                  <Link to={createPageUrl("OrgMembershipUpgrade") + `?org_id=${org.id}`}>
                    <Button variant="outline" size="sm" className="rounded-full text-xs border-black/10">
                      Upgrade Plan
                    </Button>
                  </Link>
                </div>
                <PhotoUploadPrompt org={org} />
                <MembershipCredits org={org} />
                <OrgCareersFeedCard org={org} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}