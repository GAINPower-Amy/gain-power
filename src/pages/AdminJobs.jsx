import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, Navigate } from "react-router-dom";
import { createPageUrl } from "../utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Eye, Edit, Check, X, Star, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import moment from "moment";

export default function AdminJobs() {
  const [user, setUser] = useState(null);
  const queryClient = useQueryClient();

  React.useEffect(() => {
    (async () => {
      const u = await base44.auth.me();
      setUser(u);
    })();
  }, []);

  const { data: jobs = [], isLoading } = useQuery({
    queryKey: ["admin-jobs"],
    queryFn: () => base44.entities.Job.list("-created_date", 200),
  });

  const toggleFeatured = async (job) => {
    try {
      await base44.entities.Job.update(job.id, { featured: !job.featured });
      toast.success(`Job marked as ${!job.featured ? 'Featured' : 'Not Featured'}`);
      queryClient.invalidateQueries({ queryKey: ["admin-jobs"] });
    } catch (e) {
      toast.error(e.message);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await base44.entities.Job.update(id, { status });
      toast.success(`Job marked as ${status}`);
      queryClient.invalidateQueries({ queryKey: ["admin-jobs"] });
    } catch (e) {
      toast.error(e.message);
    }
  };

  if (!user) return null;
  if (user.role !== "admin") return <Navigate to="/" />;

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Admin: Manage Jobs</h1>
        <div className="flex gap-4">
          <Link to={createPageUrl("AdminJobOrders")} className="text-sm text-black/50 hover:underline">
            View Job Orders
          </Link>
          <Link to={createPageUrl("AdminDashboard")} className="text-sm text-black/50 hover:underline">
            Back to Admin Dashboard
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-xl border overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Job Title</TableHead>
              <TableHead>Org</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Featured</TableHead>
              <TableHead>Posted At</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {jobs.map((j) => {
              const daysOld = j.published_at ? moment().diff(moment(j.published_at), 'days') : moment().diff(moment(j.created_date), 'days');
              const needsReview = j.status === 'published' && daysOld >= 30;
              
              return (
              <TableRow key={j.id} className={needsReview ? "bg-amber-50/30" : ""}>
                <TableCell>
                  <div className="font-medium flex items-center gap-2">
                    {j.title}
                    {needsReview && (
                      <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-700 text-[10px] px-2 py-0.5 rounded-full font-bold">
                        <AlertTriangle className="w-3 h-3" /> &gt; 30 Days Old
                      </span>
                    )}
                  </div>
                  {j.internal_job_name && <div className="text-xs text-black/40">Internal: {j.internal_job_name}</div>}
                </TableCell>
                <TableCell>{j.org_name || "-"}</TableCell>
                <TableCell>
                  <Badge variant="outline" className={j.status === 'published' ? 'border-green-500 text-green-700 bg-green-50' : j.status === 'expired' ? 'border-red-500 text-red-700 bg-red-50' : ''}>
                    {j.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Button variant="ghost" size="sm" onClick={() => toggleFeatured(j)}>
                    <Star className={`w-4 h-4 ${j.featured ? "fill-amber-400 text-amber-400" : "text-black/20"}`} />
                  </Button>
                </TableCell>
                <TableCell className="text-sm text-black/60">
                  {j.published_at ? moment(j.published_at).format("MMM D, YYYY") : "Not Published"}
                </TableCell>
                <TableCell className="text-right flex items-center justify-end gap-2">
                  {j.status !== "published" && (
                    <Button variant="outline" size="sm" className="text-green-600 border-green-200 bg-green-50" onClick={() => updateStatus(j.id, "published")}>
                      <Check className="w-3 h-3 mr-1" /> Approve
                    </Button>
                  )}
                  {j.status === "published" && (
                    <Button variant="outline" size="sm" className="text-red-600 border-red-200 bg-red-50" onClick={() => updateStatus(j.id, "expired")}>
                      <X className="w-3 h-3 mr-1" /> Expire
                    </Button>
                  )}
                  <Link to={`/job/${j.slug || j.id}`}>
                    <Button variant="ghost" size="icon">
                      <Eye className="w-4 h-4" />
                    </Button>
                  </Link>
                </TableCell>
              </TableRow>
            )})}
            {jobs.length === 0 && !isLoading && (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-10 text-black/50">No jobs found.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}