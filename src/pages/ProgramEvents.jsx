import React, { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Layers } from "lucide-react";
import { publicList } from "@/lib/publicContent";
import { programFromSlug } from "@/lib/program";
import EventCard from "@/components/shared/EventCard";
import PageMeta from "@/components/shared/PageMeta";

// The 2026 Post-Election series carries its own intro copy on both the events
// page and its program page.
const SERIES_SLUG = "2026-post-election-training-series-in-partnership-with-dnc-arena";
const SERIES_BLURB =
  "GAIN Power, Arena, and the DNC are excited to offer a free 14-part Post-Election training series that aims to connect 2026 campaign staff with new career opportunities. This includes skill-building workshops, job search support, and networking opportunities.";
const SERIES_PARTNER_BANNER =
  "https://media.base44.com/images/public/698df6f8e4033c78a98bc691/44c50ef06_image.png";

export default function ProgramEvents() {
  const { slug } = useParams();

  const { data: events = [], isLoading } = useQuery({
    queryKey: ["program-events", slug],
    queryFn: () => publicList("Event", { program_slug: slug }, "start_time", 100),
    enabled: !!slug,
  });

  // Resolve hosting organizations so cards show the real host.
  const orgIds = useMemo(
    () => Array.from(new Set(events.map((e) => e.org_id).filter(Boolean))),
    [events]
  );

  const { data: orgById = {} } = useQuery({
    queryKey: ["program-orgs", orgIds.join(",")],
    queryFn: async () => {
      const orgs = await publicList("Organization", { id: { $in: orgIds } }, null, 100);
      return Object.fromEntries(orgs.map((o) => [o.id, o]));
    },
    enabled: orgIds.length > 0,
  });

  const { upcoming, past, programName } = useMemo(() => {
    const now = new Date();
    const sorted = [...events].sort(
      (a, b) => new Date(a.start_time) - new Date(b.start_time)
    );
    return {
      programName:
        events.find((e) => e.program)?.program || programFromSlug(slug),
      upcoming: sorted.filter(
        (e) => new Date(e.end_time || e.start_time) >= now
      ),
      past: sorted
        .filter((e) => new Date(e.end_time || e.start_time) < now)
        .reverse(),
    };
  }, [events, slug]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <PageMeta
        title={programName}
        description={`All events in the ${programName} program.`}
      />
      <Link
        to="/events"
        className="inline-flex items-center gap-1.5 text-sm text-black/40 hover:text-black mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> All events
      </Link>

      <div className="flex items-start gap-3 mb-8">
        <div className="w-11 h-11 rounded-xl bg-[#12ccf7] border-2 border-black flex items-center justify-center shrink-0">
          <Layers className="w-5 h-5 text-black" />
        </div>
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-black/40">
            Program
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {programName}
          </h1>
          <p className="text-sm text-black/50 mt-1">
            {isLoading
              ? "Loading events…"
              : `${events.length} event${events.length === 1 ? "" : "s"} in this program`}
          </p>
        </div>
      </div>

      {slug === SERIES_SLUG && (
        <>
          <img
            src={SERIES_PARTNER_BANNER}
            alt="In partnership: the Democratic National Committee, Arena, and GAIN Power"
            className="w-full rounded-xl border border-black/10 mb-6"
          />
          <p className="text-sm sm:text-base text-black/70 leading-relaxed mb-8">
            {SERIES_BLURB}
          </p>
        </>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 bg-black/5 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className="border border-dashed border-black/15 rounded-2xl p-12 text-center">
          <Layers className="w-10 h-10 text-black/10 mx-auto" />
          <p className="mt-4 font-semibold">No published events in this program yet.</p>
          <p className="text-sm text-black/50 mt-1">
            Events appear here once they're published with “{programName}” as their program.
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {upcoming.length > 0 && (
            <section>
              <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-black/40 mb-3">
                Upcoming · {upcoming.length}
              </h2>
              <div className="space-y-3">
                {upcoming.map((ev) => (
                  <EventCard
                    key={ev.id}
                    event={ev}
                    hostOrg={ev.org_id ? orgById[ev.org_id] : undefined}
                  />
                ))}
              </div>
            </section>
          )}

          {past.length > 0 && (
            <section>
              <h2 className="text-xs font-bold uppercase tracking-[0.18em] text-black/40 mb-3">
                Past · {past.length}
              </h2>
              <div className="space-y-3 opacity-80">
                {past.map((ev) => (
                  <EventCard
                    key={ev.id}
                    event={ev}
                    hostOrg={ev.org_id ? orgById[ev.org_id] : undefined}
                  />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}