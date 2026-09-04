import React from "react";
import { Link } from "react-router-dom";
import {
  Users, Building2, DollarSign, Activity, ArrowRight, TrendingUp,
  ClipboardList, UserCheck, Flame,
} from "lucide-react";

const STAGES = ["prospect", "active", "at_risk", "churned"];

export default function CRMDashboard({ members, orgs, applications, records }) {
  const totalLtv = records.reduce((s, r) => s + (r.ltv || 0), 0);
  const avgEngagement = records.length
    ? Math.round(records.reduce((s, r) => s + (r.engagement || 0), 0) / records.length)
    : 0;

  // Health-at-a-glance metrics
  const openLeads = records.filter((r) => (r.crm_status || "") === "prospect").length;
  const pendingApprovals = applications.length;
  const activeOrgs = orgs.filter(
    (o) => (o.crm_status || "active") === "active" || o.organization_status === "active"
  ).length;
  const activeMembers = members.filter(
    (m) => (m.crm_status || "active") === "active"
  ).length;

  const stageDist = STAGES.map((s) => ({
    stage: s,
    count: records.filter((r) => (r.crm_status || "active") === s).length,
  }));
  const maxStage = Math.max(1, ...stageDist.map((d) => d.count));

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Health at a glance */}
      <div>
        <h3 className="font-bold text-sm mb-3 flex items-center gap-2">
          <Flame className="w-4 h-4 text-[#144fd9]" /> Health at a Glance
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <HealthMetric
            icon={TrendingUp}
            label="Open Leads"
            value={openLeads}
            color="bg-blue-50 text-blue-600"
            to="/AdminCRM"
          />
          <HealthMetric
            icon={ClipboardList}
            label="Pending Approvals"
            value={pendingApprovals}
            color="bg-amber-50 text-amber-600"
            to="/AdminApplications"
          />
          <HealthMetric
            icon={Building2}
            label="Active Org Profiles"
            value={activeOrgs}
            color="bg-purple-50 text-purple-600"
            to="/AdminOrgs"
          />
          <HealthMetric
            icon={UserCheck}
            label="Active Members"
            value={activeMembers}
            color="bg-green-50 text-green-600"
            to="/AdminMembers"
          />
        </div>
      </div>

      {/* Secondary metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Metric icon={Users} label="Total People" value={members.length} color="text-blue-600" />
        <Metric icon={Building2} label="Total Orgs" value={orgs.length} color="text-purple-600" />
        <Metric icon={DollarSign} label="Total LTV" value={`$${totalLtv.toLocaleString()}`} color="text-green-600" />
        <Metric icon={Activity} label="Avg Engagement" value={`${avgEngagement}/100`} color="text-orange-600" />
      </div>

      {/* Pipeline distribution */}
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

      {/* Quick links */}
      <div className="grid md:grid-cols-2 gap-4">
        <QuickLink to="/AdminMembers" title="Member CRM" desc="Full member table, badges, bans" />
        <QuickLink to="/AdminOrgs" title="Org CRM" desc="Full organization table, exports" />
        <QuickLink to="/AdminApplications" title="Applications" desc={`${applications.length} pending review`} />
        <QuickLink to="/AdminWaitlist" title="Waitlist Signups" desc="One-click approval" />
      </div>
    </div>
  );
}

function HealthMetric({ icon: Icon, label, value, color, to }) {
  return (
    <Link
      to={to}
      className="bg-white border border-black/8 rounded-xl p-5 hover:border-[#144fd9]/40 hover:shadow-sm transition-all group"
    >
      <div className={`flex items-center justify-center w-9 h-9 rounded-lg mb-3 ${color}`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="text-2xl font-black">{value}</div>
      <div className="text-[10px] font-bold uppercase tracking-wider text-black/40 mt-0.5">{label}</div>
    </Link>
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