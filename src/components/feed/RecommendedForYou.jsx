import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { Sparkles, Briefcase, Calendar, ArrowRight } from "lucide-react";

function timeShort(date) {
  return new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function RecommendedForYou({ user }) {
  const [recs, setRecs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rsvpedIds, setRsvpedIds] = useState(new Set());

  useEffect(() => {
    if (!user) return;
    base44.functions.invoke("getRecommendations", {})
      .then(res => {
        setRecs(res.data?.recommendations || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [user]);

  const handleRsvp = async (e, event) => {
    e.preventDefault();
    // RSVPs are created server-side; events with ticket types need one chosen on the event page.
    const res = await base44.functions.invoke("rsvpEvent", { event_id: event.id, status: "going" });
    if (res.data?.ok) setRsvpedIds(prev => new Set([...prev, event.id]));
  };

  if (loading) {
    return (
      <div className="border border-black/8 rounded-2xl overflow-hidden mb-10">
        <div className="bg-black px-6 py-4 flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#bffa30]" />
          <span className="text-[10px] font-black tracking-[0.25em] text-white/70">RECOMMENDED FOR YOU</span>
          <span className="ml-auto text-[10px] text-white/30 animate-pulse">Analyzing your profile…</span>
        </div>
        <div className="divide-y divide-black/5">
          {[1, 2, 3].map(i => (
            <div key={i} className="px-6 py-4 animate-pulse flex gap-4">
              <div className="w-8 h-8 bg-black/5 rounded-lg shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3 bg-black/5 rounded w-2/3" />
                <div className="h-2 bg-black/5 rounded w-1/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (recs.length === 0) return null;

  return (
    <div className="border border-black/8 rounded-2xl overflow-hidden mb-10">
      {/* Header */}
      <div className="bg-black px-6 py-4 flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-[#bffa30]" />
        <span className="text-[10px] font-black tracking-[0.25em] text-white/70">RECOMMENDED FOR YOU</span>
        <span className="ml-auto text-[10px] text-white/40">Based on your profile & skills</span>
      </div>

      {/* Rec items */}
      <div className="divide-y divide-black/5 bg-white">
        {recs.map((item, idx) => {
          const isJob = item._type === "job";
          const isEvent = item._type === "event";
          const link = isJob ? `/JobDetail?id=${item.id}` : `/EventDetail?id=${item.id}`;
          const Icon = isJob ? Briefcase : Calendar;
          const accentColor = isJob ? "#12ccf7" : "#000000";

          return (
            <div key={item.id} className="px-6 py-4 hover:bg-black/[0.01] transition-colors group">
              <div className="flex items-start gap-4">
                {/* Index + icon */}
                <div className="shrink-0 flex flex-col items-center gap-1 pt-0.5">
                  <span className="text-[10px] font-black text-black/20">0{idx + 1}</span>
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: `${accentColor}18` }}>
                    <Icon className="w-3.5 h-3.5" style={{ color: accentColor }} />
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <Link to={link}>
                        <p className="font-bold text-sm leading-snug hover:underline">{item.title}</p>
                      </Link>
                      <p className="text-xs text-black/40 mt-0.5">
                        {item.org_name || item.org_id || ""}
                        {isJob && item.location && ` · ${item.location}`}
                        {isEvent && item.start_datetime && ` · ${timeShort(item.start_datetime)}`}
                        {isEvent && item.location_type === "virtual" && " · Virtual"}
                      </p>
                    </div>

                    {/* Action */}
                    <div className="shrink-0">
                      {isEvent && (
                        rsvpedIds.has(item.id)
                          ? <span className="text-[11px] text-green-600 font-semibold">✓ Going</span>
                          : <button
                              onClick={(e) => handleRsvp(e, item)}
                              className="text-[11px] font-black px-3 py-1.5 rounded-full text-white transition-opacity hover:opacity-80"
                              style={{ background: accentColor }}
                            >
                              RSVP
                            </button>
                      )}
                      {isJob && (
                        <Link to={link}>
                          <button className="text-[11px] font-black px-3 py-1.5 rounded-full text-white transition-opacity hover:opacity-80" style={{ background: accentColor }}>
                            Apply
                          </button>
                        </Link>
                      )}
                    </div>
                  </div>

                  {/* Match reason pill */}
                  <div className="mt-2 flex items-center gap-1.5">
                    <Sparkles className="w-3 h-3 shrink-0" style={{ color: accentColor }} />
                    <p className="text-[11px] italic" style={{ color: accentColor === "#12ccf7" ? "#0a8fb0" : "#a0007a" }}>
                      {item._match_reason}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="border-t border-black/5 bg-black/[0.01] px-6 py-3 flex items-center justify-between">
        <span className="text-[10px] text-black/30">Refreshes each time you visit</span>
        <Link to="/Jobs" className="text-[11px] font-bold text-black/40 hover:text-black flex items-center gap-1">
          Browse all jobs <ArrowRight className="w-3 h-3" />
        </Link>
      </div>
    </div>
  );
}