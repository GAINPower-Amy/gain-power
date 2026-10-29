import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { ExternalLink, Video, MapPin, CalendarDays } from "lucide-react";
import moment from "moment";
import { withLocalZone } from "@/lib/timeZone";

// Pulls upcoming partner events (e.g. NDTC trainings) from Mobilize and shows
// them as an external feed alongside GAIN's own events. Filtrable instances could
// reuse this by passing organization_ids in the invoke payload.
export default function MobilizeEventsFeed({ search = "", locType = "all", stateCode = "all", stateName = "" }) {
  const { data, isLoading } = useQuery({
    queryKey: ["mobilize-events"],
    queryFn: async () => {
      const res = await base44.functions.invoke("fetchMobilizeEvents", {});
      // SDK invoke may return either an axios-like {data: payload} wrapper or the
      // payload ({ok, events, sources}) directly depending on auth context. Unwrap
      // safely so the feed always receives the normalized events object.
      return res?.data ?? res;
    },
    staleTime: 1000 * 60 * 10,
  });

  let events = data?.events || [];

  const q = search.trim().toLowerCase();
  if (q) {
    events = events.filter((ev) =>
      (ev.title || "").toLowerCase().includes(q) ||
      (ev.organizer || "").toLowerCase().includes(q) ||
      (ev.location || "").toLowerCase().includes(q)
    );
  }
  if (locType === "virtual") events = events.filter((ev) => ev.is_virtual);
  else if (locType === "in_person") events = events.filter((ev) => !ev.is_virtual);
  if (stateCode !== "all" && stateName) {
    const needles = [stateCode.toLowerCase(), stateName.toLowerCase()];
    events = events.filter((ev) => {
      const loc = (ev.location || "").toLowerCase();
      return needles.some((n) => loc.includes(n));
    });
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        {Array(3).fill(0).map((_, i) => (
          <div key={i} className="h-24 bg-black/[0.02] border border-black/8 rounded-xl animate-pulse" />
        ))}
      </div>
    );
  }

  if (!data?.ok || events.length === 0) return null;

  const sourceNames = (data?.sources || []).map((s) => s.name).filter(Boolean).join(" · ");

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <h2 className="text-lg font-bold tracking-tight">Partner Events &amp; Actions</h2>
        {sourceNames && (
          <span className="text-[10px] font-semibold uppercase tracking-wider text-black/40">
            Via Mobilize · {sourceNames}
          </span>
        )}
      </div>
      <p className="text-sm text-black/50 mb-5">
        Upcoming trainings, actions, and events from partner organizations. Registration opens on Mobilize.
      </p>
      <div className="space-y-3">
        {events.map((ev) => {
          const when = ev.start_time
            ? withLocalZone(moment(ev.start_time).format("ddd, MMM D · LT"), ev.start_time)
            : "See details";
          return (
            <a
              key={ev.id}
              href={ev.url || "#"}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex gap-4 border border-black/10 rounded-2xl p-3 hover:border-black/30 hover:shadow-sm transition-all bg-white"
            >
              <div className="w-24 h-24 rounded-xl overflow-hidden bg-black/5 shrink-0">
                {ev.image_url ? (
                  <img src={ev.image_url} alt={ev.title} className="w-full h-full object-cover" loading="lazy" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <CalendarDays className="w-7 h-7 text-black/20" />
                  </div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-sm leading-snug line-clamp-2 group-hover:text-[#144fd9] transition-colors">
                    {ev.title}
                  </h3>
                  <ExternalLink className="w-4 h-4 text-black/30 shrink-0 mt-0.5" />
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs text-black/55">
                  <span className="font-medium">{when}</span>
                  {ev.is_virtual ? (
                    <span className="inline-flex items-center gap-1 text-[#144fd9]"><Video className="w-3 h-3" /> Virtual</span>
                  ) : (
                    ev.location && <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" /> {ev.location}</span>
                  )}
                </div>
                {ev.organizer && (
                  <span className="inline-block mt-2 text-[10px] font-semibold uppercase tracking-wider text-black/40">
                    {ev.organizer}
                  </span>
                )}
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}