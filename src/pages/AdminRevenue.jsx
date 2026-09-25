import React, { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { DollarSign, Briefcase, Crown, TrendingUp, Loader2, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from "recharts";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

function monthKey(dateStr) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return null;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function lastSixMonthKeys() {
  const keys = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    keys.push({
      key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`,
      label: `${MONTHS[d.getMonth()]} ${String(d.getFullYear()).slice(2)}`
    });
  }
  return keys;
}

export default function AdminRevenue() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return base44.auth.redirectToLogin();
      const me = await base44.auth.me();
      if (me.role !== "admin") return;
      setUser(me);
    })();
  }, []);

  // Completed job orders carry real revenue
  const { data: jobOrders = [], isLoading: jobsLoading } = useQuery({
    queryKey: ["revenue-job-orders"],
    queryFn: () => base44.entities.JobOrder.filter({ status: "completed" }, "-created_date", 500),
    enabled: !!user,
  });

  // Membership records that represent collected payments (exclude pending)
  const { data: memberships = [], isLoading: memLoading } = useQuery({
    queryKey: ["revenue-memberships"],
    queryFn: () => base44.entities.MembershipRecord.list("-created_date", 500),
    enabled: !!user,
  });

  const stats = useMemo(() => {
    const paidMems = memberships.filter(m => m.status !== "pending" && (m.amount_paid || 0) > 0);

    const jobRevenue = jobOrders.reduce((sum, o) => sum + (o.amount_cents || 0), 0) / 100;
    const memRevenue = paidMems.reduce((sum, m) => sum + (m.amount_paid || 0), 0);
    const total = jobRevenue + memRevenue;

    const now = new Date();
    const thisMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

    const jobThisMonth = jobOrders
      .filter(o => monthKey(o.created_date) === thisMonthKey)
      .reduce((sum, o) => sum + (o.amount_cents || 0), 0) / 100;
    const memThisMonth = paidMems
      .filter(m => monthKey(m.created_date) === thisMonthKey)
      .reduce((sum, m) => sum + (m.amount_paid || 0), 0);

    // Build last 6 months series
    const monthKeys = lastSixMonthKeys();
    const byMonth = monthKeys.map(mk => {
      const jobs = jobOrders
        .filter(o => monthKey(o.created_date) === mk.key)
        .reduce((s, o) => s + (o.amount_cents || 0), 0) / 100;
      const mems = paidMems
        .filter(m => monthKey(m.created_date) === mk.key)
        .reduce((s, m) => s + (m.amount_paid || 0), 0);
      return { month: mk.label, Jobs: Math.round(jobs), Memberships: Math.round(mems) };
    });

    // Recent transactions (merge + sort)
    const recent = [
      ...jobOrders.slice(0, 50).map(o => ({
        type: "Job Posting",
        label: o.product_title || "Job posting",
        org: o.org_name || "—",
        amount: (o.amount_cents || 0) / 100,
        date: o.created_date,
        status: o.status,
      })),
      ...paidMems.slice(0, 50).map(m => ({
        type: "Membership",
        label: m.plan || "Membership",
        org: m.user_email || "—",
        amount: m.amount_paid || 0,
        date: m.created_date,
        status: m.status,
      })),
    ]
      .sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime())
      .slice(0, 12);

    return { jobRevenue, memRevenue, total, jobThisMonth, memThisMonth, byMonth, recent, jobCount: jobOrders.length, memCount: paidMems.length };
  }, [jobOrders, memberships]);

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <Loader2 className="w-6 h-6 animate-spin text-black/40" />
      </div>
    );
  }

  const loading = jobsLoading || memLoading;

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <Link to="/AdminDashboard" className="inline-flex items-center gap-1.5 text-sm text-black/50 hover:text-black mb-4">
        <ArrowLeft className="w-4 h-4" /> Admin Dashboard
      </Link>

      <div className="flex items-end justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black">Revenue Dashboard</h1>
          <p className="text-black/50 mt-1">Lifetime totals from job postings and memberships, tracked against collected payments.</p>
        </div>
        {loading && <Loader2 className="w-5 h-5 animate-spin text-black/30" />}
      </div>

      {/* Top-line totals */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card className="border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-black/40 flex items-center gap-2">
              <DollarSign className="w-3.5 h-3.5" /> Total Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-black">{currency.format(stats.total)}</p>
            <p className="text-xs text-black/40 mt-1">{currency.format(stats.jobThisMonth + stats.memThisMonth)} this month</p>
          </CardContent>
        </Card>

        <Card className="border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-black/40 flex items-center gap-2">
              <Briefcase className="w-3.5 h-3.5" /> Job Postings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-black">{currency.format(stats.jobRevenue)}</p>
            <p className="text-xs text-black/40 mt-1">{stats.jobCount} paid orders</p>
          </CardContent>
        </Card>

        <Card className="border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-bold uppercase tracking-wider text-black/40 flex items-center gap-2">
              <Crown className="w-3.5 h-3.5" /> Memberships
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-black">{currency.format(stats.memRevenue)}</p>
            <p className="text-xs text-black/40 mt-1">{stats.memCount} paid records</p>
          </CardContent>
        </Card>
      </div>

      {/* Monthly trend */}
      <Card className="border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] mb-8">
        <CardHeader>
          <CardTitle className="text-sm font-bold uppercase tracking-wider text-black/50 flex items-center gap-2">
            <TrendingUp className="w-4 h-4" /> Revenue — Last 6 Months
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.byMonth} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#00000010" />
                <XAxis dataKey="month" tick={{ fontSize: 12, fill: "#00000080" }} />
                <YAxis tick={{ fontSize: 12, fill: "#00000080" }} tickFormatter={(v) => `$${v}`} />
                <Tooltip formatter={(v) => currency.format(v)} contentStyle={{ borderRadius: 12, border: "1px solid #00000020" }} />
                <Legend />
                <Bar dataKey="Jobs" stackId="a" fill="#12ccf7" radius={[0, 0, 0, 0]} />
                <Bar dataKey="Memberships" stackId="a" fill="#144fd9" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Recent transactions */}
      <Card className="border-2 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
        <CardHeader>
          <CardTitle className="text-sm font-bold uppercase tracking-wider text-black/50">Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          {stats.recent.length === 0 ? (
            <p className="text-sm text-black/40 py-8 text-center">No transactions yet.</p>
          ) : (
            <div className="divide-y divide-black/5">
              {stats.recent.map((t, i) => (
                <div key={i} className="flex items-center justify-between py-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{t.label}</p>
                    <p className="text-xs text-black/40 truncate">
                      <span className={t.type === "Job Posting" ? "text-[#12ccf7]" : "text-[#144fd9]"}>{t.type}</span>
                      {" · "}{t.org}
                      {t.date && <> · {new Date(t.date).toLocaleDateString()}</>}
                    </p>
                  </div>
                  <p className="text-sm font-black shrink-0 ml-4">{currency.format(t.amount)}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}