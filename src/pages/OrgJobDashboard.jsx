import React, { useState, useMemo } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import {
  Briefcase, Edit2, Plus, Calendar, AlertCircle, CheckCircle,
  Clock, Users, CreditCard, Eye, TrendingUp, Star, Columns
} from 'lucide-react';
import Walkthrough from '@/components/shared/Walkthrough';
import KanbanBoard from '@/components/kanban/KanbanBoard';
import { tierName } from "@/lib/orgTiers";
import JobPostingPurchase from "@/components/org/JobPostingPurchase";

const STATUS_CONFIG = {
  draft: { label: 'Draft', icon: Clock, color: 'bg-gray-50 text-gray-600 border-gray-200' },
  published: { label: 'Active', icon: CheckCircle, color: 'bg-green-50 text-green-700 border-green-200' },
  expired: { label: 'Expired', icon: AlertCircle, color: 'bg-red-50 text-red-700 border-red-200' },
};

export default function OrgJobDashboard() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [orgId, setOrgId] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [aiInsights, setAiInsights] = useState("");
  const [loadingInsights, setLoadingInsights] = useState(false);
  const [expandedPipelineJobId, setExpandedPipelineJobId] = useState(null);

  const { data: userOrgs, isLoading: userLoading } = useQuery({
    queryKey: ['userOrgs-jobdash'],
    queryFn: async () => {
      const me = await base44.auth.me();
      if (!me) { navigate('/'); return null; }

      const response = await base44.functions.invoke("getMyOrganizations", {});
      const managed = response?.data?.organizations || [];
      if (managed.length === 0) { navigate('/'); return null; }

      const result = managed.map(({ organization, membership }) => ({ ...membership, org: organization }));

      const selectedOrgId = searchParams.get('org_id') || result[0]?.org_id;
      setOrgId(selectedOrgId);
      return result;
    },
  });

  const { data: jobs = [], isLoading: jobsLoading, refetch: refetchJobs } = useQuery({
    queryKey: ['orgJobs-dash', orgId],
    queryFn: () => base44.entities.Job.filter({ org_id: orgId }, '-published_at', 50),
    enabled: !!orgId,
  });

  const { data: applications = [] } = useQuery({
    queryKey: ['orgApplications-dash', orgId],
    queryFn: () => base44.entities.JobApplication.filter({ org_id: orgId }),
    enabled: !!orgId,
  });

  const selectedOrg = userOrgs?.find(m => m.org_id === orgId)?.org;
  const credits = selectedOrg?.job_post_credits || 0;
  const hasJobPostingModule = Array.isArray(selectedOrg?.modules) && selectedOrg.modules.includes("job_posting");
  const canPublish = hasJobPostingModule || credits > 0;

  // Group applications by job_id
  const appCountByJob = useMemo(() => {
    const counts = {};
    applications.forEach(a => {
      counts[a.job_id] = (counts[a.job_id] || 0) + 1;
    });
    return counts;
  }, [applications]);

  const filteredJobs = useMemo(() => {
    if (filterStatus === 'all') return jobs;
    return jobs.filter(j => j.status === filterStatus);
  }, [jobs, filterStatus]);

  const publishedJobs = jobs.filter(j => j.status === 'published');
  const totalApps = applications.length;
  const newApps = applications.filter(a => a.status === 'new').length;

  const getInsights = async () => {
    setLoadingInsights(true);
    try {
      const jobsSummary = jobs.map(j => `${j.title} (${j.status}) - ${appCountByJob[j.id] || 0} apps`).join("\n");
      const insRes = await base44.functions.invoke("generatePostingInsights", { orgId, jobsSummary: jobsSummary || "No jobs posted yet." });
      const res = insRes?.data?.text;
      setAiInsights(res);
    } catch(e) {
      console.error(e);
    }
    setLoadingInsights(false);
  };

  const handleFeatureJob = async (jobId) => {
    try {
      const res = await base44.functions.invoke("checkoutFeatureJob", { jobId, orgId });
      if (res.data?.url) {
        window.location.href = res.data.url;
      }
    } catch (e) {
      console.error(e);
      alert("Failed to initiate checkout. Ensure Stripe keys are set.");
    }
  };

  if (userLoading || jobsLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-4">
        {[1,2,3].map(i => <div key={i} className="h-24 bg-black/5 rounded-xl animate-pulse" />)}
      </div>
    );
  }

  if (!userOrgs || userOrgs.length === 0) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-20 text-center">
        <AlertCircle className="w-12 h-12 text-black/20 mx-auto mb-4" />
        <p className="text-black/50">You don't belong to any organizations.</p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Employer Dashboard</h1>
          <p className="text-black/50 mt-1">{selectedOrg?.org_name || 'Your organization'}</p>
        </div>
        <div className="flex gap-2">
          <Button id="new-job-btn" variant="outline" size="sm" onClick={() => navigate(`/OrgJobEdit?org_id=${orgId}`)} className="gap-1.5">
            <Plus className="w-4 h-4" /> New Job
          </Button>
          <Button size="sm" onClick={() => navigate(`/JobApplications?org_id=${orgId}`)} className="gap-1.5 bg-black text-white hover:bg-black/80">
            <Users className="w-4 h-4" /> All Applications
          </Button>
        </div>
      </div>

      {/* AI Insights */}
      <div id="ai-insights-section" className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-100 rounded-2xl p-5 mb-8">
        <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
          <div className="flex-1">
            <h3 className="font-bold text-purple-900 flex items-center gap-2 mb-2">
              ✨ AI Posting Insights
            </h3>
            {aiInsights ? (
              <div className="text-sm text-purple-800 whitespace-pre-wrap">{aiInsights}</div>
            ) : (
              <p className="text-sm text-purple-700/70">Get AI-driven insights on optimal posting times, candidate matching, and engagement.</p>
            )}
          </div>
          {!aiInsights && (
            <Button size="sm" onClick={getInsights} disabled={loadingInsights} className="bg-purple-600 hover:bg-purple-700 text-white shrink-0">
              {loadingInsights ? "Analyzing..." : "Generate Insights"}
            </Button>
          )}
        </div>
      </div>

      {/* Org Switcher */}
      {userOrgs.length > 1 && (
        <div className="flex flex-wrap gap-2 mb-6">
          {userOrgs.map(m => (
            <button
              key={m.org_id}
              onClick={() => { setOrgId(m.org_id); setFilterStatus('all'); }}
              className={`px-3 py-1.5 text-sm font-medium rounded-full border transition-colors ${
                orgId === m.org_id ? 'bg-black text-white border-black' : 'bg-white text-black border-black/20 hover:border-black'
              }`}
            >
              {m.org?.org_name}
            </button>
          ))}
        </div>
      )}

      {/* Stats Row */}
      <div id="job-stats-section" className="grid grid-cols-2 sm:grid-cols-5 gap-4 mb-8">
        <div className="bg-white border border-black/10 rounded-2xl p-5">
          <p className="text-xs text-black/40 font-medium uppercase tracking-wider mb-1">Active Jobs</p>
          <p className="text-3xl font-bold">{publishedJobs.length}</p>
        </div>
        <div className="bg-white border border-black/10 rounded-2xl p-5">
          <p className="text-xs text-black/40 font-medium uppercase tracking-wider mb-1">Total Applications</p>
          <p className="text-3xl font-bold">{totalApps}</p>
        </div>
        <div className="bg-white border border-black/10 rounded-2xl p-5">
          <p className="text-xs text-black/40 font-medium uppercase tracking-wider mb-1">New / Unread</p>
          <p className="text-3xl font-bold text-[#144fd9]">{newApps}</p>
        </div>
        <div className={`rounded-2xl p-5 border ${canPublish ? 'bg-[#bffa30]/20 border-[#bffa30]/50' : 'bg-red-50 border-red-200'}`}>
          <p className="text-xs text-black/40 font-medium uppercase tracking-wider mb-1">{hasJobPostingModule ? 'Job Posting' : 'Post Credits'}</p>
          <div className="flex items-end gap-2">
            {hasJobPostingModule ? (
              <div>
                <p className="text-2xl font-bold">Unlimited</p>
                <p className="text-[11px] text-black/50 -mt-0.5">{tierName(selectedOrg?.membership_plan)} member</p>
              </div>
            ) : credits > 0 ? (
              <p className="text-3xl font-bold">{credits}</p>
            ) : (
              <button
                onClick={() => navigate('/Pricing')}
                className="text-xs text-red-600 font-semibold hover:underline mb-1"
              >
                Become a member →
              </button>
            )}
          </div>
        </div>
        <div className="bg-white border border-black/10 rounded-2xl p-5 flex flex-col items-start justify-center">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => navigate(`/OrgAnalytics?org_id=${orgId}`)} 
            className="w-full gap-2 border-[#144fd9]/20 text-[#144fd9] hover:bg-[#144fd9]/5"
          >
            <TrendingUp className="w-4 h-4" /> View Analytics
          </Button>
        </div>
      </div>

      {/* Credits / Billing Notice */}
      {!canPublish && (
        <div className="flex items-center gap-3 bg-amber-50 border border-amber-200 rounded-xl px-5 py-4 mb-6">
          <CreditCard className="w-5 h-5 text-amber-600 shrink-0" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-amber-800">Become a member to post jobs</p>
            <p className="text-xs text-amber-700 mt-0.5">Start an annual membership for unlimited posting, or buy a single posting below.</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button size="sm" variant="outline" onClick={() => navigate('/Pricing')}>View Plans</Button>
            <Button
              size="sm"
              className="bg-amber-600 hover:bg-amber-700 text-white"
              onClick={() => document.getElementById('buy-postings')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            >
              Buy a posting
            </Button>
          </div>
        </div>
      )}

      {/* Plan info */}
      {selectedOrg?.membership_plan && selectedOrg.membership_plan !== 'none' && (
        <div className="flex items-center gap-3 bg-black/[0.03] border border-black/8 rounded-xl px-5 py-4 mb-6">
          <Star className="w-4 h-4 text-black/40 shrink-0" />
          <p className="text-sm text-black/60">
            Active plan: <span className="font-semibold text-black capitalize">{selectedOrg.membership_plan}</span>
          </p>
          <button onClick={() => navigate(`/OrgMembershipUpgrade?org_id=${orgId}`)} className="ml-auto text-xs text-[#144fd9] hover:underline font-medium">
            Manage plan →
          </button>
        </div>
      )}

      <JobPostingPurchase orgId={orgId} />

      {/* Filter Tabs */}
      <div className="flex gap-1 mb-5 border-b border-black/10">
        {['all', 'published', 'draft', 'expired'].map(s => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors capitalize ${
              filterStatus === s ? 'border-black text-black' : 'border-transparent text-black/50 hover:text-black'
            }`}
          >
            {s === 'all' ? 'All Jobs' : s}
            <span className="ml-1.5 text-[11px] text-black/30">
              ({s === 'all' ? jobs.length : jobs.filter(j => j.status === s).length})
            </span>
          </button>
        ))}
      </div>

      <Walkthrough 
        tourId="org_job_dashboard"
        steps={[
          {
            target: '#job-stats-section',
            title: 'Track Your Performance',
            content: 'Keep an eye on active jobs, total applications, and how many new unread applications you have.'
          },
          {
            target: '#new-job-btn',
            title: 'Post Your First Job',
            content: 'Click here to create a new job posting. Publishing requires a job_posting membership or an à la carte post.'
          },
          {
            target: '#ai-insights-section',
            title: 'AI Posting Insights',
            content: 'Use our AI to get recommendations on the best times to post and how to optimize your job descriptions.'
          }
        ]}
      />

      {/* Job List */}
      {filteredJobs.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-black/15 rounded-2xl">
          <Briefcase className="w-10 h-10 text-black/15 mx-auto mb-3" />
          <p className="text-black/40 mb-4">No {filterStatus !== 'all' ? filterStatus : ''} job postings yet</p>
          <Button variant="outline" onClick={() => navigate(`/OrgJobEdit?org_id=${orgId}`)} className="gap-1.5 rounded-full">
            <Plus className="w-4 h-4" /> Create Job Posting
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredJobs.map(job => {
            const cfg = STATUS_CONFIG[job.status] || STATUS_CONFIG.draft;
            const StatusIcon = cfg.icon;
            const appCount = appCountByJob[job.id] || 0;
            const newCount = applications.filter(a => a.job_id === job.id && a.status === 'new').length;

            return (
              <div key={job.id} className="bg-white border border-black/10 rounded-2xl p-5 hover:border-black/20 transition-colors">
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="font-semibold text-base">{job.title}</h3>
                      <span className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full border ${cfg.color}`}>
                        <StatusIcon className="w-3 h-3" />
                        {cfg.label}
                      </span>
                      {job.featured && (
                        <span className="text-[10px] font-bold text-amber-600 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full">Featured</span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-3 text-xs text-black/40 mt-1">
                      {job.employment_type && <span className="capitalize">{job.employment_type.replace('_', ' ')}</span>}
                      {job.location_type && <span className="capitalize">{job.location_type.replace('_', ' ')}</span>}
                      {job.location_text && <span>{job.location_text}</span>}
                      {job.published_at && (
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          Posted {new Date(job.published_at).toLocaleDateString()}
                        </span>
                      )}
                      {job.expires_at && (
                        <span className={new Date(job.expires_at) < new Date() ? 'text-red-500' : ''}>
                          Expires {new Date(job.expires_at).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Application count */}
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="flex flex-col gap-2">
                      <Link
                        to={`/JobApplications?org_id=${orgId}&job_id=${job.id}`}
                        className="flex flex-col items-center bg-black/[0.03] hover:bg-black/[0.07] rounded-xl px-4 py-2.5 transition-colors group"
                      >
                        <span className="flex items-center gap-1 text-xl font-bold">
                          {appCount}
                          {newCount > 0 && (
                            <span className="text-xs font-bold text-white bg-[#144fd9] rounded-full px-1.5 py-0.5 ml-1">{newCount} new</span>
                          )}
                        </span>
                        <span className="text-[10px] text-black/40 group-hover:text-black/60">Applications</span>
                      </Link>
                      <Button
                        size="sm"
                        variant={expandedPipelineJobId === job.id ? "default" : "secondary"}
                        className="w-full text-xs h-7"
                        onClick={() => setExpandedPipelineJobId(expandedPipelineJobId === job.id ? null : job.id)}
                      >
                        <Columns className="w-3 h-3 mr-1" /> Pipeline
                      </Button>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      {!job.featured && (
                        <Button size="sm" variant="outline" onClick={() => handleFeatureJob(job.id)} className="gap-1 text-xs h-8 border-amber-200 text-amber-700 hover:bg-amber-50">
                          <Star className="w-3 h-3" /> Feature
                        </Button>
                      )}
                      <Button size="sm" variant="outline" onClick={() => navigate(`/OrgJobEdit?org_id=${orgId}&job_id=${job.id}`)} className="gap-1 text-xs h-8">
                        <Edit2 className="w-3 h-3" /> Edit
                      </Button>
                      <Link to={`/job/${job.slug || job.id}`} target="_blank">
                        <Button size="sm" variant="ghost" className="gap-1 text-xs h-8 w-full">
                          <Eye className="w-3 h-3" /> View
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
                {expandedPipelineJobId === job.id && (
                  <div className="mt-5 pt-5 border-t border-black/10">
                    <h4 className="text-sm font-semibold mb-4 text-black">Application Pipeline</h4>
                    <KanbanBoard jobId={job.id} orgId={orgId} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}