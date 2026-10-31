import React, { useMemo } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Layers } from "lucide-react";
import { publicList } from "@/lib/publicContent";
import { programFromSlug } from "@/lib/program";
import EventCard from "@/components/shared/EventCard";
import PageMeta from "@/components/shared/PageMeta";
import TalentTransitionShell, {
  PROGRAM_URL,
} from "@/components/talent/TalentTransitionShell";

// The 2026 Post-Election series carries its own intro copy on both the events
// page and its program page.
const SERIES_SLUG = "2026-post-election-training-series-in-partnership-with-dnc-arena";
const SERIES_BLURB =
  "GAIN Power, Arena, and the DNC are excited to offer a free 14-part Post-Election training series that aims to connect 2026 campaign staff with new career opportunities. This includes skill-building workshops, job search support, and networking opportunities.";
const SERIES_PARTNER_BANNER =
  "https://media.base44.com/images/public/698df6f8e4033c78a98bc691/44c50ef06_image.png";
// Real campaign photography, screened back behind the series page text.
// Add more photos here: the first fills the header band, the second becomes the strip below.
const CAMPAIGN_PHOTOS = [
  "https://media.base44.com/images/public/698df6f8e4033c78a98bc691/e0fa330a4_image.png",
];

export default function ProgramEvents() {
  const { slug: slugParam } = useParams();
  const { pathname } = useLocation();
  // The series has its own route without a :slug param, so fall back to the URL.
  const slug = slugParam || pathname.replace(/^\/program\//, "").split("/")[0];
  const inSeries = slug === SERIES_SLUG;

  // The series lives inside the Talent in Transition experience, which uses its
  // own dark theme instead of the light site chrome.
  const tone = inSeries
    ? {
        faint: "text-white/50",
        muted: "text-white/60",
        body: "text-white/75",
        back: "text-white/50 hover:text-white",
        dash: "border-white/25",
        icon: "text-white/25",
        skeleton: "bg-white/10",
        heading: "text-white",
      }
    : {
        faint: "text-black/40",
        muted: "text-black/50",
        body: "text-black/70",
        back: "text-black/40 hover:text-black",
        dash: "border-black/15",
        icon: "text-black/10",
        skeleton: "bg-black/5",
        heading: "text-black",
      };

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

  const intro = (
    <>
      <Link
        to="/events"
        className={`inline-flex items-center gap-1.5 text-sm mb-6 ${tone.back}`}
      >
        <ArrowLeft className="w-4 h-4" /> All events
      </Link>

      {/* The series page sits under the Post-Election Programs header, so it only
          needs a compact title instead of a second giant program headline. */}
      {inSeries ? (
        <div>
          <h1 className={`text-lg sm:text-xl font-bold tracking-tight ${tone.heading}`}>
            Events
          </h1>
          <p className={`text-sm mt-1 ${tone.muted}`}>
            {isLoading
              ? "Loading events…"
              : `${events.length} event${events.length === 1 ? "" : "s"} in this program`}
          </p>
        </div>
      ) : (
        <div className="flex items-start gap-3 mb-8">
          <div className="w-11 h-11 rounded-xl bg-[#12ccf7] border-2 border-black flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5 text-black" />
          </div>
          <div>
            <p className={`text-[11px] font-bold uppercase tracking-[0.18em] ${tone.faint}`}>
              Program
            </p>
            <h1 className={`text-2xl sm:text-3xl font-bold tracking-tight ${tone.heading}`}>
              {programName}
            </h1>
            <p className={`text-sm mt-1 ${tone.muted}`}>
              {isLoading
                ? "Loading events…"
                : `${events.length} event${events.length === 1 ? "" : "s"} in this program`}
            </p>
          </div>
        </div>
      )}
    </>
  );

  const body = (
    <>
      <PageMeta
        title={programName}
        description={`All events in the ${programName} program.`}
      />
      {inSeries ? (
        <div className="tt-photo-band">
          <span
            className="tt-photo-band-img"
            style={{ backgroundImage: `url(${CAMPAIGN_PHOTOS[0]})` }}
            aria-hidden="true"
          />
          <div className="tt-photo-band-inner">{intro}</div>
        </div>
      ) : (
        intro
      )}

      {inSeries && (
        <>
          <img
            src={SERIES_PARTNER_BANNER}
            alt="In partnership: the Democratic National Committee, Arena, and GAIN Power"
            className="w-full rounded-xl border border-white/15 mb-6"
          />
          <p className={`text-sm sm:text-base leading-relaxed mb-8 ${tone.body}`}>
            {SERIES_BLURB}
          </p>
        </>
      )}

      {inSeries && CAMPAIGN_PHOTOS.length > 1 && (
        <div className="tt-photo-strips">
          {CAMPAIGN_PHOTOS.slice(1).map((photo) => (
            <div className="tt-photo-strip" key={photo}>
              <span
                className="tt-photo-strip-img"
                style={{ backgroundImage: `url(${photo})` }}
                aria-hidden="true"
              />
            </div>
          ))}
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`h-28 rounded-xl animate-pulse ${tone.skeleton}`} />
          ))}
        </div>
      ) : events.length === 0 ? (
        <div className={`border border-dashed rounded-2xl p-12 text-center ${tone.dash}`}>
          <Layers className={`w-10 h-10 mx-auto ${tone.icon}`} />
          <p className={`mt-4 font-semibold ${tone.heading}`}>
            No published events in this program yet.
          </p>
          <p className={`text-sm mt-1 ${tone.muted}`}>
            Events appear here once they're published with “{programName}” as their program.
          </p>
        </div>
      ) : (
        <div className="space-y-10">
          {upcoming.length > 0 && (
            <section>
              <h2 className={`text-xs font-bold uppercase tracking-[0.18em] mb-3 ${tone.faint}`}>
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
              <h2 className={`text-xs font-bold uppercase tracking-[0.18em] mb-3 ${tone.faint}`}>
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
    </>
  );

  if (inSeries) {
    // Inside gainpower.org, but framed for campaign professionals rather than
    // as the Talent in Transition resource center.
    return (
      <TalentTransitionShell
        activeSection="events"
        title="Post-Election Programs"
        tagline="for Campaign Professionals"
        homeTo={PROGRAM_URL}
        footerTitle="Post-Election Programs"
      >
        {body}
      </TalentTransitionShell>
    );
  }

  return <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">{body}</div>;
}