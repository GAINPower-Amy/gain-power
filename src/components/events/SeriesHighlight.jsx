import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import moment from "moment";
import { Sparkles, ArrowRight } from "lucide-react";
import { publicList } from "@/lib/publicContent";
import { programSlug, programUrl } from "@/lib/program";
import { withLocalZone } from "@/lib/timeZone";

/**
 * Highlighted banner for a single event series (program) on the Events page.
 * Pulls every published event in the series and links to its series page.
 */
export default function SeriesHighlight({ programName, blurb }) {
  const slug = programSlug(programName);

  const { data: events = [] } = useQuery({
    queryKey: ["series-highlight", slug],
    queryFn: () => publicList("Event", { program_slug: slug }, "start_time", 100),
    enabled: !!slug,
    staleTime: 1000 * 60 * 5,
  });

  const next = useMemo(() => {
    const now = new Date();
    return [...events]
      .filter((e) => new Date(e.end_time || e.start_time) >= now)
      .sort((a, b) => new Date(a.start_time) - new Date(b.start_time))[0];
  }, [events]);

  if (!events.length) return null;

  return (
    <section className="mb-8">
      <div className="rounded-2xl bg-black text-white p-6 sm:p-8">
        <span className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-[#12ccf7]">
          <Sparkles className="w-3.5 h-3.5" /> Featured series
        </span>
        <h2 className="mt-3 text-2xl sm:text-3xl font-black tracking-tight leading-tight">
          {programName}
        </h2>
        {blurb && <p className="mt-2 text-sm text-white/60 max-w-2xl">{blurb}</p>}

        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
          <Link
            to={programUrl(slug)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#12ccf7] text-black text-sm font-bold hover:bg-[#12ccf7]/90 transition-colors"
          >
            Explore the series <ArrowRight className="w-4 h-4" />
          </Link>
          {next ? (
            <p className="text-xs text-white/50">
              {events.length} session{events.length !== 1 ? "s" : ""} · Next{" "}
              <span className="text-white/80 font-semibold">
                {moment(next.start_time).format("ddd, MMM D")} at{" "}
                {withLocalZone(moment(next.start_time).format("LT"), next.start_time)}
              </span>
            </p>
          ) : (
            <p className="text-xs text-white/50">
              {events.length} session{events.length !== 1 ? "s" : ""} in this series
            </p>
          )}
        </div>
      </div>
    </section>
  );
}