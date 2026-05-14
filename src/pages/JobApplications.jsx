import React, { useState, useMemo, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Search, FileText, Mail, Phone, Star, ChevronDown, LayoutGrid, List, MoreHorizontal, Send, Loader2 } from "lucide-react";
import KanbanBoard from "@/components/kanban/KanbanBoard";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const STATUS_CONFIG = {
  new: { label: "New", color: "bg-blue-50 text-blue-700 border-blue-200" },
  reviewing: { label: "Reviewing", color: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  interviewing: { label: "Interviewing", color: "bg-purple-50 text-purple-700 border-purple-200" },
  offered: { label: "Offered", color: "bg-green-50 text-green-700 border-green-200" },
  rejected: { label: "Rejected", color: "bg-red-50 text-red-700 border-red-200" },
  hired: { label: "Hired", color: "bg-emerald-50 text-emerald-700 border-emerald-200" },
};

function ApplicationCard({ app, onUpdateStatus, onUpdateNotes, onUpdateRating }) {
  const [editing, setEditing] = useState(false);
  const [notes, setNotes] = useState(app.notes || "");
  const [rating, setRating] = useState(app.rating || 0);
  const [analyzing, setAnalyzing] = useState(false);
  const [sending, setSending] = useState(false);

  const handleSendEmail = async (emailType) => {
    setSending(true);
    const toastId = toast.loading("Sending email...");
    try {
      await base44.functions.invoke("sendCandidateEmail", {
        application_id: app.id,
        email_type: emailType
      });
      toast.success("Email sent successfully!", { id: toastId });
    } catch (e) {
      toast.error("Failed to send email: " + e.message, { id: toastId });
    } finally {
      setSending(false);
    }
  };

  const handleAnalyze = async () => {
    setAnalyzing(true);
    try {
      const res = await base44.integrations.Core.InvokeLLM({
        model: "claude_sonnet_4_6",
        prompt: `Analyze this candidate for the role of ${app.job_title}. 
Candidate Name: ${app.candidate_name}
Cover Letter: ${app.cover_letter || 'None provided'}
Internal Notes: ${app.notes || 'None'}

Please review the attached resume and provide a JSON response with:
1. "score": A fit score from 0 to 100.
2. "skills": An array of key skills found.
3. "summary": A 2-sentence summary of their fit for the role.
4. "red_flags": An array of potential red flags or missing requirements (empty array if none).`,
        file_urls: app.resume_url ? [app.resume_url] : [],
        response_json_schema: {
          type: "object",
          properties: {
            score: { type: "number" },
            skills: { type: "array", items: { type: "string" } },
            summary: { type: "string" },
            red_flags: { type: "array", items: { type: "string" } }
          }
        }
      });
      
      await base44.entities.JobApplication.update(app.id, {
        ai_score: res.score,
        ai_skills: res.skills,
        ai_summary: res.summary,
        ai_red_flags: res.red_flags
      });
      
      toast.success("AI analysis complete");
    } catch (e) {
      toast.error("Failed to analyze candidate. " + e.message);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSaveNotes = async () => {
    await onUpdateNotes(app.id, notes);
    setEditing(false);
  };

  const handleSaveRating = async (newRating) => {
    setRating(newRating);
    await onUpdateRating(app.id, newRating);
  };

  return (
    <div className="border border-black/10 rounded-xl p-4 hover:border-black/25 hover:shadow-sm transition-all">
      <div className="flex items-start justify-between gap-4 mb-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-sm">{app.candidate_name}</h3>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-6 w-6 -mt-0.5 text-black/40 hover:text-black">
                  {sending ? <Loader2 className="w-3 h-3 animate-spin" /> : <MoreHorizontal className="w-4 h-4" />}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-56">
                <div className="px-2 py-1.5 text-xs font-semibold text-black/50 uppercase tracking-wider">Automated Outreach</div>
                <DropdownMenuItem onClick={() => handleSendEmail("acknowledgement")} className="cursor-pointer text-xs">
                  <Send className="w-3 h-3 mr-2" /> Send Acknowledgement
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleSendEmail("interview")} className="cursor-pointer text-xs">
                  <Send className="w-3 h-3 mr-2 text-blue-500" /> Request Interview
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleSendEmail("rejection")} className="cursor-pointer text-xs text-red-600 focus:text-red-700">
                  <Send className="w-3 h-3 mr-2" /> Send Rejection
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <p className="text-xs text-black/50 mt-0.5">{app.job_title}</p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              onClick={() => handleSaveRating(star)}
              className="p-1 hover:bg-black/5 rounded transition-colors"
              title={`Rate ${star} stars`}
            >
              <Star
                className={`w-4 h-4 ${
                  star <= rating ? "fill-amber-400 text-amber-400" : "text-black/20"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-xs">
          <Mail className="w-3.5 h-3.5 text-black/40" />
          <a href={`mailto:${app.candidate_email}`} className="text-black/60 hover:text-black underline">
            {app.candidate_email}
          </a>
        </div>
        {app.candidate_phone && (
          <div className="flex items-center gap-2 text-xs">
            <Phone className="w-3.5 h-3.5 text-black/40" />
            <span className="text-black/60">{app.candidate_phone}</span>
          </div>
        )}
        {app.resume_url && (
          <div className="flex items-center gap-2 text-xs">
            <FileText className="w-3.5 h-3.5 text-black/40" />
            <a href={app.resume_url} target="_blank" rel="noopener noreferrer" className="text-black/60 hover:text-black underline">
              View Resume
            </a>
          </div>
        )}
      </div>

      {app.ai_summary ? (
        <div className="text-xs bg-purple-50 text-purple-900 p-3 rounded-lg mb-4 border border-purple-100">
          <div className="flex items-center justify-between mb-2">
            <div className="font-semibold flex items-center gap-1">✨ AI Screening Insight</div>
            <div className="font-bold text-lg">{app.ai_score}/100</div>
          </div>
          <p className="mb-2 leading-relaxed">{app.ai_summary}</p>
          
          {app.ai_skills && app.ai_skills.length > 0 && (
            <div className="mb-2 flex flex-wrap gap-1">
              {app.ai_skills.map((s, i) => (
                <span key={i} className="bg-purple-100 px-1.5 py-0.5 rounded text-[10px]">{s}</span>
              ))}
            </div>
          )}
          
          {app.ai_red_flags && app.ai_red_flags.length > 0 && (
            <div className="mt-2 text-red-700 bg-red-50 p-2 rounded border border-red-100">
              <div className="font-semibold mb-1">🚩 Potential Red Flags:</div>
              <ul className="list-disc pl-4 space-y-0.5">
                {app.ai_red_flags.map((flag, i) => <li key={i}>{flag}</li>)}
              </ul>
            </div>
          )}
          
          <Button size="sm" variant="ghost" onClick={handleAnalyze} disabled={analyzing} className="w-full text-xs text-purple-600 hover:text-purple-700 hover:bg-purple-100 mt-2 h-6">
            {analyzing ? "Re-analyzing..." : "Regenerate Analysis"}
          </Button>
        </div>
      ) : (
        <Button size="sm" variant="ghost" onClick={handleAnalyze} disabled={analyzing} className="w-full text-xs text-purple-600 hover:text-purple-700 hover:bg-purple-50 mb-4 h-7">
          {analyzing ? "Analyzing resume..." : "✨ Run AI Resume Screening"}
        </Button>
      )}

      <div className="flex items-center gap-2 mb-4 flex-wrap">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button size="sm" variant="outline" className="gap-1 text-xs">
              <Badge className={STATUS_CONFIG[app.status].color}>{STATUS_CONFIG[app.status].label}</Badge>
              <ChevronDown className="w-3 h-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            {Object.entries(STATUS_CONFIG).map(([key, config]) => (
              <DropdownMenuItem
                key={key}
                onClick={() => onUpdateStatus(app.id, key)}
                className={app.status === key ? "bg-black/5" : ""}
              >
                {config.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {editing ? (
        <div className="space-y-2">
          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Add internal notes about this candidate..."
            className="text-xs"
            rows={3}
          />
          <div className="flex gap-2">
            <Button size="sm" onClick={handleSaveNotes} className="text-xs">
              Save
            </Button>
            <Button size="sm" variant="outline" onClick={() => setEditing(false)} className="text-xs">
              Cancel
            </Button>
          </div>
        </div>
      ) : (
        <div
          onClick={() => setEditing(true)}
          className="text-xs text-black/60 bg-black/2 p-2 rounded-lg min-h-[60px] cursor-pointer hover:bg-black/5 transition-colors"
        >
          {notes || <span className="text-black/30 italic">Click to add notes...</span>}
        </div>
      )}
    </div>
  );
}

export default function JobApplications() {
  const [user, setUser] = useState(null);
  const [orgs, setOrgs] = useState([]);
  const [selectedOrg, setSelectedOrg] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  
  const urlParams = new URLSearchParams(window.location.search);
  const initialJobId = urlParams.get("job_id");
  const [selectedJobFilter, setSelectedJobFilter] = useState(initialJobId || "all");
  const [viewMode, setViewMode] = useState(initialJobId ? "kanban" : "list");

  React.useEffect(() => {
    (async () => {
      const me = await base44.auth.me();
      setUser(me);

      // Get user's organizations
      const memberships = await base44.entities.OrgMembership.filter({ user_email: me.email });
      const orgIds = memberships.map((m) => m.org_id);
      const orgsData = await base44.asServiceRole.entities.Organization.filter({
        id: { $in: orgIds },
      });
      setOrgs(orgsData);
      if (orgsData.length > 0) {
        setSelectedOrg(orgsData[0].id);
      }
    })();
  }, []);

  const { data: applications = [], refetch, isLoading } = useQuery({
    queryKey: ["applications", selectedOrg],
    queryFn: () =>
      selectedOrg
        ? base44.entities.JobApplication.filter({ org_id: selectedOrg }, "-created_date", 100)
        : Promise.resolve([]),
    enabled: !!selectedOrg,
  });

  const { data: jobs = [] } = useQuery({
    queryKey: ["org-jobs-for-apps", selectedOrg],
    queryFn: () =>
      selectedOrg
        ? base44.entities.Job.filter({ org_id: selectedOrg }, "-created_date", 100)
        : Promise.resolve([]),
    enabled: !!selectedOrg,
  });

  useEffect(() => {
    const unsub = base44.entities.JobApplication.subscribe(() => refetch());
    return () => unsub();
  }, [refetch]);

  const filtered = useMemo(() => {
    return applications.filter((app) => {
      if (selectedJobFilter !== "all" && app.job_id !== selectedJobFilter) return false;
      if (statusFilter !== "all" && app.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        return (
          app.candidate_name.toLowerCase().includes(q) ||
          app.candidate_email.toLowerCase().includes(q) ||
          app.job_title?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [applications, searchQuery, statusFilter]);

  const statusCounts = useMemo(() => {
    const counts = { all: applications.length };
    Object.keys(STATUS_CONFIG).forEach((status) => {
      counts[status] = applications.filter((a) => a.status === status).length;
    });
    return counts;
  }, [applications]);

  const handleUpdateStatus = async (appId, newStatus) => {
    await base44.entities.JobApplication.update(appId, { status: newStatus, last_status_update: new Date().toISOString() });
    refetch();
  };

  const handleUpdateNotes = async (appId, notes) => {
    await base44.entities.JobApplication.update(appId, { notes });
    refetch();
  };

  const handleUpdateRating = async (appId, rating) => {
    await base44.entities.JobApplication.update(appId, { rating });
    refetch();
  };

  if (!user || orgs.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-10">
        <div className="text-center text-black/50">
          <p className="text-sm">You don't have access to any organizations. Create or join an organization to manage applications.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-1">Job Applications</h1>
        <p className="text-black/50 text-sm">Manage and track applications for your job postings</p>
      </div>

      {/* Organization Selector */}
      {orgs.length > 1 && (
        <div className="mb-6">
          <label className="text-xs font-semibold text-black/60 uppercase tracking-wider block mb-2">
            Organization
          </label>
          <select
            value={selectedOrg || ""}
            onChange={(e) => {
              setSelectedOrg(e.target.value);
              setSelectedJobFilter("all");
            }}
            className="w-full border border-input rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-black/20"
          >
            {orgs.map((org) => (
              <option key={org.id} value={org.id}>
                {org.org_name}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Job Selector */}
      {jobs.length > 0 && (
        <div className="mb-6">
          <label className="text-xs font-semibold text-black/60 uppercase tracking-wider block mb-2">
            Filter by Job
          </label>
          <select
            value={selectedJobFilter}
            onChange={(e) => {
              setSelectedJobFilter(e.target.value);
              if (e.target.value !== "all") {
                setViewMode("kanban");
              } else {
                setViewMode("list");
              }
            }}
            className="w-full border border-input rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-black/20"
          >
            <option value="all">All Jobs</option>
            {jobs.map((job) => (
              <option key={job.id} value={job.id}>
                {job.title}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Search and View Toggle */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6 items-start sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
          <Input
            placeholder="Search by candidate name, email, or job title…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>
        <div className="flex gap-2 shrink-0">
          <Button
            size="sm"
            variant={viewMode === "list" ? "default" : "outline"}
            onClick={() => setViewMode("list")}
            className="gap-1"
          >
            <List className="w-4 h-4" /> List
          </Button>
          <Button
            size="sm"
            variant={viewMode === "kanban" ? "default" : "outline"}
            onClick={() => setViewMode("kanban")}
            className="gap-1"
          >
            <LayoutGrid className="w-4 h-4" /> Kanban
          </Button>
        </div>
      </div>

      {/* Kanban View */}
      {viewMode === "kanban" && (
        selectedJobFilter !== "all" ? (
          <div className="mb-6">
            <KanbanBoard jobId={selectedJobFilter} orgId={selectedOrg} />
          </div>
        ) : (
          <div className="text-center py-12 border border-dashed border-black/15 rounded-2xl mb-6">
            <p className="text-black/50 text-sm">Please select a specific job from the dropdown above to view the Kanban board.</p>
          </div>
        )
      )}

      {/* Status Filter Tabs - only for list view */}
      {viewMode === "list" && (
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {["all", ...Object.keys(STATUS_CONFIG)].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`whitespace-nowrap px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                statusFilter === status
                  ? "bg-black text-white"
                  : "bg-black/5 text-black/70 hover:bg-black/10"
              }`}
            >
              {status === "all" ? "All" : STATUS_CONFIG[status].label} ({statusCounts[status]})
            </button>
          ))}
        </div>
      )}

      {/* Applications List or Kanban */}
      {viewMode === "list" && filtered.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((app) => (
            <ApplicationCard
              key={app.id}
              app={app}
              onUpdateStatus={handleUpdateStatus}
              onUpdateNotes={handleUpdateNotes}
              onUpdateRating={handleUpdateRating}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <p className="text-black/50 text-sm">
            {viewMode === "list" ? "No applications found" : "Select a job to view applications"}
          </p>
        </div>
      )}
    </div>
  );
}