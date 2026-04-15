import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Star, MessageSquarePlus, CheckCircle2, Clock, Lightbulb, XCircle, ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";

const STATUS_CONFIG = {
  new: { label: "New", color: "bg-blue-50 text-blue-700", icon: Clock },
  reviewed: { label: "Reviewed", color: "bg-yellow-50 text-yellow-700", icon: CheckCircle2 },
  planned: { label: "Planned", color: "bg-purple-50 text-purple-700", icon: Lightbulb },
  implemented: { label: "Implemented", color: "bg-green-50 text-green-700", icon: CheckCircle2 },
  declined: { label: "Declined", color: "bg-red-50 text-red-600", icon: XCircle },
};

function StarDisplay({ rating }) {
  return (
    <div className="flex gap-0.5">
      {[1,2,3,4,5].map((n) => (
        <Star key={n} className={`w-3.5 h-3.5 ${n <= rating ? "fill-[#bffa30] text-[#bffa30]" : "text-black/10"}`} />
      ))}
    </div>
  );
}

export default function AdminFeedback() {
  const qc = useQueryClient();
  const [filter, setFilter] = useState("all");

  const { data: feedback = [], isLoading } = useQuery({
    queryKey: ["site-feedback"],
    queryFn: () => base44.entities.SiteFeedback.list("-created_date", 200),
  });

  const handleStatusChange = async (id, status) => {
    await base44.entities.SiteFeedback.update(id, { status });
    qc.invalidateQueries({ queryKey: ["site-feedback"] });
    toast.success("Status updated");
  };

  const filtered = filter === "all" ? feedback : feedback.filter((f) => f.status === filter);

  const avgRating = feedback.filter((f) => f.overall_rating).reduce((sum, f, _, arr) =>
    sum + f.overall_rating / arr.length, 0
  ).toFixed(1);

  const counts = Object.fromEntries(
    Object.keys(STATUS_CONFIG).map((s) => [s, feedback.filter((f) => f.status === s).length])
  );

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 bg-[#bffa30] rounded-xl flex items-center justify-center">
          <MessageSquarePlus className="w-5 h-5 text-black" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">Site Feedback</h1>
          <p className="text-sm text-black/40">What members are saying and requesting</p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div className="border border-black/8 rounded-2xl p-4 text-center">
          <p className="text-2xl font-bold">{feedback.length}</p>
          <p className="text-xs text-black/40 mt-1">Total Responses</p>
        </div>
        <div className="border border-black/8 rounded-2xl p-4 text-center">
          <p className="text-2xl font-bold text-[#bffa30] drop-shadow-sm" style={{textShadow:"0 0 0 black", WebkitTextStroke:"1px black"}}>{avgRating}</p>
          <p className="text-xs text-black/40 mt-1">Avg Rating</p>
        </div>
        <div className="border border-black/8 rounded-2xl p-4 text-center">
          <p className="text-2xl font-bold text-blue-600">{counts.new || 0}</p>
          <p className="text-xs text-black/40 mt-1">Needs Review</p>
        </div>
        <div className="border border-black/8 rounded-2xl p-4 text-center">
          <p className="text-2xl font-bold text-purple-600">{counts.planned || 0}</p>
          <p className="text-xs text-black/40 mt-1">In Planning</p>
        </div>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-3 mb-5">
        <div className="flex gap-2 flex-wrap">
          {[["all", "All"], ...Object.entries(STATUS_CONFIG).map(([k, v]) => [k, v.label])].map(([val, label]) => (
            <button
              key={val}
              onClick={() => setFilter(val)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${
                filter === val ? "bg-black text-white border-black" : "border-black/15 text-black/50 hover:border-black/30"
              }`}
            >
              {label} {val !== "all" && counts[val] > 0 && `(${counts[val]})`}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => <div key={i} className="h-28 rounded-2xl border border-black/8 animate-pulse bg-black/[0.02]" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-black/30">No feedback yet.</div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const StatusIcon = STATUS_CONFIG[item.status]?.icon || Clock;
            return (
              <div key={item.id} className="border border-black/8 rounded-2xl p-5">
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div>
                    <p className="text-sm font-semibold">{item.user_name || item.user_email}</p>
                    <p className="text-xs text-black/40">{item.user_email} · {new Date(item.created_date).toLocaleDateString()}</p>
                    {item.overall_rating && <div className="mt-1"><StarDisplay rating={item.overall_rating} /></div>}
                    {item.feedback_type && (
                      <Badge className={`mt-2 ${item.feedback_type === 'bug' ? 'bg-red-50 text-red-700' : item.feedback_type === 'suggestion' ? 'bg-amber-50 text-amber-700' : 'bg-blue-50 text-blue-700'}`} variant="outline">
                        {item.feedback_type.toUpperCase()}
                      </Badge>
                    )}
                  </div>
                  <Select value={item.status || "new"} onValueChange={(v) => handleStatusChange(item.id, v)}>
                    <SelectTrigger className="w-36 h-8 text-xs rounded-full border-black/15">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(STATUS_CONFIG).map(([val, cfg]) => (
                        <SelectItem key={val} value={val}>{cfg.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {item.title && (
                  <div className="mb-3">
                    <p className="text-[10px] font-semibold text-black/40 uppercase tracking-wider mb-1">Title</p>
                    <p className="text-sm font-semibold text-black">{item.title}</p>
                  </div>
                )}
                {item.description && (
                  <div className="mb-3">
                    <p className="text-[10px] font-semibold text-black/40 uppercase tracking-wider mb-1">Details</p>
                    <p className="text-sm text-black/70 whitespace-pre-line">{item.description}</p>
                  </div>
                )}
                {item.page_url && (
                  <div className="mb-3">
                    <p className="text-[10px] font-semibold text-black/40 uppercase tracking-wider mb-1">Page URL</p>
                    <a href={item.page_url} target="_blank" className="text-sm text-[#144fd9] hover:underline break-all">{item.page_url}</a>
                  </div>
                )}
                {item.liked && (
                  <div className="mb-2">
                    <p className="text-[10px] font-semibold text-black/40 uppercase tracking-wider mb-1">👍 Liked</p>
                    <p className="text-sm text-black/70">{item.liked}</p>
                  </div>
                )}
                {item.improve && (
                  <div>
                    <p className="text-[10px] font-semibold text-black/40 uppercase tracking-wider mb-1">💡 Would Change / Add</p>
                    <p className="text-sm text-black/70">{item.improve}</p>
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