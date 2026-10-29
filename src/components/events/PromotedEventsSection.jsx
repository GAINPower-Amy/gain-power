import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Sparkles, MapPin, Video, CalendarDays, ArrowRight } from "lucide-react";
import moment from "moment";
import { withLocalZone } from "@/lib/timeZone";

export default function PromotedEventsSection() {
  const { data: promoted = [], isLoading } = useQuery({
    queryKey: ["promoted-events", "gain-only"],
    queryFn: async () => {
      // Surface GAIN's OWN upcoming events only. Partner-hosted events (those linked
      // to an organization) are never featured here — they belong to their own org
      // and to the partner feed, not to a GAIN Power endorsement.
      const res = await base44.entities.Event.filter(
        { status: "published" },
        { sort: "start_time", limit: 24 }
      );
      const rows = Array.isArray(res) ? res : res?.items || [];
      const now = new Date();
      return rows
        .filter((e) => !e.org_id)
        .filter((e) => new Date(e.end_time || e.start_time) >= now)
        .sort(
          (a, b) =>
            (b.promoted ? 1 : 0) - (a.promoted ? 1 : 0) ||
            new Date(a.start_time) - new Date(b.start_time)
        )
        .slice(0, 8);
    },
    staleTime: 1000 * 60 * 5,
  });

  if (isLoading || promoted.length === 0) return null;

  return (
    <section className="mb-10">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold tracking-tight flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#12ccf7]" />
          Promoted Events
        </h2>
        <span className="text-[10px] font-semibold uppercase tracking-wider text-black/40">
          Featured by GAIN Power
        </span>
      </div>

      <div className="flex gap-4 overflow-x-auto pb-3 -mx-1 px-1 snap-x">
        {promoted.map((ev) => {
          const when = ev.start_time
            ? moment(ev.start_time).format("ddd, MMM D")
            : "Date TBA";
          const time = ev.start_time ? withLocalZone(moment(ev.start_time).format("LT"), ev.start_time) : "";
          const isVirtual = ev.event_type === "virtual";
          return (
            <Link
              key={ev.id}
              to={`/event/${ev.slug || ev.id}`}
              className="group shrink-0 w-[300px] snap-start border border-black/10 rounded-2xl overflow-hidden hover:shadow-lg hover:border-black/30 transition-all bg-white"
            >
              <div className="relative h-36 bg-gradient-to-br from-[#12ccf7]/15 to-[#bffa30]/20">
                {ev.featured_image ? (
                  <img
                    src={ev.featured_image}
                    alt={ev.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <CalendarDays className="w-10 h-10 text-black/15" />
                  </div>
                )}
                {ev.promoted && (
                  <span className="absolute top-3 left-3 inline-flex items-center gap-1 bg-[#12ccf7] text-black text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full">
                    <Sparkles className="w-3 h-3" /> Promoted
                  </span>
                )}
              </div>
              <div className="p-4">
                <div className="text-[11px] font-semibold text-[#12ccf7] uppercase tracking-wider mb-1">
                  {when}
                  {time && <span className="text-black/40 ml-2 normal-case font-medium">{time}</span>}
                </div>
                <h3 className="font-bold text-sm leading-snug line-clamp-2 group-hover:text-[#144fd9] transition-colors">
                  {ev.title}
                </h3>
                <div className="flex items-center gap-1 mt-2 text-xs text-black/55">
                  {isVirtual ? (
                    <span className="inline-flex items-center gap-1 text-[#144fd9]">
                      <Video className="w-3 h-3" /> Virtual
                    </span>
                  ) : (
                    ev.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> <span className="line-clamp-1">{ev.location}</span>
                      </span>
                    )
                  )}
                </div>
                <div className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-white bg-black px-3 py-1.5 rounded-full group-hover:bg-[#144fd9] transition-colors">
                  View details <ArrowRight className="w-3 h-3" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}