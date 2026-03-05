import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { MessageCircle, ChevronDown, ChevronUp, Plus, Send, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";

const CATEGORIES = [
  { value: "all", label: "All Topics" },
  { value: "hiring", label: "Hiring" },
  { value: "strategy", label: "Strategy" },
  { value: "tech", label: "Tech & Software" },
  { value: "fundraising", label: "Fundraising" },
  { value: "field", label: "Field & Organizing" },
  { value: "general", label: "General" },
];

export default function QABoard({ user, search }) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [showAskForm, setShowAskForm] = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [newQ, setNewQ] = useState({ question: "", body: "", category: "general", tags: "" });
  const qc = useQueryClient();

  const { data: questions = [], isLoading } = useQuery({
    queryKey: ["qa-questions"],
    queryFn: () => base44.entities.QA.list("-created_date", 100),
  });

  const createQ = useMutation({
    mutationFn: (data) => base44.entities.QA.create(data),
    onSuccess: () => { qc.invalidateQueries(["qa-questions"]); setShowAskForm(false); setNewQ({ question: "", body: "", category: "general", tags: "" }); },
  });

  const filtered = questions.filter((q) => {
    const matchCat = activeCategory === "all" || q.category === activeCategory;
    const matchSearch = !search || q.question?.toLowerCase().includes(search.toLowerCase()) || q.body?.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleAsk = (e) => {
    e.preventDefault();
    if (!user) { base44.auth.redirectToLogin(); return; }
    createQ.mutate({
      question: newQ.question,
      body: newQ.body,
      category: newQ.category,
      tags: newQ.tags ? newQ.tags.split(",").map(t => t.trim()).filter(Boolean) : [],
      author_name: user.full_name,
      author_email: user.email,
      status: "open",
      answer_count: 0,
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-black uppercase tracking-tight">Give & Get Advice</h2>
          <p className="text-sm text-black/40 mt-0.5">Ask a question or share your expertise with the community.</p>
        </div>
        <Button
          onClick={() => { if (!user) { base44.auth.redirectToLogin(); return; } setShowAskForm(!showAskForm); }}
          className="bg-black text-white hover:bg-black/80 rounded-full text-xs font-bold uppercase tracking-wider gap-2"
        >
          <Plus className="w-3.5 h-3.5" /> Ask a Question
        </Button>
      </div>

      {/* Ask form */}
      {showAskForm && (
        <form onSubmit={handleAsk} className="mb-8 p-6 border-2 border-[#12ccf7]/30 rounded-xl bg-[#12ccf7]/5">
          <p className="text-xs font-bold uppercase tracking-wider text-black/40 mb-4">Your Question</p>
          <input
            required
            value={newQ.question}
            onChange={(e) => setNewQ({ ...newQ, question: e.target.value })}
            placeholder="What do you want to know? Be specific."
            className="w-full border border-black/10 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-black/30 mb-3"
          />
          <textarea
            value={newQ.body}
            onChange={(e) => setNewQ({ ...newQ, body: e.target.value })}
            placeholder="Add more context (optional)"
            rows={3}
            className="w-full border border-black/10 rounded-lg px-4 py-3 text-sm focus:outline-none focus:border-black/30 mb-3 resize-none"
          />
          <div className="flex gap-3 flex-wrap">
            <select
              value={newQ.category}
              onChange={(e) => setNewQ({ ...newQ, category: e.target.value })}
              className="border border-black/10 rounded-lg px-3 py-2 text-xs font-medium focus:outline-none"
            >
              {CATEGORIES.filter(c => c.value !== "all").map(c => (
                <option key={c.value} value={c.value}>{c.label}</option>
              ))}
            </select>
            <input
              value={newQ.tags}
              onChange={(e) => setNewQ({ ...newQ, tags: e.target.value })}
              placeholder="Tags (comma separated)"
              className="flex-1 min-w-[150px] border border-black/10 rounded-lg px-3 py-2 text-xs focus:outline-none"
            />
            <Button type="submit" disabled={createQ.isPending} className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full text-xs font-bold uppercase tracking-wider gap-2">
              <Send className="w-3 h-3" /> Post Question
            </Button>
            <Button type="button" variant="ghost" onClick={() => setShowAskForm(false)} className="text-xs text-black/40">
              Cancel
            </Button>
          </div>
        </form>
      )}

      {/* Category filter */}
      <div className="flex flex-wrap gap-2 mb-6">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setActiveCategory(cat.value)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-colors ${
              activeCategory === cat.value ? "bg-black text-white" : "bg-black/5 text-black/50 hover:bg-black/10"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => <div key={i} className="h-20 bg-black/5 rounded-xl animate-pulse" />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 text-black/30">
          <MessageCircle className="w-10 h-10 mx-auto mb-3 opacity-30" />
          <p className="font-semibold">No questions yet</p>
          <p className="text-sm mt-1">Be the first to ask one!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((q) => (
            <QuestionCard
              key={q.id}
              question={q}
              user={user}
              expanded={expandedId === q.id}
              onToggle={() => setExpandedId(expandedId === q.id ? null : q.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function QuestionCard({ question, user, expanded, onToggle }) {
  const [answerText, setAnswerText] = useState("");
  const qc = useQueryClient();

  const { data: answers = [] } = useQuery({
    queryKey: ["qa-answers", question.id],
    queryFn: () => base44.entities.QAAnswer.filter({ qa_id: question.id }, "-created_date", 50),
    enabled: expanded,
  });

  const postAnswer = useMutation({
    mutationFn: (data) => base44.entities.QAAnswer.create(data),
    onSuccess: () => { qc.invalidateQueries(["qa-answers", question.id]); setAnswerText(""); },
  });

  const handleAnswer = (e) => {
    e.preventDefault();
    if (!user) { base44.auth.redirectToLogin(); return; }
    postAnswer.mutate({
      qa_id: question.id,
      body: answerText,
      author_name: user.full_name,
      author_email: user.email,
      is_accepted: false,
      helpful_count: 0,
    });
  };

  const timeAgo = question.created_date
    ? formatDistanceToNow(new Date(question.created_date), { addSuffix: true })
    : "";

  return (
    <div className="border border-black/8 rounded-xl overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full text-left px-5 py-4 hover:bg-black/[0.02] transition-colors flex items-start gap-3"
      >
        <MessageCircle className="w-4 h-4 mt-0.5 text-[#12ccf7] shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-sm leading-snug">{question.question}</p>
          <div className="flex items-center gap-3 mt-1 flex-wrap">
            {question.category && (
              <span className="text-[10px] font-bold uppercase tracking-wider text-black/30">{question.category}</span>
            )}
            <span className="text-[10px] text-black/30">{question.author_name}</span>
            <span className="text-[10px] text-black/30">{timeAgo}</span>
            {question.answer_count > 0 && (
              <span className="text-[10px] font-bold text-[#12ccf7]">{question.answer_count} answer{question.answer_count !== 1 ? "s" : ""}</span>
            )}
          </div>
        </div>
        {expanded ? <ChevronUp className="w-4 h-4 text-black/30 shrink-0 mt-0.5" /> : <ChevronDown className="w-4 h-4 text-black/30 shrink-0 mt-0.5" />}
      </button>

      {expanded && (
        <div className="border-t border-black/5 bg-black/[0.01] px-5 py-4">
          {question.body && <p className="text-sm text-black/60 mb-4 leading-relaxed">{question.body}</p>}

          {/* Answers */}
          {answers.length > 0 && (
            <div className="space-y-3 mb-4">
              {answers.map((ans) => (
                <div key={ans.id} className="bg-white border border-black/8 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    {ans.is_accepted && <CheckCircle2 className="w-4 h-4 text-green-500" />}
                    <span className="text-xs font-bold">{ans.author_name}</span>
                    <span className="text-[10px] text-black/30">
                      {ans.created_date ? formatDistanceToNow(new Date(ans.created_date), { addSuffix: true }) : ""}
                    </span>
                  </div>
                  <p className="text-sm text-black/70 leading-relaxed">{ans.body}</p>
                </div>
              ))}
            </div>
          )}

          {/* Answer form */}
          <form onSubmit={handleAnswer} className="flex gap-2">
            <input
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              placeholder={user ? "Share your answer or advice..." : "Sign in to answer"}
              disabled={!user}
              className="flex-1 border border-black/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-black/30 disabled:opacity-50"
            />
            <Button
              type="submit"
              disabled={!answerText.trim() || postAnswer.isPending}
              className="bg-black text-white rounded-full text-xs font-bold gap-1.5 px-4"
            >
              <Send className="w-3 h-3" /> Post
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}