import React, { useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Button } from '@/components/ui/button';
import { Briefcase, Edit2, Trash2, Plus, Calendar, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';

const STATUS_CONFIG = {
  draft: { label: 'Draft', icon: Clock, color: 'bg-gray-50 text-gray-700 border-gray-200' },
  published: { label: 'Active', icon: CheckCircle, color: 'bg-green-50 text-green-700 border-green-200' },
  expired: { label: 'Expired', icon: AlertCircle, color: 'bg-red-50 text-red-700 border-red-200' },
};

export default function OrgJobDashboard() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [filterStatus, setFilterStatus] = useState('all');
  const [user, setUser] = useState(null);
  const [orgId, setOrgId] = useState(null);

  // Get current user and their org
  const { data: userOrgs, isLoading: userLoading } = useQuery({
    queryKey: ['userOrgs'],
    queryFn: async () => {
      const me = await base44.auth.me();
      if (!me) return null;
      setUser(me);

      const memberships = await base44.entities.OrgMembership.filter({
        user_email: me.email,
      });

      if (memberships.length === 0) {
        navigate('/');
        return null;
      }

      const selectedOrgId = searchParams.get('org_id') || memberships[0].org_id;
      setOrgId(selectedOrgId);

      const orgs = await Promise.all(
        memberships.map(m => base44.entities.Organization.filter({ id: m.org_id }))
      );
      return memberships.map((m, i) => ({ ...m, org: orgs[i][0] }));
    },
  });

  // Fetch jobs for selected org
  const { data: jobs = [], isLoading: jobsLoading, refetch } = useQuery({
    queryKey: ['orgJobs', orgId],
    queryFn: () => orgId ? base44.entities.Job.filter({ org_id: orgId }) : [],
    enabled: !!orgId,
  });

  // Filter jobs by status
  const filtered = useMemo(() => {
    if (filterStatus === 'all') return jobs;
    return jobs.filter(j => j.status === filterStatus);
  }, [jobs, filterStatus]);

  const handleDelete = async (jobId) => {
    if (!confirm('Are you sure you want to delete this job posting?')) return;

    try {
      await base44.entities.Job.delete(jobId);
      toast.success('Job posting deleted');
      refetch();
    } catch (error) {
      toast.error('Failed to delete job posting');
    }
  };

  const handleEdit = (jobId) => {
    navigate(`/OrgJobEdit?job_id=${jobId}&org_id=${orgId}`);
  };

  if (userLoading || jobsLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <div className="h-96 bg-slate-100 rounded-lg animate-pulse" />
      </div>
    );
  }

  if (!user || !userOrgs || userOrgs.length === 0) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-20 text-center">
        <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-4" />
        <p className="text-slate-600">You don't belong to any organizations.</p>
      </div>
    );
  }

  const selectedOrg = userOrgs.find(m => m.org_id === orgId)?.org;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold">{selectedOrg?.org_name || 'Job Postings'}</h1>
          <p className="text-slate-600 mt-1">Manage your job listings</p>
        </div>
        <Button onClick={() => navigate(`/OrgJobEdit?org_id=${orgId}`)} className="gap-2">
          <Plus className="w-4 h-4" /> New Posting
        </Button>
      </div>

      {/* Org Selector (if multiple orgs) */}
      {userOrgs.length > 1 && (
        <div className="mb-6 flex flex-wrap gap-2">
          {userOrgs.map(m => (
            <button
              key={m.org_id}
              onClick={() => {
                setOrgId(m.org_id);
                setFilterStatus('all');
              }}
              className={`px-3 py-1.5 text-sm font-medium rounded-full border transition-colors ${
                orgId === m.org_id
                  ? 'bg-black text-white border-black'
                  : 'bg-white text-black border-slate-200 hover:border-black'
              }`}
            >
              {m.org.org_name}
            </button>
          ))}
        </div>
      )}

      {/* Status Filter Tabs */}
      <div className="flex gap-2 mb-6 border-b border-slate-200">
        {['all', 'draft', 'published', 'expired'].map(status => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors capitalize ${
              filterStatus === status
                ? 'border-black text-black'
                : 'border-transparent text-slate-600 hover:text-black'
            }`}
          >
            {status === 'all' ? 'All' : status}
            {status !== 'all' && (
              <span className="ml-2 text-xs bg-slate-100 px-2 py-0.5 rounded-full">
                {jobs.filter(j => j.status === status).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Job Listings */}
      {filtered.length === 0 ? (
        <div className="text-center py-12 bg-slate-50 rounded-lg border border-slate-200">
          <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-600 mb-4">No job postings {filterStatus !== 'all' ? `in ${filterStatus}` : ''}</p>
          <Button onClick={() => navigate(`/OrgJobEdit?org_id=${orgId}`)} variant="outline" className="gap-2">
            <Plus className="w-4 h-4" /> Create First Posting
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(job => {
            const status = STATUS_CONFIG[job.status];
            const StatusIcon = status.icon;
            return (
              <div
                key={job.id}
                className="bg-white border border-slate-200 rounded-lg p-5 hover:border-slate-300 transition-colors"
              >
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-lg truncate">{job.title}</h3>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full border ${status.color}`}
                      >
                        <StatusIcon className="w-3 h-3" />
                        {status.label}
                      </span>
                    </div>
                    {job.location_text && (
                      <p className="text-sm text-slate-600">{job.location_text}</p>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2 shrink-0">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleEdit(job.id)}
                      className="gap-1"
                    >
                      <Edit2 className="w-4 h-4" />
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDelete(job.id)}
                      className="gap-1 text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete
                    </Button>
                  </div>
                </div>

                {/* Meta Info */}
                <div className="flex flex-wrap gap-4 text-xs text-slate-600">
                  {job.employment_type && (
                    <span className="capitalize">{job.employment_type.replace('_', ' ')}</span>
                  )}
                  {job.published_at && (
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      Published {new Date(job.published_at).toLocaleDateString()}
                    </span>
                  )}
                  {job.expires_at && (
                    <span>
                      Expires {new Date(job.expires_at).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}