import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Plus, ClipboardList, ArrowRight, Eye, MousePointerClick } from "lucide-react";
import { Link } from "react-router-dom";
import CrmNavSidebar from "@/components/crm/CrmNavSidebar";
import CrmMobileNav from "@/components/crm/CrmMobileNav";
import CrmViewsSidebar from "@/components/crm/CrmViewsSidebar";
import CRMDashboard from "@/components/crm/CRMDashboard";
import PipelineBoard from "@/components/crm/PipelineBoard";
import CRMListView from "@/components/crm/CRMListView";
import RecordDrawer from "@/components/crm/RecordDrawer";
import TrackingEventsTable from "@/components/crm/TrackingEventsTable";
import { tabLabel } from "@/lib/crmTabs";

export default function AdminCRM() {
  const queryClient = useQueryClient();
  // People and Organizations are the pinned views, so the CRM opens on People.
  const [activeTab, setActiveTab] = useState("people");
  const [sort, setSort] = useState("name");
  const [selected, setSelected] = useState(null);

  const { data: members = [], isLoading: loadingMembers } = useQuery({
    queryKey: ["admin-members"],
    queryFn: () => base44.entities.MemberProfile.list(),
  });
  const { data: orgs = [], isLoading: loadingOrgs } = useQuery({
    queryKey: ["admin-orgs-crm"],
    queryFn: () => base44.entities.Organization.list("-created_date", 1000),
  });
  const { data: applications = [] } = useQuery({
    queryKey: ["admin-applications-pending"],
    queryFn: () => base44.entities.AccessApplication.filter({ status: "pending" }),
  });
  // Job views and apply-button clicks, each attributed to the person who took the action.
  const { data: tracking = { apply_clicks: [], job_views: [] } } = useQuery({
    queryKey: ["crm-job-tracking"],
    queryFn: async () => {
      const data = (await base44.functions.invoke("crmConsoleData", {}))?.data || {};
      return { apply_clicks: data.apply_clicks || [], job_views: data.job_views || [] };
    },
  });
  const applyClicks = tracking.apply_clicks;
  const jobViews = tracking.job_views;

  const records = useMemo(() => {
    const people = members.map((m) => ({
      id: m.id,
      kind: "person",
      name: m.full_name || "Unknown",
      email: m.user_email,
      avatar: m.headshot,
      crm_status: m.crm_status || "active",
      engagement: m.engagement_score || 0,
      ltv: m.lifetime_value || 0,
      owner: m.crm_account_owner,
      plan: m.membership_plan,
      link: m.slug ? `/profile/${m.slug}` : null,
      raw: m,
    }));
    const orgsR = orgs.map((o) => ({
      id: o.id,
      kind: "org",
      name: o.org_name || "Unknown",
      email: o.contact_email,
      avatar: o.logo,
      crm_status: o.crm_status || "prospect",
      engagement: o.engagement_score || 0,
      ltv: o.lifetime_value || 0,
      owner: o.crm_account_owner,
      plan: o.membership_plan,
      link: o.slug ? `/org/${o.slug}` : null,
      raw: o,
    }));
    return [...people, ...orgsR];
  }, [members, orgs]);

  const counts = {
    dashboard: records.length,
    pipeline: records.length,
    people: members.length,
    orgs: orgs.length,
    applications: applications.length,
    apply_clicks: applyClicks.length,
    job_views: jobViews.length,
  };

  const updateMember = useMutation({
    mutationFn: ({ id, data }) => base44.entities.MemberProfile.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(["admin-members"]);
      toast.success("Member updated");
      setSelected(null);
    },
    onError: (e) => toast.error("Update failed: " + e.message),
  });

  const updateOrg = useMutation({
    mutationFn: ({ id, data }) => base44.entities.Organization.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries(["admin-orgs-crm"]);
      toast.success("Organization updated");
      setSelected(null);
    },
    onError: (e) => toast.error("Update failed: " + e.message),
  });

  const handleSave = (record, form) => {
    const payload = {
      crm_status: form.crm_status,
      crm_account_owner: form.crm_account_owner,
      engagement_score: form.engagement_score,
      lifetime_value: form.lifetime_value,
    };
    if (record.kind === "person") {
      updateMember.mutate({ id: record.id, data: { ...payload, admin_notes: form.admin_notes } });
    } else {
      updateOrg.mutate({ id: record.id, data: payload });
    }
  };

  const saving = updateMember.isPending || updateOrg.isPending;
  const isLoading = loadingMembers || loadingOrgs;
  const isListView = activeTab === "people" || activeTab === "orgs";

  if (isLoading)
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-black/20 border-t-black rounded-full animate-spin" />
      </div>
    );

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-slate-50">
      <CrmNavSidebar activeTab={activeTab} setActiveTab={setActiveTab} counts={counts} />

      <div className="flex-1 flex flex-col min-w-0">
        <CrmMobileNav activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* Top bar */}
        <div className="bg-white border-b border-black/10 px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h1 className="font-bold text-lg">
              {activeTab === "pipeline" ? "Pipeline Board" : tabLabel(activeTab)}
            </h1>
            <span className="text-xs text-black/40">{records.length} total records</span>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/AdminOrgEnricher" className="text-xs font-semibold text-[#144fd9] hover:underline flex items-center gap-1">
              <Plus className="w-3 h-3" /> New Org
            </Link>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 flex overflow-hidden">
          {isListView && (
            <CrmViewsSidebar
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              sort={sort}
              setSort={setSort}
              counts={counts}
            />
          )}

          <div className="flex-1 overflow-auto p-6">
            {activeTab === "pipeline" && (
              <PipelineBoard records={records} onSelect={setSelected} />
            )}
            {activeTab === "dashboard" && (
              <CRMDashboard members={members} orgs={orgs} applications={applications} records={records} />
            )}
            {activeTab === "people" && (
              <CRMListView records={records} kind="person" onSelect={setSelected} sort={sort} onSortChange={setSort} />
            )}
            {activeTab === "orgs" && (
              <CRMListView records={records} kind="org" onSelect={setSelected} sort={sort} onSortChange={setSort} />
            )}
            {activeTab === "job_views" && (
              <div className="h-full">
                <TrackingEventsTable
                  rows={jobViews}
                  title="Who viewed a job"
                  subtitle="Logged when a member opens a published job posting."
                  emptyTitle="No job views recorded yet"
                  emptyText="Every view of a published job is logged here with the member's name."
                  timeLabel="Viewed"
                  icon={Eye}
                />
              </div>
            )}
            {activeTab === "apply_clicks" && (
              <div className="h-full">
                <TrackingEventsTable
                  rows={applyClicks}
                  title="Who clicked Apply"
                  subtitle="Logged the moment someone clicks apply on a job — before the application is completed."
                  emptyTitle="No apply clicks recorded yet"
                  emptyText="Every click on a job's apply button is logged here with the member's name."
                  timeLabel="Clicked"
                  icon={MousePointerClick}
                />
              </div>
            )}
            {activeTab === "applications" && (
              <div className="bg-white border border-black/8 rounded-xl p-8 text-center">
                <ClipboardList className="w-10 h-10 mx-auto text-black/30 mb-3" />
                <h3 className="font-bold mb-1">{applications.length} Pending Applications</h3>
                <p className="text-sm text-black/50 mb-4">Review and approve access requests.</p>
                <Link to="/AdminApplications" className="inline-flex items-center gap-1 text-sm font-semibold text-[#144fd9] hover:underline">
                  Open Applications queue <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      <RecordDrawer record={selected} onClose={() => setSelected(null)} onSave={handleSave} saving={saving} />
    </div>
  );
}