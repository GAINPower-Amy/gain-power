import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { BarChart2, ArrowLeft, Users, MousePointerClick, Eye, TrendingUp, Building2, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area, BarChart, Bar, Legend } from "recharts";
import moment from "moment";

export default function OrgAnalytics() {
  const urlParams = new URLSearchParams(window.location.search);
  const orgId = urlParams.get("org_id");
  const [user, setUser] = useState(null);

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return base44.auth.redirectToLogin();
      setUser(await base44.auth.me());
    })();
  }, []);

  const { data: orgs } = useQuery({
    queryKey: ["org", orgId],
    queryFn: () => base44.entities.Organization.filter({ id: orgId }),
    enabled: !!orgId,
  });
  const org = orgs?.[0];

  const { data: follows = [] } = useQuery({
    queryKey: ["org-analytics-follows", orgId],
    queryFn: () => base44.entities.OrgFollow.filter({ org_id: orgId }),
    enabled: !!orgId,
  });

  const { data: events = [] } = useQuery({
    queryKey: ["org-analytics-events", orgId],
    queryFn: () => base44.entities.OrgAnalyticsEvent.filter({ org_id: orgId }),
    enabled: !!orgId,
  });

  const { data: orgJobs = [] } = useQuery({
    queryKey: ["org-jobs-analytics", orgId],
    queryFn: () => base44.entities.Job.filter({ org_id: orgId }),
    enabled: !!orgId,
  });

  const { data: jobApplications = [] } = useQuery({
    queryKey: ["org-job-apps-analytics", orgId],
    queryFn: () => base44.entities.JobApplication.filter({ org_id: orgId }),
    enabled: !!orgId,
  });

  if (!org) return <div className="p-20 text-center text-black/50">Loading analytics...</div>;

  // Process data for charts
  const last30Days = Array.from({ length: 30 }).map((_, i) => moment().subtract(29 - i, "days").format("YYYY-MM-DD"));
  
  const dailyData = last30Days.map(date => {
    const dayFollows = follows.filter(f => f.type === "follow" && moment(f.created_date).format("YYYY-MM-DD") <= date);
    const dayViews = events.filter(e => e.event_type === "view" && moment(e.created_date).format("YYYY-MM-DD") === date);
    const dayClicks = events.filter(e => ["website_click", "donate_click", "apply_click"].includes(e.event_type) && moment(e.created_date).format("YYYY-MM-DD") === date);
    
    return {
      date: moment(date).format("MMM D"),
      followers: dayFollows.length,
      views: dayViews.length,
      clicks: dayClicks.length,
    };
  });

  const totalViews = events.filter(e => e.event_type === "view").length;
  const totalClicks = events.filter(e => ["website_click", "donate_click", "apply_click"].includes(e.event_type)).length;
  const totalFollowers = follows.filter(f => f.type === "follow").length;

  const totalJobViews = events.filter(e => e.event_type === "job_view").length;
  const totalJobClicks = events.filter(e => e.event_type === "job_apply_click").length;
  const jobCtr = totalJobViews > 0 ? ((totalJobClicks / totalJobViews) * 100).toFixed(1) : 0;
  const totalApplications = jobApplications.length;

  // Process demographic insights from applicants
  const appLocations = jobApplications.reduce((acc, app) => {
    // Basic extraction if location is provided in candidate data (mocking based on standard fields)
    const loc = app.location || "Unknown";
    acc[loc] = (acc[loc] || 0) + 1;
    return acc;
  }, {});
  const topLocations = Object.entries(appLocations).sort((a,b) => b[1] - a[1]).slice(0, 5);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="mb-6">
        <Link to={createPageUrl("OrgDashboard")} className="inline-flex items-center text-sm font-medium text-black/50 hover:text-black transition-colors mb-4">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
        </Link>
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-black/5 flex items-center justify-center overflow-hidden">
            {org.logo ? <img src={org.logo} alt={org.org_name} className="w-full h-full object-cover" /> : <Building2 className="w-5 h-5 text-black/40" />}
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Analytics</h1>
            <p className="text-black/50 text-sm mt-1">{org.org_name}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        <div className="border border-black/8 rounded-2xl p-6 bg-white shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
              <Eye className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-semibold text-black/60 uppercase tracking-wider">Profile Visits</h3>
          </div>
          <p className="text-3xl font-bold">{totalViews}</p>
        </div>
        
        <div className="border border-black/8 rounded-2xl p-6 bg-white shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600">
              <MousePointerClick className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-semibold text-black/60 uppercase tracking-wider">Button Clicks</h3>
          </div>
          <p className="text-3xl font-bold">{totalClicks}</p>
        </div>

        <div className="border border-black/8 rounded-2xl p-6 bg-white shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-purple-50 flex items-center justify-center text-purple-600">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-semibold text-black/60 uppercase tracking-wider">Total Followers</h3>
          </div>
          <p className="text-3xl font-bold">{totalFollowers}</p>
        </div>

        <div className="border border-black/8 rounded-2xl p-6 bg-white shadow-sm">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-amber-50 flex items-center justify-center text-amber-600">
              <Briefcase className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-semibold text-black/60 uppercase tracking-wider">Total Applications</h3>
          </div>
          <p className="text-3xl font-bold">{totalApplications}</p>
        </div>
      </div>

      <div className="mb-8">
        <h2 className="text-xl font-bold mb-4">Job Performance</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="border border-black/8 rounded-2xl p-6 bg-white shadow-sm flex flex-col justify-center items-center text-center">
            <p className="text-sm text-black/50 uppercase tracking-wider mb-2">Total Job Views</p>
            <p className="text-4xl font-black text-slate-900">{totalJobViews}</p>
          </div>
          <div className="border border-black/8 rounded-2xl p-6 bg-white shadow-sm flex flex-col justify-center items-center text-center">
            <p className="text-sm text-black/50 uppercase tracking-wider mb-2">Apply Click-Through Rate</p>
            <p className="text-4xl font-black text-emerald-600">{jobCtr}%</p>
            <p className="text-xs text-black/40 mt-1">Based on {totalJobClicks} apply clicks</p>
          </div>
        </div>
        
        {topLocations.length > 0 && (
          <div className="mt-6 border border-black/8 rounded-2xl p-6 bg-white shadow-sm">
            <h3 className="text-lg font-bold mb-4">Applicant Demographics (Locations)</h3>
            <div className="space-y-3">
              {topLocations.map(([loc, count]) => (
                <div key={loc} className="flex items-center justify-between">
                  <span className="text-sm text-slate-700">{loc}</span>
                  <span className="text-sm font-semibold">{count} applicant{count !== 1 ? 's' : ''}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="space-y-8">
        <div className="border border-black/8 rounded-2xl p-6 bg-white shadow-sm">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            <Eye className="w-5 h-5 text-blue-600" /> Profile Visits &amp; Clicks (Last 30 Days)
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#00000010" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#00000060' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#00000060' }} />
                <Tooltip cursor={{ fill: '#00000005' }} contentStyle={{ borderRadius: '12px', border: '1px solid #00000010', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Bar dataKey="views" name="Profile Visits" fill="#3b82f6" radius={[4, 4, 0, 0]} barSize={20} />
                <Bar dataKey="clicks" name="Button Clicks" fill="#10b981" radius={[4, 4, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="border border-black/8 rounded-2xl p-6 bg-white shadow-sm">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-purple-600" /> Follower Growth
          </h3>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dailyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorFollowers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#a855f7" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#00000010" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#00000060' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#00000060' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #00000010', boxShadow: '0 4px 12px rgba(0,0,0,0.05)' }} />
                <Area type="monotone" dataKey="followers" name="Total Followers" stroke="#a855f7" strokeWidth={3} fillOpacity={1} fill="url(#colorFollowers)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}