import React, { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { safeUrl } from "@/lib/safeUrl";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import {
  Shield, Building2, CheckCircle2, XCircle, Eye, Flag, Star,
  Briefcase, Calendar, Users, FileText, Download
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import JobCategoryViewsChart from "@/components/dashboard/JobCategoryViewsChart";
import SecurityGateBanner from "@/components/admin/SecurityGateBanner";

export default function AdminDashboard() {
  const [user, setUser] = useState(null);
  const queryClient = useQueryClient();

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return base44.auth.redirectToLogin();
      const me = await base44.auth.me();
      if (me.role !== "admin") return;
      setUser(me);
    })();
  }, []);

  const { data: pendingOrgs = [] } = useQuery({
    queryKey: ["admin-pending"],
    queryFn: () => base44.entities.Organization.filter({ status: "pending_approval" }, "-created_date"),
    enabled: !!user,
  });

  const { data: pendingClaims = [] } = useQuery({
    queryKey: ["admin-pending-claims"],
    queryFn: () => base44.entities.OrganizationClaim.filter({ status: "pending" }, "-created_date"),
    enabled: !!user,
  });

  const { data: pendingMembers = [] } = useQuery({
    queryKey: ["admin-pending-members"],
    queryFn: () => base44.entities.MemberProfile.filter({ status: "pending_approval" }, "-created_date"),
    enabled: !!user,
  });

  const { data: allMembers = [] } = useQuery({
    queryKey: ["admin-all-members"],
    queryFn: () => base44.entities.MemberProfile.list("-created_date", 500),
    enabled: !!user,
  });

  const { data: pendingMemberPosts = [] } = useQuery({
    queryKey: ["admin-pending-member-posts"],
    queryFn: () => base44.entities.MemberPost.filter({ status: "pending_approval" }, "-created_date"),
    enabled: !!user,
  });

  const { data: allOrgs = [] } = useQuery({
    queryKey: ["admin-all-orgs"],
    queryFn: () => base44.entities.Organization.list("-created_date", 500),
    enabled: !!user,
  });

  const { data: pendingSpotlights = [] } = useQuery({
    queryKey: ["admin-pending-spotlights"],
    queryFn: () => base44.entities.MemberSpotlight.filter({ status: "pending" }, "-created_date"),
    enabled: !!user,
  });

  const { data: trainingRequests = [] } = useQuery({
    queryKey: ["admin-training-requests"],
    queryFn: () => base44.entities.TrainingRequest.filter({ status: "new" }, "-created_date"),
    enabled: !!user,
  });

  const { data: pendingResources = [] } = useQuery({
    queryKey: ["admin-pending-resources"],
    queryFn: () => base44.entities.Training.filter({ status: "pending_approval" }, "-created_date"),
    enabled: !!user,
  });

  const { data: reports = [] } = useQuery({
    queryKey: ["admin-reports"],
    queryFn: () => base44.entities.Report.filter({ status: "open" }, "-created_date"),
    enabled: !!user,
  });

  const { data: allJobs = [] } = useQuery({
    queryKey: ["admin-jobs"],
    queryFn: () => base44.entities.Job.list("-created_date", 200),
    enabled: !!user,
    staleTime: 30000,
  });

  const { data: allEvents = [] } = useQuery({
    queryKey: ["admin-events"],
    queryFn: () => base44.entities.Event.list("-created_date", 200),
    enabled: !!user,
  });

  const { data: applications = [] } = useQuery({
    queryKey: ["admin-applications-chart"],
    queryFn: () => base44.entities.AccessApplication.list("-created_date", 500),
    enabled: !!user,
  });

  const { data: eventRsvps = [] } = useQuery({
    queryKey: ["admin-rsvps-chart"],
    queryFn: () => base44.entities.EventRSVP.list("-created_date", 500),
    enabled: !!user,
  });

  const { data: jobApplications = [] } = useQuery({
    queryKey: ["admin-job-applications-chart"],
    queryFn: () => base44.entities.JobApplication.list("-created_date", 500),
    enabled: !!user,
  });

  const { data: analyticsEvents = [] } = useQuery({
    queryKey: ["admin-analytics-events"],
    queryFn: () => base44.entities.OrgAnalyticsEvent.list("-created_date", 2000),
    enabled: !!user,
  });

  const { data: skillEndorsements = [] } = useQuery({
    queryKey: ["admin-skill-endorsements"],
    queryFn: () => base44.entities.SkillEndorsement.list("-created_date", 2000),
    enabled: !!user,
  });

  const topEndorsedSkills = useMemo(() => {
    const counts = {};
    skillEndorsements.forEach((e) => {
      const skill = (e.skill || "").trim();
      if (!skill) return;
      counts[skill] = (counts[skill] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([skill, endorsements]) => {
        const label = skill.length > 28 ? skill.slice(0, 25) + "…" : skill;
        return { skill: label, fullSkill: skill, endorsements };
      })
      .sort((a, b) => b.endorsements - a.endorsements)
      .slice(0, 15);
  }, [skillEndorsements]);

  const engagementStats = useMemo(() => {
    const dirViews = analyticsEvents.filter(e => e.event_type === "view" || e.event_type === "website_click");
    const uniqueDirUsers = new Set(dirViews.map(e => e.user_email).filter(Boolean)).size;

    const jobViews = analyticsEvents.filter(e => e.event_type === "job_view" || e.event_type === "job_apply_click");
    const uniqueJobUsers = new Set(jobViews.map(e => e.user_email).filter(Boolean)).size;

    return {
      totalDirViews: dirViews.length,
      uniqueDirUsers,
      totalJobViews: jobViews.length,
      uniqueJobUsers,
    };
  }, [analyticsEvents]);

  const consultantCategoryViews = useMemo(() => {
    const CONSULTANT_TYPES = [
      "political_consulting",
      "tech_data_vendor",
      "creative_media_vendor",
      "legal_compliance_accounting",
      "fundraising_vendor",
      "field_organizing_vendor",
      "training_coaching",
    ];
    const LABELS = {
      political_consulting: "Political Consulting",
      tech_data_vendor: "Tech & Data",
      creative_media_vendor: "Creative & Media",
      legal_compliance_accounting: "Legal & Compliance",
      fundraising_vendor: "Fundraising",
      field_organizing_vendor: "Field & Organizing",
      training_coaching: "Training & Coaching",
    };
    const orgTypeMap = new Map(allOrgs.map(o => [o.id, o.org_type]));
    const counts = {};
    CONSULTANT_TYPES.forEach(t => { counts[t] = 0; });
    analyticsEvents
      .filter(e => e.event_type === "view" && e.org_id)
      .forEach(e => {
        const t = orgTypeMap.get(e.org_id);
        if (t && counts[t] !== undefined) counts[t]++;
      });
    return CONSULTANT_TYPES
      .map(t => ({ category: LABELS[t], views: counts[t] }))
      .sort((a, b) => b.views - a.views);
  }, [analyticsEvents, allOrgs]);

  const chartData = useMemo(() => {
    if (!applications.length && !eventRsvps.length && !jobApplications.length) return [];
    
    const months = {};
    
    const processDate = (dateStr, type) => {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return;
      const month = d.toLocaleString('default', { month: 'short', year: 'numeric' });
      if (!months[month]) months[month] = { name: month, applications: 0, rsvps: 0, jobApps: 0, timestamp: new Date(d.getFullYear(), d.getMonth(), 1).getTime() };
      months[month][type]++;
    };
    
    applications.forEach(a => processDate(a.created_date, 'applications'));
    eventRsvps.forEach(r => processDate(r.created_date, 'rsvps'));
    jobApplications.forEach(j => processDate(j.created_date, 'jobApps'));
    
    return Object.values(months).sort((a, b) => a.timestamp - b.timestamp).slice(-6);
  }, [applications, eventRsvps, jobApplications]);

  const signupDaily = useMemo(() => {
    const days = [];
    const now = new Date();
    for (let i = 13; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      days.push({ name: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), signups: 0, ts: d.getTime() });
    }
    const byDay = new Map(days.map((d) => [d.ts, d]));
    applications.forEach((a) => {
      const d = new Date(a.created_date);
      if (isNaN(d.getTime())) return;
      const day = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      if (byDay.has(day)) byDay.get(day).signups++;
    });
    return days;
  }, [applications]);

  const handleApprove = async (orgId) => {
    await base44.entities.Organization.update(orgId, { status: "approved" });
    queryClient.invalidateQueries({ queryKey: ["admin-pending"] });
    queryClient.invalidateQueries({ queryKey: ["admin-all-orgs"] });
    toast.success("Organization approved");
  };

  const handleDeny = async (orgId) => {
    await base44.entities.Organization.update(orgId, { status: "denied" });
    queryClient.invalidateQueries({ queryKey: ["admin-pending"] });
    toast.success("Organization denied");
  };

  const toggleFeatured = async (type, id, current) => {
    if (type === "org") await base44.entities.Organization.update(id, { featured: !current });
    if (type === "job") await base44.entities.Job.update(id, { featured: !current });
    if (type === "event") await base44.entities.Event.update(id, { featured: !current });
    queryClient.invalidateQueries();
    toast.success("Updated");
  };

  const toggleVerified = async (orgId, current) => {
    await base44.entities.Organization.update(orgId, { is_verified: !current });
    queryClient.invalidateQueries({ queryKey: ["admin-all-orgs"] });
    toast.success("Updated");
  };

  const resolveReport = async (id) => {
    await base44.entities.Report.update(id, { status: "resolved" });
    queryClient.invalidateQueries({ queryKey: ["admin-reports"] });
    toast.success("Report resolved");
  };

  const handleApproveMember = async (id) => {
    await base44.entities.MemberProfile.update(id, { status: "approved" });
    queryClient.invalidateQueries({ queryKey: ["admin-pending-members"] });
    toast.success("Member approved");
  };

  const handleDenyMember = async (id, notes = "") => {
    await base44.entities.MemberProfile.update(id, { status: "denied", admin_notes: notes });
    queryClient.invalidateQueries({ queryKey: ["admin-pending-members"] });
    toast.success("Member denied");
  };

  // Spam detection helpers
  const getSuspiciousIndicators = (member) => {
    const indicators = [];
    const email = member.user_email?.toLowerCase() || "";
    
    // Suspicious email domains
    const suspiciousDomains = ["tempmail", "guerrillamail", "10minutemail", "throwaway", "mailinator", "yopmail", "trashmail"];
    if (suspiciousDomains.some(domain => email.includes(domain))) {
      indicators.push("⚠️ Temporary email service");
    }

    // Very short responses
    if (member.screening_how_you_work && member.screening_how_you_work.length < 20) {
      indicators.push("⚠️ Very brief screening answer");
    }

    // Missing LinkedIn
    if (!member.linkedin_url) {
      indicators.push("ℹ️ No LinkedIn provided");
    }

    // Generic/suspicious content patterns
    const genericPhrases = ["test", "asdf", "qwerty", "lorem ipsum"];
    const text = `${member.screening_how_you_work} ${member.screening_background}`.toLowerCase();
    if (genericPhrases.some(phrase => text.includes(phrase))) {
      indicators.push("⚠️ Generic/test content detected");
    }

    // Check for multiple sign-ups in short time
    const recentSignups = allMembers.filter(m => 
      m.user_email !== member.user_email &&
      new Date(m.created_date) > new Date(Date.now() - 3600000) // Last hour
    );
    if (recentSignups.length > 3) {
      indicators.push(`⚠️ ${recentSignups.length} sign-ups in last hour`);
    }

    return indicators;
  };

  const handleApproveMemberPost = async (id) => {
    await base44.entities.MemberPost.update(id, { status: "published", published_at: new Date().toISOString() });
    queryClient.invalidateQueries({ queryKey: ["admin-pending-member-posts"] });
    toast.success("Post approved and published");
  };

  const handleDenyMemberPost = async (id) => {
    await base44.entities.MemberPost.update(id, { status: "denied" });
    queryClient.invalidateQueries({ queryKey: ["admin-pending-member-posts"] });
    toast.success("Post denied");
  };

  const exportCSV = (data, filename) => {
    if (!data.length) return;
    // Neutralize spreadsheet formula injection: prefix cells that begin with a
    // formula-trigger character (=, +, -, @, tab, CR) with a single quote so
    // Excel/Sheets won't evaluate attacker-controlled content as a formula.
    const safeCell = (val) => {
      let s = String(val ?? "");
      if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
      return `"${s.replace(/"/g, '""')}"`;
    };
    const headers = Object.keys(data[0]).filter((k) => !["__v"].includes(k));
    const csv = [headers.join(","), ...data.map((row) => headers.map((h) => safeCell(row[h])).join(","))].join("\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${filename}.csv`;
    a.click();
  };

  if (!user) return <div className="flex items-center justify-center min-h-[50vh]"><div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin" /></div>;

  const approvedOrgs = allOrgs.filter((o) => o.status === "approved").length;
  const publishedJobs = allJobs.filter((j) => j.status === "published").length;
  const totalPending = pendingOrgs.length + pendingMembers.length + pendingMemberPosts.length + pendingResources.length + trainingRequests.length + pendingSpotlights.length + pendingClaims.length;

  const signupsToday = signupDaily[signupDaily.length - 1]?.signups || 0;
  const signups7Days = signupDaily.slice(-7).reduce((sum, d) => sum + d.signups, 0);
  const activeJobPostings = allJobs.filter((j) => j.status === "published" && (!j.expires_at || new Date(j.expires_at) > new Date())).length;
  const activeMembers = allMembers.filter((m) => m.status === "approved").length;
  const last30Days = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const recentJobApps = jobApplications.filter((a) => new Date(a.created_date) >= last30Days).length;
  const recentEventRsvps = eventRsvps.filter((r) => new Date(r.created_date) >= last30Days).length;

  const reviewClaim = async (claim, action) => {
    try {
      await base44.functions.invoke("reviewOrganizationClaim", { claim_id: claim.id, action });
      queryClient.invalidateQueries({ queryKey: ["admin-pending-claims"] });
      queryClient.invalidateQueries({ queryKey: ["admin-all-orgs"] });
      toast.success(action === "approve" ? "Claim approved — organization access granted" : "Claim denied");
    } catch (error) {
      toast.error(error?.response?.data?.error || "Could not review claim");
    }
  };

  const handleSpotlightAction = async (id, status) => {
    await base44.entities.MemberSpotlight.update(id, { status });
    queryClient.invalidateQueries({ queryKey: ["admin-pending-spotlights"] });
    toast.success(status === "approved" ? "Spotlight approved" : "Spotlight denied");
  };

  const handleTrainingRequestStatus = async (id, status) => {
    await base44.entities.TrainingRequest.update(id, { status });
    queryClient.invalidateQueries({ queryKey: ["admin-training-requests"] });
    toast.success("Request updated");
  };

  const handleApproveResource = async (id) => {
    await base44.entities.Training.update(id, { status: "published" });
    queryClient.invalidateQueries({ queryKey: ["admin-pending-resources"] });
    toast.success("Resource approved and published");
  };

  const handleDenyResource = async (id) => {
    await base44.entities.Training.update(id, { status: "denied" });
    queryClient.invalidateQueries({ queryKey: ["admin-pending-resources"] });
    toast.success("Resource denied");
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center gap-3 mb-8">
        <Shield className="w-6 h-6" />
        <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Admin Dashboard</h1>
      </div>

      <SecurityGateBanner />

      {/* Growth Metrics — Daily Signups, Org Profiles, Active Jobs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="border-2 border-black rounded-xl p-5 bg-[#12ccf7]/5">
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-5 h-5 text-[#144fd9]" />
            <p className="text-xs font-bold uppercase tracking-wider text-black/40">Signups Today</p>
          </div>
          <p className="text-4xl font-black text-black">{signupsToday.toLocaleString()}</p>
          <p className="text-xs text-black/40 mt-1">{signups7Days.toLocaleString()} in the last 7 days</p>
        </div>
        <div className="border-2 border-black rounded-xl p-5 bg-[#12ccf7]/5">
          <div className="flex items-center gap-2 mb-1">
            <Building2 className="w-5 h-5 text-[#144fd9]" />
            <p className="text-xs font-bold uppercase tracking-wider text-black/40">Organization Profiles</p>
          </div>
          <p className="text-4xl font-black text-black">{allOrgs.length.toLocaleString()}</p>
          <p className="text-xs text-black/40 mt-1">{approvedOrgs.toLocaleString()} approved · {pendingOrgs.length.toLocaleString()} pending review</p>
        </div>
        <div className="border-2 border-black rounded-xl p-5 bg-[#12ccf7]/5">
          <div className="flex items-center gap-2 mb-1">
            <Briefcase className="w-5 h-5 text-[#144fd9]" />
            <p className="text-xs font-bold uppercase tracking-wider text-black/40">Active Job Postings</p>
          </div>
          <p className="text-4xl font-black text-black">{activeJobPostings.toLocaleString()}</p>
          <p className="text-xs text-black/40 mt-1">{allJobs.length.toLocaleString()} total · published &amp; unexpired</p>
        </div>
      </div>

      {/* Daily Signups Chart */}
      {signupDaily.some((d) => d.signups > 0) && (
        <div className="border border-black/8 rounded-xl p-6 mb-6 bg-white">
          <h2 className="text-lg font-bold mb-4">New Signups (Last 14 Days)</h2>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={signupDaily}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#6b7280' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dx={-10} allowDecimals={false} />
                <Tooltip cursor={{ fill: '#f3f4f6' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Bar dataKey="signups" name="Signups" fill="#12ccf7" radius={[4, 4, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Key Metrics — Members, Job Apps, Event RSVPs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="border-2 border-black rounded-xl p-5 bg-[#12ccf7]/5">
          <div className="flex items-center justify-between mb-1">
            <div className="flex items-center gap-2">
              <Users className="w-5 h-5 text-[#12ccf7]" />
              <p className="text-xs font-bold uppercase tracking-wider text-black/40">Active Members</p>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="rounded-full text-xs h-7 px-3 border-black/20 hover:bg-black/5"
              onClick={() => exportCSV(
                allMembers.filter(m => m.status === "approved").map(m => ({
                  full_name: m.full_name || "",
                  email: m.user_email || "",
                  current_title: m.current_title || "",
                  current_employer: m.current_employer || "",
                  location: m.location || "",
                  experience_level: m.experience_level || "",
                  industry: m.industry || "",
                  linkedin_url: m.linkedin_url || "",
                  membership_plan: m.membership_plan || "free",
                  joined_date: m.created_date ? new Date(m.created_date).toLocaleDateString() : "",
                })),
                `active-members-${new Date().toISOString().slice(0,10)}`
              )}
            >
              <Download className="w-3 h-3 mr-1" /> Export
            </Button>
          </div>
          <p className="text-4xl font-black text-black">{activeMembers.toLocaleString()}</p>
          <p className="text-xs text-black/40 mt-1">{allMembers.length} total · {pendingMembers.length} pending review</p>
        </div>
        <div className="border-2 border-black rounded-xl p-5 bg-[#bffa30]/10">
          <div className="flex items-center gap-2 mb-1">
            <Briefcase className="w-5 h-5 text-black/60" />
            <p className="text-xs font-bold uppercase tracking-wider text-black/40">Job Applications</p>
          </div>
          <p className="text-4xl font-black text-black">{recentJobApps.toLocaleString()}</p>
          <p className="text-xs text-black/40 mt-1">{jobApplications.length} all time · last 30 days</p>
        </div>
        <div className="border-2 border-black rounded-xl p-5 bg-black/5">
          <div className="flex items-center gap-2 mb-1">
            <Calendar className="w-5 h-5 text-black" />
            <p className="text-xs font-bold uppercase tracking-wider text-black/40">Event Registrations</p>
          </div>
          <p className="text-4xl font-black text-black">{recentEventRsvps.toLocaleString()}</p>
          <p className="text-xs text-black/40 mt-1">{eventRsvps.length} all time · last 30 days</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total Orgs", value: allOrgs.length, sub: `${approvedOrgs} approved`, icon: Building2 },
          { label: "Pending", value: totalPending, sub: "awaiting review", icon: Users },
          { label: "Jobs", value: allJobs.length, sub: `${publishedJobs} published`, icon: Briefcase },
          { label: "Reports", value: reports.length, sub: "open", icon: Flag },
        ].map((s) => (
          <div key={s.label} className="border border-black/8 rounded-xl p-4">
            <s.icon className="w-5 h-5 text-black/30 mb-2" />
            <p className="text-2xl font-bold">{s.value}</p>
            <p className="text-xs text-black/40">{s.label} · {s.sub}</p>
          </div>
        ))}
      </div>

      {chartData.length > 0 && (
        <div className="border border-black/8 rounded-xl p-6 mb-8 bg-white">
          <h2 className="text-lg font-bold mb-4">Activity Overview (Last 6 Months)</h2>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} dx={-10} allowDecimals={false} />
                <Tooltip cursor={{ fill: '#f3f4f6' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '12px', paddingTop: '20px' }} />
                <Bar dataKey="applications" name="Access Applications" fill="#144fd9" radius={[4, 4, 0, 0]} maxBarSize={40} />
                <Bar dataKey="rsvps" name="Event RSVPs" fill="#22b370" radius={[4, 4, 0, 0]} maxBarSize={40} />
                <Bar dataKey="jobApps" name="Job Applications" fill="#000000" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <JobCategoryViewsChart />

      {topEndorsedSkills.length > 0 && (
        <div className="border border-black/8 rounded-xl p-6 mb-8 bg-white">
          <h2 className="text-lg font-bold mb-1 flex items-center gap-2">
            <Star className="w-5 h-5 text-[#bffa30]" />
            Most Endorsed Skills
          </h2>
          <p className="text-xs text-black/40 mb-6">
            Top {topEndorsedSkills.length} professional areas by endorsement count across {skillEndorsements.length} total endorsements
          </p>
          <div className="h-96 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topEndorsedSkills} layout="vertical" margin={{ left: 20, right: 30 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
                <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} allowDecimals={false} />
                <YAxis type="category" dataKey="skill" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#374151' }} width={150} />
                <Tooltip
                  cursor={{ fill: '#f3f4f6' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value, _name, props) => [`${value} endorsements`, props.payload.fullSkill]}
                />
                <Bar dataKey="endorsements" name="Endorsements" fill="#bffa30" radius={[0, 4, 4, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      <Tabs defaultValue="approvals">
        <TabsList className="bg-transparent border-b border-black/10 rounded-none w-full justify-start gap-0 h-auto p-0 flex-wrap">
          <TabsTrigger value="approvals" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            Org Approvals ({pendingOrgs.length})
          </TabsTrigger>
          <TabsTrigger value="members" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            Member Approvals ({pendingMembers.length})
          </TabsTrigger>
          <TabsTrigger value="member-posts" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            Member Posts ({pendingMemberPosts.length})
          </TabsTrigger>
          <TabsTrigger value="orgs" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            All Organizations
          </TabsTrigger>
          <TabsTrigger value="featured" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            Featured
          </TabsTrigger>
          <TabsTrigger value="spotlights" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            Spotlights ({pendingSpotlights.length})
          </TabsTrigger>
          <TabsTrigger value="training-requests" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            Training Requests ({trainingRequests.length})
          </TabsTrigger>
          <TabsTrigger value="resources" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            Resources ({pendingResources.length})
          </TabsTrigger>
          <TabsTrigger value="claims" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            Org Claims ({pendingClaims.length})
          </TabsTrigger>
          <TabsTrigger value="guides" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm" asChild>
            <Link to={createPageUrl("AdminGuides")} className="flex items-center gap-1.5"><FileText className="w-4 h-4" /> Manage Guides</Link>
          </TabsTrigger>
          <TabsTrigger value="testimonials" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm" asChild>
            <Link to="/AdminTestimonials" className="flex items-center gap-1.5"><Star className="w-4 h-4" /> Manage Testimonials</Link>
          </TabsTrigger>
          <TabsTrigger value="posts" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm" asChild>
            <Link to={createPageUrl("AdminPosts")} className="flex items-center gap-1.5"><FileText className="w-4 h-4" /> Manage Posts</Link>
          </TabsTrigger>
          <TabsTrigger value="jobs" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm" asChild>
            <Link to={createPageUrl("AdminJobs")} className="flex items-center gap-1.5"><Briefcase className="w-4 h-4" /> Manage Jobs</Link>
          </TabsTrigger>
          <TabsTrigger value="job-distribution" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm" asChild>
            <Link to={createPageUrl("AdminJobDistribution")} className="flex items-center gap-1.5"><Briefcase className="w-4 h-4" /> Job Distribution</Link>
          </TabsTrigger>
          <TabsTrigger value="recruiter-jobs" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm" asChild>
            <Link to="/RecruiterDashboard" className="flex items-center gap-1.5"><Briefcase className="w-4 h-4" /> Recruiter Feeds</Link>
          </TabsTrigger>
          <TabsTrigger value="reports" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            Reports ({reports.length})
          </TabsTrigger>
          <TabsTrigger value="engagement" className="rounded-none border-b-2 border-transparent data-[state=active]:border-black data-[state=active]:bg-transparent px-4 py-3 text-sm">
            Engagement
          </TabsTrigger>
        </TabsList>

        <TabsContent value="approvals" className="py-6">
          {pendingOrgs.length === 0 ? (
            <p className="text-center py-12 text-black/30">No pending org approvals.</p>
          ) : (
            <div className="space-y-3">
              {pendingOrgs.map((org) => (
                <div key={org.id} className="border border-black/8 rounded-xl p-5 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-black/5 shrink-0 flex items-center justify-center overflow-hidden">
                    {org.logo ? <img src={org.logo} className="w-full h-full object-cover" /> : <span className="font-bold text-black/15">{org.org_name?.[0]}</span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold">{org.org_name}</p>
                    <p className="text-xs text-black/40">{org.org_type?.replace(/_/g, " ")} · {org.primary_location || "No location"}</p>
                  </div>
                  <Link to={createPageUrl("OrgProfile") + `?id=${org.id}`}><Button variant="ghost" size="icon"><Eye className="w-4 h-4" /></Button></Link>
                  <Button size="sm" className="bg-green-600 text-white hover:bg-green-700 rounded-full" onClick={() => handleApprove(org.id)}>
                    <CheckCircle2 className="w-4 h-4 mr-1" /> Approve
                  </Button>
                  <Button size="sm" variant="outline" className="rounded-full text-red-600 border-red-200 hover:bg-red-50" onClick={() => handleDeny(org.id)}>
                    <XCircle className="w-4 h-4 mr-1" /> Deny
                  </Button>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="members" className="py-6">
          {pendingMembers.length === 0 ? (
            <p className="text-center py-12 text-black/30">No pending member approvals.</p>
          ) : (
            <div className="space-y-4">
              {pendingMembers.map((member) => {
                const suspiciousFlags = getSuspiciousIndicators(member);
                const isHighRisk = suspiciousFlags.filter(f => f.includes("⚠️")).length >= 2;

                return (
                  <div key={member.id} className={`border rounded-xl p-5 ${isHighRisk ? "border-red-200 bg-red-50/30" : "border-black/8"}`}>
                    {/* Risk Indicators */}
                    {suspiciousFlags.length > 0 && (
                      <div className="mb-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                        <p className="text-xs font-semibold text-yellow-800 mb-1">
                          {isHighRisk ? "🚨 High Risk - Likely Spam" : "⚠️ Review Carefully"}
                        </p>
                        <div className="space-y-1">
                          {suspiciousFlags.map((flag, i) => (
                            <p key={i} className="text-xs text-yellow-700">{flag}</p>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-4 mb-4">
                      <div className="w-12 h-12 rounded-full bg-black/5 shrink-0 overflow-hidden flex items-center justify-center">
                        {member.headshot ? <img src={member.headshot} className="w-full h-full object-cover" /> : <span className="font-bold text-black/15">{member.full_name?.[0]}</span>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold">{member.full_name}</p>
                        <p className="text-xs text-black/40">{member.current_title}{member.current_employer ? ` · ${member.current_employer}` : ""}</p>
                        <p className="text-xs text-black/30">{member.user_email}</p>
                        <p className="text-[10px] text-black/20 mt-0.5">
                          Submitted: {new Date(member.created_date).toLocaleString()}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" className="bg-green-600 text-white hover:bg-green-700 rounded-full" onClick={() => handleApproveMember(member.id)}>
                          <CheckCircle2 className="w-4 h-4 mr-1" /> Approve
                        </Button>
                        <Button size="sm" variant="outline" className="rounded-full text-red-600 border-red-200 hover:bg-red-50" onClick={() => handleDenyMember(member.id, isHighRisk ? "Flagged as spam" : "")}>
                          <XCircle className="w-4 h-4 mr-1" /> Deny
                        </Button>
                      </div>
                    </div>
                    <div className="space-y-3 bg-black/[0.02] rounded-xl p-4 text-sm">
                      {member.screening_how_you_work && (
                        <div>
                          <p className="text-xs font-semibold text-black/40 uppercase tracking-wider mb-1">How they work in Democratic politics</p>
                          <p className="text-black/70">{member.screening_how_you_work}</p>
                        </div>
                      )}
                      {member.screening_background && (
                        <div>
                          <p className="text-xs font-semibold text-black/40 uppercase tracking-wider mb-1">Professional Background</p>
                          <p className="text-black/70">{member.screening_background}</p>
                        </div>
                      )}
                      {safeUrl(member.linkedin_url) && (
                        <a href={safeUrl(member.linkedin_url)} target="_blank" rel="noopener noreferrer" className="text-xs text-[#144fd9] hover:underline block">
                          LinkedIn: {member.linkedin_url}
                        </a>
                      )}
                      {member.screening_how_heard && (
                        <p className="text-xs text-black/40">Heard about GAIN via: {member.screening_how_heard}</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </TabsContent>

        <TabsContent value="member-posts" className="py-6">
          {pendingMemberPosts.length === 0 ? (
            <p className="text-center py-12 text-black/30">No pending member posts.</p>
          ) : (
            <div className="space-y-4">
              {pendingMemberPosts.map((post) => (
                <div key={post.id} className="border border-black/8 rounded-xl p-5">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="w-9 h-9 rounded-full bg-black/5 shrink-0 overflow-hidden flex items-center justify-center">
                      {post.author_headshot ? <img src={post.author_headshot} className="w-full h-full object-cover" /> : <span className="font-bold text-black/15">{post.author_name?.[0]}</span>}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{post.author_name}</p>
                      <p className="text-xs text-black/30">{post.author_email}</p>
                    </div>
                  </div>
                  <p className="text-sm text-black/70 leading-relaxed mb-4 whitespace-pre-line">{post.body}</p>
                  <div className="flex gap-2">
                    <Button size="sm" className="bg-green-600 text-white hover:bg-green-700 rounded-full" onClick={() => handleApproveMemberPost(post.id)}>
                      <CheckCircle2 className="w-4 h-4 mr-1" /> Approve & Publish
                    </Button>
                    <Button size="sm" variant="outline" className="rounded-full text-red-600 border-red-200 hover:bg-red-50" onClick={() => handleDenyMemberPost(post.id)}>
                      <XCircle className="w-4 h-4 mr-1" /> Deny
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="orgs" className="py-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <Button asChild variant="outline" size="sm" className="border-amber-300 bg-amber-50 text-amber-900">
              <Link to="/AdminOrgs?view=taxonomy"><Flag className="w-4 h-4 mr-2" />Needs Classification</Link>
            </Button>
            <Button variant="outline" size="sm" className="rounded-full" onClick={() => exportCSV(allOrgs, "organizations")}>
              <Download className="w-4 h-4 mr-1" /> Export CSV
            </Button>
          </div>
          <div className="space-y-2">
            {allOrgs.map((org) => (
              <div key={org.id} className="border border-black/8 rounded-lg p-3 flex items-center gap-3 text-sm">
                <span className="font-medium flex-1 min-w-0 truncate">{org.org_name}</span>
                <Badge className={`text-[10px] ${org.status === "approved" ? "bg-green-50 text-green-700" : org.status === "pending_approval" ? "bg-yellow-50 text-yellow-700" : "bg-red-50 text-red-700"}`}>{org.status}</Badge>
                <Button variant="ghost" size="sm" className="text-xs" onClick={() => toggleVerified(org.id, org.is_verified)}>
                  {org.is_verified ? <CheckCircle2 className="w-4 h-4 text-[#12ccf7]" /> : <CheckCircle2 className="w-4 h-4 text-black/20" />}
                </Button>
                <Button variant="ghost" size="sm" className="text-xs" onClick={() => toggleFeatured("org", org.id, org.featured)}>
                  <Star className={`w-4 h-4 ${org.featured ? "fill-[#bffa30] text-[#bffa30]" : "text-black/20"}`} />
                </Button>
                <Link to={createPageUrl("OrgProfile") + `?id=${org.id}`}><Button variant="ghost" size="icon" className="h-8 w-8"><Eye className="w-3 h-3" /></Button></Link>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="featured" className="py-6">
          <div className="space-y-6">
            <div>
              <h3 className="font-semibold mb-3">Featured Jobs</h3>
              <div className="space-y-2">
                {allJobs.map((j) => (
                  <div key={j.id} className="border border-black/8 rounded-lg p-3 flex items-center gap-3 text-sm">
                    <span className="flex-1 truncate">{j.title} — {j.org_name}</span>
                    <Button variant="ghost" size="sm" onClick={() => toggleFeatured("job", j.id, j.featured)}>
                      <Star className={`w-4 h-4 ${j.featured ? "fill-[#bffa30] text-[#bffa30]" : "text-black/20"}`} />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="font-semibold mb-3">Featured Events</h3>
              <div className="space-y-2">
                {allEvents.map((e) => (
                  <div key={e.id} className="border border-black/8 rounded-lg p-3 flex items-center gap-3 text-sm">
                    <span className="flex-1 truncate">{e.title}</span>
                    <Button variant="ghost" size="sm" onClick={() => toggleFeatured("event", e.id, e.featured)}>
                      <Star className={`w-4 h-4 ${e.featured ? "fill-[#bffa30] text-[#bffa30]" : "text-black/20"}`} />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="spotlights" className="py-6">
          {pendingSpotlights.length === 0 ? (
            <p className="text-center py-12 text-black/30">No pending spotlight submissions.</p>
          ) : (
            <div className="space-y-4">
              {pendingSpotlights.map((s) => (
                <div key={s.id} className="border border-black/8 rounded-xl p-5">
                  <div className="flex items-start gap-4">
                    {s.submitter_headshot ? (
                      <img src={s.submitter_headshot} alt={s.submitter_name} className="w-12 h-12 rounded-full object-cover shrink-0" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-black/10 flex items-center justify-center font-bold shrink-0">{s.submitter_name?.[0]}</div>
                    )}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-3 flex-wrap">
                        <div>
                          <p className="font-bold">{s.headline}</p>
                          <p className="text-xs text-black/40 mt-0.5">{s.submitter_name} · {s.submitter_email}</p>
                          {s.submitter_title && <p className="text-xs text-black/30">{s.submitter_title}{s.related_org ? ` · ${s.related_org}` : ""}</p>}
                          <span className="inline-block mt-1 text-[10px] bg-black/5 text-black/50 px-2 py-0.5 rounded-full capitalize">{s.story_type?.replace(/_/g, " ")}</span>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          <Button size="sm" className="bg-green-600 text-white hover:bg-green-700 rounded-full" onClick={() => handleSpotlightAction(s.id, "approved")}>
                            <CheckCircle2 className="w-4 h-4 mr-1" /> Approve
                          </Button>
                          <Button size="sm" variant="outline" className="rounded-full text-red-600 border-red-200 hover:bg-red-50" onClick={() => handleSpotlightAction(s.id, "denied")}>
                            <XCircle className="w-4 h-4 mr-1" /> Deny
                          </Button>
                        </div>
                      </div>
                      {s.quote && <p className="mt-2 text-sm text-black/60 italic border-l-2 border-black/10 pl-3">"{s.quote}"</p>}
                      <p className="mt-2 text-xs text-black/50 leading-relaxed line-clamp-3">{s.story}</p>
                      {s.outcome && <p className="mt-1 text-xs font-semibold text-green-600">Outcome: {s.outcome}</p>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="training-requests" className="py-6">
          {trainingRequests.length === 0 ? (
            <p className="text-center py-12 text-black/30">No new training requests.</p>
          ) : (
            <div className="space-y-3">
              {trainingRequests.map((r) => (
                <div key={r.id} className="border border-black/8 rounded-xl p-5">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm">{r.topic}</p>
                      <p className="text-xs text-black/40 mt-0.5">{r.requester_name} · {r.requester_email}</p>
                      <div className="flex gap-2 mt-1.5 flex-wrap">
                        {r.program_type && <span className="text-[10px] bg-black/5 text-black/50 px-2 py-0.5 rounded-full capitalize">{r.program_type.replace(/_/g, " ")}</span>}
                        {r.category && <span className="text-[10px] bg-black/5 text-black/50 px-2 py-0.5 rounded-full capitalize">{r.category}</span>}
                        {r.format_preference && r.format_preference !== "any" && <span className="text-[10px] bg-black/5 text-black/50 px-2 py-0.5 rounded-full capitalize">{r.format_preference.replace(/_/g, " ")}</span>}
                        {r.urgency && <span className="text-[10px] bg-[#bffa30]/30 text-black/60 px-2 py-0.5 rounded-full capitalize">{r.urgency.replace(/_/g, " ")}</span>}
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Button size="sm" className="bg-green-600 text-white hover:bg-green-700 rounded-full" onClick={() => handleTrainingRequestStatus(r.id, "planned")}>
                        <CheckCircle2 className="w-4 h-4 mr-1" /> Planning
                      </Button>
                      <Button size="sm" variant="outline" className="rounded-full text-red-600 border-red-200 hover:bg-red-50" onClick={() => handleTrainingRequestStatus(r.id, "declined")}>
                        <XCircle className="w-4 h-4 mr-1" /> Decline
                      </Button>
                    </div>
                  </div>
                  {r.description && <p className="text-xs text-black/50 mt-3 leading-relaxed">{r.description}</p>}
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="resources" className="py-6">
          {pendingResources.length === 0 ? (
            <p className="text-center py-12 text-black/30">No pending resource submissions.</p>
          ) : (
            <div className="space-y-3">
              {pendingResources.map((r) => (
                <div key={r.id} className="border border-black/8 rounded-xl p-5">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm">{r.title}</p>
                      {r.provider && <p className="text-xs text-black/40 mt-0.5">Provider: {r.provider}</p>}
                      {r.submitter_name && (
                        <p className="text-xs text-black/30 mt-0.5">Submitted by: {r.submitter_name} ({r.submitter_email})</p>
                      )}
                      <div className="flex gap-2 mt-1.5 flex-wrap">
                        {r.format && <span className="text-[10px] bg-black/5 text-black/50 px-2 py-0.5 rounded-full capitalize">{r.format}</span>}
                        {r.category && <span className="text-[10px] bg-black/5 text-black/50 px-2 py-0.5 rounded-full capitalize">{r.category}</span>}
                        {r.cost_model && <span className="text-[10px] bg-black/5 text-black/50 px-2 py-0.5 rounded-full capitalize">{r.cost_model}</span>}
                      </div>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      {r.url && <a href={r.url} target="_blank" rel="noopener noreferrer"><Button variant="ghost" size="sm"><Eye className="w-4 h-4" /></Button></a>}
                      <Button size="sm" className="bg-green-600 text-white hover:bg-green-700 rounded-full" onClick={() => handleApproveResource(r.id)}>
                        <CheckCircle2 className="w-4 h-4 mr-1" /> Approve
                      </Button>
                      <Button size="sm" variant="outline" className="rounded-full text-red-600 border-red-200 hover:bg-red-50" onClick={() => handleDenyResource(r.id)}>
                        <XCircle className="w-4 h-4 mr-1" /> Deny
                      </Button>
                    </div>
                  </div>
                  <p className="text-xs text-black/50 mt-3 leading-relaxed">{r.description}</p>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="claims" className="py-6">
          {pendingClaims.length === 0 ? (
            <p className="text-center py-12 text-black/30">No pending organization claims.</p>
          ) : (
            <div className="space-y-3">
              {pendingClaims.map((claim) => (
                <div key={claim.id} className="border border-black/8 rounded-xl p-5">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-black/5 shrink-0 flex items-center justify-center"><Building2 className="w-5 h-5 text-black/25" /></div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap"><p className="font-semibold">{claim.org_name || "Organization claim"}</p><Badge className={claim.domain_match ? "bg-green-50 text-green-700" : "bg-amber-50 text-amber-700"}>{claim.domain_match ? "Verified domain match" : "Manual verification"}</Badge></div>
                      <p className="text-xs text-black/50 mt-1">Claim email: <strong>{claim.claim_email}</strong></p>
                      <p className="text-xs text-black/40">Account: {claim.claimant_account_email}</p>
                      <p className={`text-xs mt-2 font-semibold ${claim.authorized_representative_attested ? "text-green-700" : "text-red-600"}`}>{claim.authorized_representative_attested ? "✓ Claimant attested they are an authorized representative" : "⚠ Missing authorized-representative attestation"}</p>
                      {claim.attested_at && <p className="text-[11px] text-black/40">Attested {new Date(claim.attested_at).toLocaleString()}</p>}
                      {claim.role_title && <p className="text-xs text-black/50 mt-2"><strong>Role:</strong> {claim.role_title}</p>}
                      {claim.relationship && <p className="text-xs text-black/50 mt-1"><strong>Relationship:</strong> {claim.relationship}</p>}
                      {claim.domain_difference_reason && <p className="text-xs text-black/50 mt-1"><strong>Different domain:</strong> {claim.domain_difference_reason}</p>}
                      {claim.note && <p className="text-xs text-black/50 mt-1"><strong>Note:</strong> {claim.note}</p>}
                      {safeUrl(claim.supporting_url) && <a className="text-xs text-[#144fd9] underline mt-1 inline-block" href={safeUrl(claim.supporting_url)} target="_blank" rel="noopener noreferrer">View supporting evidence</a>}
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <Link to={createPageUrl("OrgProfile") + `?id=${claim.org_id}`}><Button variant="ghost" size="icon"><Eye className="w-4 h-4" /></Button></Link>
                      <Button size="sm" disabled={!claim.authorized_representative_attested} className="bg-green-600 text-white hover:bg-green-700 rounded-full disabled:opacity-40" onClick={() => reviewClaim(claim, "approve")}><CheckCircle2 className="w-4 h-4 mr-1" /> Approve</Button>
                      <Button size="sm" variant="outline" className="rounded-full text-red-600 border-red-200 hover:bg-red-50" onClick={() => reviewClaim(claim, "deny")}><XCircle className="w-4 h-4 mr-1" /> Deny</Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="engagement" className="py-6">
          {consultantCategoryViews.some(c => c.views > 0) && (
            <div className="border border-black/8 rounded-xl p-6 mb-6 bg-white shadow-sm">
              <h3 className="text-lg font-bold mb-1 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#144fd9]" />
                Consultant Category Views
              </h3>
              <p className="text-xs text-black/40 mb-6">Profile views from members, broken down by consultant/vendor category</p>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={consultantCategoryViews} layout="vertical" margin={{ left: 20, right: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
                    <XAxis type="number" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#6b7280' }} allowDecimals={false} />
                    <YAxis type="category" dataKey="category" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#374151' }} width={140} />
                    <Tooltip cursor={{ fill: '#f3f4f6' }} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Bar dataKey="views" name="Profile Views" fill="#144fd9" radius={[0, 4, 4, 0]} maxBarSize={36} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="border border-black/8 rounded-xl p-6 bg-white shadow-sm">
              <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#144fd9]" /> 
                Directory Engagement
              </h3>
              <div className="space-y-6">
                <div>
                  <p className="text-4xl font-black text-[#144fd9]">{engagementStats.uniqueDirUsers}</p>
                  <p className="text-sm font-semibold text-black/60 uppercase tracking-wider mt-1">Unique Members Exploring Orgs</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-black/80">{engagementStats.totalDirViews}</p>
                  <p className="text-xs font-semibold text-black/50 uppercase tracking-wider">Total Profile & Website Clicks</p>
                </div>
              </div>
            </div>
            <div className="border border-black/8 rounded-xl p-6 bg-white shadow-sm">
              <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-[#22b370]" /> 
                Job Board Engagement
              </h3>
              <div className="space-y-6">
                <div>
                  <p className="text-4xl font-black text-[#22b370]">{engagementStats.uniqueJobUsers}</p>
                  <p className="text-sm font-semibold text-black/60 uppercase tracking-wider mt-1">Unique Members Viewing Jobs</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-black/80">{engagementStats.totalJobViews}</p>
                  <p className="text-xs font-semibold text-black/50 uppercase tracking-wider">Total Job Views & Apply Clicks</p>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="reports" className="py-6">
          {reports.length === 0 ? (
            <p className="text-center py-12 text-black/30">No open reports.</p>
          ) : (
            <div className="space-y-3">
              {reports.map((r) => (
                <div key={r.id} className="border border-black/8 rounded-xl p-4">
                  <div className="flex items-center gap-3">
                    <Flag className="w-4 h-4 text-red-500" />
                    <span className="font-medium text-sm">{r.content_type} #{r.content_id}</span>
                    <Badge variant="outline" className="text-[10px]">{r.reason}</Badge>
                    <Button size="sm" variant="outline" className="ml-auto rounded-full" onClick={() => resolveReport(r.id)}>Resolve</Button>
                  </div>
                  {r.notes && <p className="text-xs text-black/40 mt-2">{r.notes}</p>}
                </div>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}