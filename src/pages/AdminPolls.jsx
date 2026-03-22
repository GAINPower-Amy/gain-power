import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { BarChart2, Plus, Trash2, Lock, Unlock, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

const CONTENT_TYPE_LABELS = { guide: "Guide", training: "Training", general: "General" };

export default function AdminPolls() {
  const [user, setUser] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const navigate = useNavigate();
  const qc = useQueryClient();

  useEffect(() => {
    base44.auth.me().then((me) => {
      if (!me || me.role !== "admin") navigate("/");
      setUser(me);
    }).catch(() => navigate("/"));
  }, []);

  const { data: polls = [], isLoading } = useQuery({
    queryKey: ["admin-polls"],
    queryFn: () => base44.entities.Poll.list("-created_date", 100),
    enabled: !!user,
  });

  const { data: allVotes = [] } = useQuery({
    queryKey: ["admin-all-votes"],
    queryFn: () => base44.entities.PollVote.list("-created_date", 1000),
    enabled: !!user,
  });

  const toggleStatus = useMutation({
    mutationFn: ({ id, status }) => base44.entities.Poll.update(id, { status }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-polls"] }),
  });

  const deletePoll = useMutation({
    mutationFn: (id) => base44.entities.Poll.delete(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin-polls"] }),
  });

  const getVotesForPoll = (pollId) => allVotes.filter((v) => v.poll_id === pollId);

  const getTally = (poll, votes) => {
    const tally = {};
    (poll.options || []).forEach((o) => { tally[o] = 0; });
    votes.forEach((v) => {
      (v.selected_options || []).forEach((o) => { tally[o] = (tally[o] || 0) + 1; });
    });
    return tally;
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-widest text-black/30 mb-1">Admin</p>
          <h1 className="text-3xl font-black uppercase tracking-tight flex items-center gap-3">
            <BarChart2 className="w-7 h-7" /> Community Polls
          </h1>
        </div>
        <Button onClick={() => setShowCreate(true)} className="bg-black text-white rounded-full gap-2">
          <Plus className="w-4 h-4" /> New Poll
        </Button>
      </div>

      {showCreate && <CreatePollForm onClose={() => setShowCreate(false)} onCreated={() => { setShowCreate(false); qc.invalidateQueries({ queryKey: ["admin-polls"] }); }} />}

      {isLoading ? (
        <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="h-32 bg-black/5 rounded-xl animate-pulse" />)}</div>
      ) : polls.length === 0 ? (
        <div className="text-center py-24 text-black/30">
          <BarChart2 className="w-12 h-12 mx-auto mb-3 opacity-30" />
          <p className="font-semibold">No polls yet — create your first one above.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {polls.map((poll) => {
            const votes = getVotesForPoll(poll.id);
            const tally = getTally(poll, votes);
            const total = votes.length;
            const maxCount = Math.max(...Object.values(tally), 1);

            return (
              <div key={poll.id} className="border border-black/8 rounded-2xl overflow-hidden">
                {/* Header */}
                <div className="bg-black/[0.02] px-6 py-4 flex items-start justify-between gap-4 flex-wrap">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[10px] font-black uppercase tracking-widest px-2.5 py-0.5 rounded-full ${
                        poll.status === "active" ? "bg-green-100 text-green-700" : "bg-black/5 text-black/30"
                      }`}>{poll.status}</span>
                      <span className="text-[10px] text-black/30 uppercase tracking-wider">{CONTENT_TYPE_LABELS[poll.content_type] || poll.content_type}</span>
                      {poll.content_title && <span className="text-[10px] text-black/40">· {poll.content_title}</span>}
                    </div>
                    <h3 className="font-bold text-base">{poll.question}</h3>
                    <p className="text-xs text-black/40 mt-0.5">{total} response{total !== 1 ? "s" : ""} · {poll.allow_multiple ? "Multiple choice" : "Single choice"}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleStatus.mutate({ id: poll.id, status: poll.status === "active" ? "closed" : "active" })}
                      className="p-2 rounded-lg border border-black/10 hover:bg-black/5 transition-colors"
                      title={poll.status === "active" ? "Close poll" : "Reopen poll"}
                    >
                      {poll.status === "active" ? <Lock className="w-4 h-4 text-black/40" /> : <Unlock className="w-4 h-4 text-green-600" />}
                    </button>
                    <button
                      onClick={() => { if (confirm("Delete this poll and all its votes?")) deletePoll.mutate(poll.id); }}
                      className="p-2 rounded-lg border border-red-100 hover:bg-red-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                </div>

                {/* Results */}
                <div className="px-6 py-5">
                  {total === 0 ? (
                    <p className="text-sm text-black/30 italic">No votes yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {(poll.options || []).map((opt) => {
                        const count = tally[opt] || 0;
                        const pct = total > 0 ? Math.round((count / total) * 100) : 0;
                        const isTop = count === maxCount && count > 0;
                        return (
                          <div key={opt}>
                            <div className="flex items-center justify-between mb-1.5">
                              <span className={`text-sm font-medium ${isTop ? "text-black" : "text-black/50"}`}>{opt}</span>
                              <span className="text-xs text-black/40">{count} vote{count !== 1 ? "s" : ""} · {pct}%</span>
                            </div>
                            <div className="h-2 bg-black/5 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full transition-all duration-500"
                                style={{ width: `${pct}%`, backgroundColor: isTop ? "#12ccf7" : "#000", opacity: isTop ? 1 : 0.2 }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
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

function CreatePollForm({ onClose, onCreated }) {
  const [form, setForm] = useState({
    question: "", content_type: "guide", content_id: "", content_title: "", allow_multiple: false,
  });
  const [options, setOptions] = useState(["", ""]);
  const [loading, setLoading] = useState(false);

  // Search for content to attach to
  const { data: guides = [] } = useQuery({
    queryKey: ["guides-all"],
    queryFn: () => base44.entities.Guide.filter({ status: "published" }, "-created_date", 100),
    enabled: form.content_type === "guide",
  });
  const { data: trainings = [] } = useQuery({
    queryKey: ["trainings-all"],
    queryFn: () => base44.entities.Training.filter({ status: "published" }, "-created_date", 100),
    enabled: form.content_type === "training",
  });

  const contentList = form.content_type === "guide" ? guides : form.content_type === "training" ? trainings : [];

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleContentSelect = (e) => {
    const id = e.target.value;
    const item = contentList.find((x) => x.id === id);
    set("content_id", id);
    set("content_title", item?.title || "");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const validOptions = options.filter((o) => o.trim());
    await base44.entities.Poll.create({ ...form, options: validOptions, status: "active" });
    onCreated();
  };

  return (
    <div className="border-2 border-black rounded-2xl p-6 mb-8">
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-black text-lg uppercase tracking-tight">Create New Poll</h2>
        <button onClick={onClose}><X className="w-5 h-5 text-black/40 hover:text-black" /></button>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-black/40 mb-1">Poll Question *</label>
          <input required value={form.question} onChange={(e) => set("question", e.target.value)}
            placeholder="e.g. How effective was this training for your work?"
            className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30" />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-black/40 mb-1">Attach to</label>
            <select value={form.content_type} onChange={(e) => { set("content_type", e.target.value); set("content_id", ""); set("content_title", ""); }}
              className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30 bg-white">
              <option value="guide">Guide</option>
              <option value="training">Training</option>
              <option value="general">General (no specific content)</option>
            </select>
          </div>
          {form.content_type !== "general" && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-black/40 mb-1">Select {CONTENT_TYPE_LABELS[form.content_type]}</label>
              <select value={form.content_id} onChange={handleContentSelect}
                className="w-full border border-black/10 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-black/30 bg-white">
                <option value="">— Choose one —</option>
                {contentList.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
              </select>
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-black/40 mb-2">Answer Options *</label>
          <div className="space-y-2">
            {options.map((opt, i) => (
              <div key={i} className="flex gap-2">
                <input value={opt} onChange={(e) => { const o = [...options]; o[i] = e.target.value; setOptions(o); }}
                  placeholder={`Option ${i + 1}`}
                  className="flex-1 border border-black/10 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-black/30" />
                {options.length > 2 && (
                  <button type="button" onClick={() => setOptions(options.filter((_, j) => j !== i))} className="p-2 text-black/30 hover:text-red-500">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
          <button type="button" onClick={() => setOptions([...options, ""])} className="mt-2 text-xs font-semibold text-[#144fd9] hover:underline flex items-center gap-1">
            <Plus className="w-3 h-3" /> Add option
          </button>
        </div>

        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input type="checkbox" checked={form.allow_multiple} onChange={(e) => set("allow_multiple", e.target.checked)} className="rounded" />
          <span className="text-sm text-black/60">Allow selecting multiple options</span>
        </label>

        <div className="flex gap-3 pt-2">
          <Button type="submit" disabled={loading} className="bg-black text-white rounded-full px-6">
            {loading ? "Creating…" : "Create Poll"}
          </Button>
          <Button type="button" variant="outline" onClick={onClose} className="rounded-full px-6">Cancel</Button>
        </div>
      </form>
    </div>
  );
}