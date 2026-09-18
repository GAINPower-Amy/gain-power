import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { 
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, Briefcase, ExternalLink, Trash2, Clock, RefreshCw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from "@/components/ui/select";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { format } from "date-fns";

export default function RecruiterDashboard() {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  
  const queryClient = useQueryClient();

  const { data: jobs, isLoading, error, refetch } = useQuery({
    queryKey: ["recruiter-jobs"],
    queryFn: () => base44.entities.Job.filter({ source: "career_center" }, "-published_at", 200),
  });

  const deleteJobMutation = useMutation({
    mutationFn: (id) => base44.entities.Job.delete(id),
    onSuccess: () => {
      toast.success("Job deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["recruiter-jobs"] });
    },
    onError: (err) => {
      toast.error(`Error deleting job: ${err.message}`);
    }
  });

  const updateStatusMutation = useMutation({
    mutationFn: ({ id, status }) => base44.functions.invoke("setJobStatus", { job_id: id, status }),
    onSuccess: () => {
      toast.success("Status updated");
      queryClient.invalidateQueries({ queryKey: ["recruiter-jobs"] });
    },
    onError: (err) => {
      toast.error(`Error updating status: ${err.message}`);
    }
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="w-8 h-8 border-4 border-[#12ccf7] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center text-red-500">
        <p>Failed to load jobs: {error.message}</p>
        <Button onClick={() => refetch()} variant="outline" className="mt-4">Try Again</Button>
      </div>
    );
  }

  const filteredJobs = jobs?.filter(job => {
    const matchesSearch = 
      job.title?.toLowerCase().includes(searchTerm.toLowerCase()) || 
      job.org_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || job.status === statusFilter;
    
    let jobSource = "career_center_feed";
    if (job.org_name === "Democratic National Committee" || job.external_url?.includes("rippling")) {
      jobSource = "dnc_spider";
    }

    const matchesSource = sourceFilter === "all" || jobSource === sourceFilter;

    return matchesSearch && matchesStatus && matchesSource;
  }) || [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-slate-900">Recruiter Dashboard</h1>
          <p className="text-slate-500 mt-1">Manage aggregated job listings from the Career Center Feed and DNC Spider.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={() => refetch()} variant="outline" className="gap-2">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden mb-6">
        <div className="p-4 border-b border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input 
              placeholder="Search by title or organization..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9 bg-white"
            />
          </div>
          <div className="flex gap-3">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[140px] bg-white">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sourceFilter} onValueChange={setSourceFilter}>
              <SelectTrigger className="w-[160px] bg-white">
                <SelectValue placeholder="Source" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Sources</SelectItem>
                <SelectItem value="career_center_feed">Career Center Feed</SelectItem>
                <SelectItem value="dnc_spider">DNC Spider</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>Job Details</TableHead>
                <TableHead>Organization</TableHead>
                <TableHead>Source</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Date Added</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredJobs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-12 text-slate-500">
                    <Briefcase className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                    No jobs found matching your filters.
                  </TableCell>
                </TableRow>
              ) : (
                filteredJobs.map(job => {
                  const isDnc = job.org_name === "Democratic National Committee" || job.external_url?.includes("rippling");
                  
                  return (
                    <TableRow key={job.id}>
                      <TableCell>
                        <div className="font-semibold text-slate-900">{job.title}</div>
                        <div className="text-sm text-slate-500 flex items-center mt-1">
                          <MapPin className="w-3 h-3 mr-1" />
                          {job.location_text || "Various Locations"}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="font-medium text-slate-700">{job.org_name || "Unknown"}</span>
                      </TableCell>
                      <TableCell>
                        {isDnc ? (
                          <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">DNC Spider</Badge>
                        ) : (
                          <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">Career Feed</Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button className="flex items-center hover:opacity-80 transition-opacity">
                              {job.status === "published" && <Badge className="bg-green-100 text-green-800 hover:bg-green-200 border-green-200">Published</Badge>}
                              {job.status === "draft" && <Badge variant="secondary" className="bg-slate-100 text-slate-800">Draft</Badge>}
                              {job.status === "expired" && <Badge variant="destructive" className="bg-red-100 text-red-800 border-red-200 hover:bg-red-200">Expired</Badge>}
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            <DropdownMenuItem onClick={() => updateStatusMutation.mutate({ id: job.id, status: "published" })}>
                              Set Published
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => updateStatusMutation.mutate({ id: job.id, status: "draft" })}>
                              Set Draft
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => updateStatusMutation.mutate({ id: job.id, status: "expired" })}>
                              Set Expired
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm text-slate-600 flex items-center">
                          <Clock className="w-3 h-3 mr-1.5" />
                          {job.published_at ? format(new Date(job.published_at), 'MMM d, yyyy') : 'Unknown'}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          {job.external_url && (
                            <Button variant="ghost" size="icon" asChild>
                              <a href={job.external_url} target="_blank" rel="noopener noreferrer" title="View Source">
                                <ExternalLink className="w-4 h-4 text-slate-500 hover:text-[#144fd9]" />
                              </a>
                            </Button>
                          )}
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            onClick={() => {
                              if (window.confirm("Are you sure you want to delete this job listing?")) {
                                deleteJobMutation.mutate(job.id);
                              }
                            }}
                            title="Delete Job"
                          >
                            <Trash2 className="w-4 h-4 text-slate-500 hover:text-red-500" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
        <div className="p-4 border-t border-slate-200 bg-slate-50 text-sm text-slate-500 flex justify-between items-center">
          <span>Showing {filteredJobs.length} synced jobs</span>
        </div>
      </div>
    </div>
  );
}