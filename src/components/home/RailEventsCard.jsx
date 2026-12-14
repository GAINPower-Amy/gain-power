import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import moment from "moment";
import { base44 } from "@/api/base44Client";
import { Calendar } from "lucide-react";

/**
 * Rail card: the next three published events that have not started yet.
 */
export default function RailEventsCard() {
  const { data: events = [] } = useQuery({
    queryKey: ["rail-upcoming-events"],
    queryFn: async () => {
      const page = await base44.entities.Event.filter(
        { status: "published", start_time: { $gte: new Date().toISOString() } },
        { sort: "start_time", limit: 3 }
      );
      return page.items || page;
    },
  });

  if (!events.length) return null;

  return (
    <div className="rounded-xl border border-black/10 bg-white overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-black/10">
        <Calendar className="w-4 h-4 text-black/50" />
        <h3 className="text-xs font-bold tracking-[0.15em] uppercase text-black/60">Upcoming Events</h3>
        <Link to="/events" className="ml-auto text-[11px] font-semibold text-black/60 hover:text-black hover:underline">
          All
        </Link>
      </div>

      <ul>
        {events.map((event) => (
          <li key={event.id} className="border-b border-black/5 last:border-0">
            <Link
              to={`/event/${event.slug || event.id}`}
              className="group block px-4 py-3 hover:bg-black/[0.025] transition-colors"
            >
              <p className="text-[13px] font-semibold leading-snug text-black/85 line-clamp-2 group-hover:text-black">
                {event.title}
              </p>
              <p className="mt-1 text-[11px] text-black/40">
                {event.start_time ? moment(event.start_time).format("ddd, MMM D · h:mm A") : ""}
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}