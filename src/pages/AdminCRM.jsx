import React, { useState, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Users, Building2, DollarSign, Activity, ArrowRight, Plus, ClipboardList } from "lucide-react";
import { Link } from "react-router-dom";
import CRMSidebar from "@/components/crm/CRMSidebar";
import PipelineBoard from "@/components/crm/PipelineBoard";
import CRMListView from "@/components/crm/CRMListView";
import RecordDrawer from "@/components/crm/RecordDrawer";

const STAGES = ["prospect", "active", "at_risk", "churned"];

export default function AdminCRM() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("pipeline");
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

  // Dashboard metrics
  const totalLtv = records.reduce((s, r) => s + (r.ltv || 0), 0);
  const avgEngagement = records.length
    ? Math.round(records.reduce((s, r) => s + (r.engagement || 0), 0) / records.length)
    : 0;
  const stageDist = STAGES.map((s) => ({
    stage: s,
    count: records.filter((r) => (r.crm_status || "active") === s).length,
  }));
  const maxStage = Math.max(1, ...stageDist.map((d) => d.count));

  if (isLoading)
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-4 border-black/20 border-t-black rounded-full animate-spin" />
      </div>
    );

  return (
    <div className="flex h-[calc(100vh-4rem)] bg-slate-50">
      <CRMSidebar activeTab={activeTab} setActiveTab={setActiveTab} counts={counts} />

      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <div className="bg-white border-b border-black/10 px-6 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h1 className="font-bold text-lg capitalize">
              {activeTab === "pipeline" ? "Pipeline Board" : activeTab}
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
        <div className="flex-1 overflow-hidden p-6">
          {activeTab === "pipeline" && (
            <PipelineBoard records={records} onSelect={setSelected} />
          )}
          {activeTab === "dashboard" && (
            <div className="space-y-6 max-w-5xl">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Metric icon={Users} label="People" value={members.length} color="text-blue-600" />
                <Metric icon={Building2} label="Organizations" value={orgs.length} color="text-purple-600" />
                <Metric icon={DollarSign} label="Total LTV" value={`$${totalLtv.toLocaleString()}`} color="text-green-600" />
                <Metric icon={Activity} label="Avg Engagement" value={`${avgEngagement}/100`} color="text-orange-600" />
              </div>

              <div className="bg-white border border-black/8 rounded-xl p-6">
                <h3 className="font-bold text-sm mb-4">Pipeline Distribution</h3>
                <div className="space-y-3">
                  {stageDist.map((d) => (
                    <div key={d.stage} className="flex items-center gap-3">
                      <span className="text-xs font-semibold capitalize w-20">{d.stage.replace("_", " ")}</span>
                      <div className="flex-1 h-6 bg-black/5 rounded-md overflow-hidden">
                        <div
                          className="h-full bg-[#144fd9] rounded-md flex items-center justify-end px-2"
                          style={{ width: `${(d.count / maxStage) * 100}%` }}
                        >
                          <span className="text-[10px] font-bold text-white">{d.count}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <QuickLink to="/AdminMembers" title="Member CRM" desc="Full member table, badges, bans" />
                <QuickLink to="/AdminOrgs" title="Org CRM" desc="Full organization table, exports" />
                <QuickLink to="/AdminApplications" title="Applications" desc={`${applications.length} pending review`} />
                <QuickLink to="/AdminWaitlist" title="Waitlist Signups" desc="One-click approval" />
              </div>
            </div>
          )}
          {activeTab === "people" && (
            <CRMListView records={records} kind="person" onSelect={setSelected} />
          )}
          {activeTab === "orgs" && (
            <CRMListView records={records} kind="org" onSelect={setSelected} />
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

      <RecordDrawer record={selected} onClose={() => setSelected(null)} onSave={handleSave} saving={saving} />
    </div>
  );
}

function Metric({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white border border-black/8 rounded-xl p-5">
      <div className={`flex items-center gap-2 mb-2 ${color}`}>
        <Icon className="w-4 h-4" />
        <span className="text-[10px] font-bold uppercase tracking-wider text-black/40">{label}</span>
      </div>
      <div className="text-2xl font-black">{value}</div>
    </div>
  );
}

function QuickLink({ to, title, desc }) {
  return (
    <Link
      to={to}
      className="bg-white border border-black/8 rounded-xl p-5 hover:border-[#144fd9]/40 hover:shadow-sm transition-all group"
    >
      <div className="flex items-center justify-between">
        <div>
          <h4 className="font-bold text-sm">{title}</h4>
          <p className="text-xs text-black/50 mt-0.5">{desc}</p>
        </div>
        <ArrowRight className="w-4 h-4 text-black/30 group-hover:text-[#144fd9] transition-colors" />
      </div>
    </Link>
  );
}