import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  Scatter, ScatterChart, ZAxis, Cell, Legend
} from "recharts";
import { Eye, Users, TrendingUp, Activity, Gauge, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { orgCompletenessScore } from "@/utils/orgCompletion";

const MEMBERSHIP_ORDER = {
  leadership_circle: 6, infrastructure_partner: 5, leadership_partner: 4,
  talent_partner: 3, organization_member: 2, large: 2, medium: 2, small: 1, none: 0,
};

const NOW = Date.now();
const DAY = 24 * 60 * 60 * 1000;
const within = (iso, ms) => iso && (NOW - new Date(iso).getTime()) <= ms;

function pearson(xs, ys) {
  const n = xs.length;
  if (n < 2) return 0;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0, dx = 0, dy = 0;
  for (let i = 0; i < n; i++) {
    const a = xs[i] - mx, b = ys[i] - my;
    num += a * b; dx += a * a; dy += b * b;
  }
  const den = Math.sqrt(dx * dy);
  return den === 0 ? 0 : num / den;
}

export default function AdminDirectoryAnalytics() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return base44.auth.redirectToLogin();
      const me = await base44.auth.me();
      if (me.role === "admin") setUser(me);
    })();
  }, []);

  const { data: events = [], isLoading: eventsLoading } = useQuery({
    queryKey: ["dir-analytics-events"],
    queryFn: () => base44.entities.OrgAnalyticsEvent.list("-created_date", 2000),
    enabled: !!user,
  });

  const { data: orgs = [], isLoading: orgsLoading } = useQuery({
    queryKey: ["dir-analytics-orgs"],
    queryFn: () => base44.entities.Organization.list("-created_date", 500),
    enabled: !!user,
  });

  const orgMap = useMemo(() => new Map(orgs.map((o) => [o.id, o])), [orgs]);

  // Only org-profile "view" events count as directory browsing.
  const profileViews = useMemo(
    () => events.filter((e) => e.event_type === "view"),
    [events]
  );

  const browsers = useMemo(() => {
    const today = new Set();
    const week = new Set();
    const month = new Set();
    const activeNow = new Set(); // last 5 min
    profileViews.forEach((e) => {
      const email = e.user_email;
      if (!email) return;
      if (within(e.created_date, DAY)) today.add(email);
      if (within(e.created_date, 7 * DAY)) week.add(email);
      if (within(e.created_date, 30 * DAY)) month.add(email);
      if (within(e.created_date, 5 * 60 * 1000)) activeNow.add(email);
    });
    return {
      today: today.size,
      week: week.size,
      month: month.size,
      activeNow: activeNow.size,
      activeNowList: [...activeNow],
    };
  }, [profileViews]);

  const views30d = profileViews.filter((e) => within(e.created_date, 30 * DAY)).length;

  // Top org profiles by views (last 30d), joined with completeness + lifetime views.
  const topOrgs = useMemo(() => {
    const counts = {};
    profileViews.forEach((e) => {
      if (!within(e.created_date, 30 * DAY) || !e.org_id) return;
      counts[e.org_id] = (counts[e.org_id] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([orgId, views30]) => {
        const org = orgMap.get(orgId);
        if (!org) return null;
        return {
          id: orgId,
          name: org.org_name,
          logo: org.logo,
          slug: org.slug,
          views30,
          lifetimeViews: org.view_count || 0,
          completeness: orgCompletenessScore(org),
          membershipTier: MEMBERSHIP_ORDER[org.membership_plan] || 0,
          membershipPlan: org.membership_plan,
        };
      })
      .filter(Boolean)
      .sort((a, b) => b.views30 - a.views30)
      .slice(0, 25);
  }, [profileViews, orgMap]);

  // Completeness vs Views correlation (all orgs with any activity).
  const correlation = useMemo(() => {
    const points = orgs
      .filter((o) => o.status === "approved")
      .map((o) => ({
        completeness: orgCompletenessScore(o),
        views: o.view_count || 0,
        name: o.org_name,
      }));
    const r = pearson(points.map((p) => p.completeness), points.map((p) => p.views));
    const high = points.filter((p) => p.completeness >= 50);
    const low = points.filter((p) => p.completeness < 50);
    const avg = (arr) => (arr.length ? arr.reduce((s, p) => s + p.views, 0) / arr.length : 0);
    return {
      r,
      points,
      highAvgViews: avg(high),
      lowAvgViews: avg(low),
      highCount: high.length,
      lowCount: low.length,
    };
  }, [orgs]);

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin" />
      </div>
    );
  }

  const loading = eventsLoading || orgsLoading;
  const correlationLabel =
    correlation.r >= 0.5 ? "strong positive" :
    correlation.r >= 0.2 ? "weak positive" :
    correlation.r <= -0.2 ? "weak negative" : "no meaningful";

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <Link to="/AdminDashboard" className="inline-flex items-center gap-1.5 text-sm text-black/50 hover:text-black mb-4">
        <ArrowLeft className="w-4 h-4" /> Back to Admin Dashboard
      </Link>
      <div className="flex items-center gap-3 mb-2">
        <TrendingUp className="w-6 h-6 text-[#144fd9]" />
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Directory Analytics</h1>
      </div>
      <p className="text-sm text-black/50 mb-8">
        Who's browsing the directory, which org profiles get the most views, and whether profile
        completeness is driving discovery.
      </p>

      {loading ? (
        <div className="flex items-center justify-center min-h-[40vh]">
          <div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin" />
        </div>
      ) : (
        <>
          {/* Browsers */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <StatCard
              icon={Activity}
              label="Browsing Now"
              value={browsers.activeNow}
              sub="active in last 5 min"
              accent="#bffa30"
            />
            <StatCard
              icon={Users}
              label="Browsers Today"
              value={browsers.today}
              sub={`${browsers.week} in last 7 days`}
              accent="#12ccf7"
            />
            <StatCard
              icon={Eye}
              label="Profile Views (30d)"
              value={views30d}
              sub={`${browsers.month} unique members`}
              accent="#144fd9"
            />
            <StatCard
              icon={Gauge}
              label="Completeness vs Views"
              value={`${Math.round(correlation.r * 100)}%`}
              sub={`${correlationLabel} correlation`}
              accent="#eb00b0"
            />
          </div>

          {/* Active browsers list */}
          {browsers.activeNowList.length > 0 && (
            <div className="border border-black/8 rounded-xl p-5 mb-8 bg-white">
              <h3 className="text-sm font-bold uppercase tracking-wider text-black/40 mb-3 flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#bffa30]" /> Members browsing right now
              </h3>
              <div className="flex flex-wrap gap-2">
                {browsers.activeNowList.map((email) => (
                  <span key={email} className="text-xs bg-[#bffa30]/20 text-black/70 px-2.5 py-1 rounded-full">
                    {email}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Top org profiles */}
          <div className="border border-black/8 rounded-xl p-6 mb-8 bg-white">
            <h3 className="text-lg font-bold mb-1">Most-Viewed Org Profiles (30 days)</h3>
            <p className="text-xs text-black/40 mb-5">
              Profile views from members, ranked against completeness score to check whether more
              complete profiles attract more discovery.
            </p>
            {topOrgs.length === 0 ? (
              <p className="text-center py-10 text-black/30">No profile views recorded in the last 30 days yet.</p>
            ) : (
              <div className="space-y-2">
                {topOrgs.map((org, i) => (
                  <div key={org.id} className="flex items-center gap-3 py-2 border-b border-black/5 last:border-0">
                    <span className="w-6 text-sm font-bold text-black/30 text-right">{i + 1}</span>
                    <div className="w-9 h-9 rounded-lg bg-black/5 shrink-0 flex items-center justify-center overflow-hidden">
                      {org.logo ? (
                        <img src={org.logo} className="w-full h-full object-cover" alt="" />
                      ) : (
                        <span className="font-bold text-black/20 text-sm">{org.name?.[0]}</span>
                      )}
                    </div>
                    <Link to={`/org/${org.slug || org.id}`} className="flex-1 min-w-0 font-medium text-sm hover:text-[#144fd9] truncate">
                      {org.name}
                    </Link>
                    <div className="hidden sm:block w-32">
                      <div className="h-2 rounded-full bg-black/5 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${org.completeness}%`,
                            background:
                              org.completeness >= 70 ? "#00bf63" : org.completeness >= 40 ? "#bffa30" : "#eb00b0",
                          }}
                        />
                      </div>
                      <span className="text-[10px] text-black/40">{org.completeness}% complete</span>
                    </div>
                    <div className="text-right w-20">
                      <p className="font-bold text-sm">{org.views30}</p>
                      <p className="text-[10px] text-black/40">views · 30d</p>
                    </div>
                    <div className="text-right w-20 hidden md:block">
                      <p className="font-semibold text-sm text-black/60">{org.lifetimeViews}</p>
                      <p className="text-[10px] text-black/40">lifetime</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Completeness vs Views scatter */}
          <div className="border border-black/8 rounded-xl p-6 bg-white">
            <h3 className="text-lg font-bold mb-1">Does profile completeness drive views?</h3>
            <p className="text-xs text-black/40 mb-4">
              Each dot is an approved org. X = completeness score (%), Y = lifetime profile views.
              Correlation (r) = {correlation.r.toFixed(2)} ({correlationLabel}).
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="md:col-span-1 space-y-3">
                <div className="rounded-lg bg-[#00bf63]/10 p-4">
                  <p className="text-2xl font-black text-[#00bf63]">{Math.round(correlation.highAvgViews)}</p>
                  <p className="text-xs text-black/50">Avg views · high completeness (≥50%) · {correlation.highCount} orgs</p>
                </div>
                <div className="rounded-lg bg-[#eb00b0]/10 p-4">
                  <p className="text-2xl font-black text-[#eb00b0]">{Math.round(correlation.lowAvgViews)}</p>
                  <p className="text-xs text-black/50">Avg views · low completeness (&lt;50%) · {correlation.lowCount} orgs</p>
                </div>
                <div className="rounded-lg bg-black/5 p-4">
                  <p className="text-2xl font-black">
                    {correlation.highCount > 0
                      ? Math.round(correlation.highAvgViews / (correlation.lowAvgViews || 1)) + "×"
                      : "—"}
                  </p>
                  <p className="text-xs text-black/50">View lift for complete vs sparse profiles</p>
                </div>
              </div>
              <div className="md:col-span-2 h-72">
                {correlation.points.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <ScatterChart margin={{ top: 10, right: 20, bottom: 10, left: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis
                        type="number"
                        dataKey="completeness"
                        name="Completeness"
                        domain={[0, 100]}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fill: "#6b7280" }}
                        unit="%"
                      />
                      <YAxis
                        type="number"
                        dataKey="views"
                        name="Views"
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 11, fill: "#6b7280" }}
                        allowDecimals={false}
                      />
                      <ZAxis range={[40, 40]} />
                      <Tooltip
                        cursor={{ strokeDasharray: "3 3" }}
                        contentStyle={{ borderRadius: "8px", border: "none", boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)" }}
                        formatter={(value, name) => (name === "Completeness" ? [`${value}%`, name] : [value, name])}
                      />
                      <Scatter data={correlation.points} fill="#144fd9">
                        {correlation.points.map((p, i) => (
                          <Cell key={i} fill={p.completeness >= 50 ? "#00bf63" : "#eb00b0"} />
                        ))}
                      </Scatter>
                    </ScatterChart>
                  </ResponsiveContainer>
                ) : (
                  <p className="text-center py-10 text-black/30">No approved orgs to plot.</p>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, sub, accent }) {
  return (
    <div className="border-2 border-black rounded-xl p-5" style={{ background: `${accent}10` }}>
      <div className="flex items-center gap-2 mb-1">
        <Icon className="w-5 h-5" style={{ color: accent }} />
        <p className="text-xs font-bold uppercase tracking-wider text-black/40">{label}</p>
      </div>
      <p className="text-3xl font-black text-black">{value}</p>
      <p className="text-xs text-black/40 mt-1">{sub}</p>
    </div>
  );
}