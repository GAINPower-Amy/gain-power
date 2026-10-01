import React, { useEffect, useState } from "react";
import { Link, Navigate, useLocation, useParams } from "react-router-dom";
import { ChevronDown, ChevronRight, ArrowRight } from "lucide-react";
import QuickAccessBar from "@/components/shared/QuickAccessBar";
import { HELP_GROUPS, HELP_TOPICS, getTopic } from "@/data/helpContent";
import { getHelpIcon } from "@/components/help/helpIcons";

function Question({ item, open, onToggle }) {
  const panelId = `a-${item.id}`;
  return (
    <div id={`q-${item.id}`} className="border-b border-black/8 last:border-0 scroll-mt-24">
      <h2>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={panelId}
          className="w-full text-left py-5 flex items-start justify-between gap-4 hover:text-[#144fd9] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#144fd9] rounded-md transition-colors group"
        >
          <span className="font-semibold text-base leading-relaxed">{item.q}</span>
          <ChevronDown
            aria-hidden="true"
            className={`w-5 h-5 shrink-0 mt-1 transition-transform text-black/30 group-hover:text-[#144fd9] ${open ? "rotate-180" : ""}`}
          />
        </button>
      </h2>
      {open && (
        <div id={panelId} className="pb-6 pr-8 text-sm text-black/70 leading-relaxed">
          {item.a}
        </div>
      )}
    </div>
  );
}

export default function HelpTopic() {
  const { topicId } = useParams();
  const { hash } = useLocation();
  const topic = getTopic(topicId);
  const [openIds, setOpenIds] = useState(() => new Set());

  // Page title (restored on leave).
  useEffect(() => {
    if (!topic) return undefined;
    const previous = document.title;
    document.title = `${topic.label} · Help Center · GAIN Power`;
    return () => {
      document.title = previous;
    };
  }, [topic]);

  // Open + scroll to a question named in the URL hash. The hash is untrusted:
  // it is only ever compared against known question ids, never used as a selector.
  useEffect(() => {
    if (!topic) return;
    let id = "";
    try {
      id = decodeURIComponent((hash || "").replace(/^#/, ""));
    } catch {
      id = "";
    }
    if (!id || !topic.questions.some((q) => q.id === id)) {
      setOpenIds(new Set());
      window.scrollTo({ top: 0 });
      return;
    }
    setOpenIds(new Set([id]));
    const t = setTimeout(() => {
      const el = document.getElementById(`q-${id}`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 50);
    return () => clearTimeout(t);
  }, [hash, topic]);

  // /HelpTopic with no topic (auto-registered page route) -> back to the hub.
  if (!topicId) return <Navigate to="/Help" replace />;

  if (!topic) {
    return (
      <div className="min-h-screen bg-white">
        <div className="max-w-2xl mx-auto px-4 py-24 text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-3">Help Center</p>
          <h1 className="text-3xl font-bold mb-3">We couldn't find that help topic</h1>
          <p className="text-black/60 mb-8 text-sm">The link may be out of date. Browse all topics or search the Help Center.</p>
          <Link
            to="/Help"
            className="inline-flex items-center gap-2 bg-black text-white font-semibold px-6 py-3 rounded-full text-sm hover:bg-black/85 transition-colors"
          >
            Back to Help Center
          </Link>
        </div>
        <QuickAccessBar />
      </div>
    );
  }

  const Icon = getHelpIcon(topic.icon);
  const group = HELP_GROUPS.find((g) => g.id === topic.group);
  const related = HELP_TOPICS.filter((t) => t.slug !== topic.slug && t.group === topic.group);
  const moreTopics = related.length > 0 ? related : HELP_TOPICS.filter((t) => t.slug !== topic.slug).slice(0, 3);

  const toggle = (id) => {
    setOpenIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-white">
      <div className="bg-black text-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-white/50 mb-6">
            <Link to="/Help" className="hover:text-white transition-colors">Help Center</Link>
            <ChevronRight className="w-3 h-3" aria-hidden="true" />
            <span className="text-white/80">{topic.label}</span>
          </nav>
          <div className="flex items-start gap-4">
            <div
              className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
              style={{ backgroundColor: topic.color }}
            >
              <Icon className="w-6 h-6" style={{ color: topic.textColor || "#fff" }} aria-hidden="true" />
            </div>
            <div>
              {group && (
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 mb-1">{group.label}</p>
              )}
              <h1 className="text-3xl md:text-4xl font-bold">{topic.label}</h1>
              <p className="text-white/60 mt-2 text-sm leading-relaxed">{topic.summary}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
        <div className="border border-black/8 rounded-2xl px-6">
          {topic.questions.map((item) => (
            <Question key={item.id} item={item} open={openIds.has(item.id)} onToggle={() => toggle(item.id)} />
          ))}
        </div>

        {moreTopics.length > 0 && (
          <div className="mt-12">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-4 border-b-2 border-black pb-3">
              Related topics
            </p>
            <div className="grid sm:grid-cols-2 gap-4">
              {moreTopics.map((t) => {
                const TIcon = getHelpIcon(t.icon);
                return (
                  <Link
                    key={t.slug}
                    to={`/Help/${t.slug}`}
                    className="group border border-black/8 rounded-2xl p-5 hover:shadow-lg transition-shadow flex items-start gap-3"
                  >
                    <div
                      className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0"
                      style={{ backgroundColor: t.color }}
                    >
                      <TIcon className="w-4 h-4" style={{ color: t.textColor || "#fff" }} aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-semibold text-sm group-hover:text-[#144fd9] transition-colors">{t.label}</h3>
                      <p className="text-xs text-black/50 mt-1 leading-relaxed">{t.summary}</p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-12 bg-black text-white rounded-3xl px-8 py-10 text-center">
          <h3 className="text-xl font-bold mb-2">Didn't find your answer?</h3>
          <p className="text-white/60 mb-6 text-sm">Our team is happy to help. Reach out and we'll get back to you.</p>
          <Link
            to="/Contact"
            className="inline-flex items-center gap-2 bg-white text-black font-semibold px-6 py-3 rounded-full text-sm hover:bg-white/90 transition-colors"
          >
            Contact Us <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
      <QuickAccessBar />
    </div>
  );
}
