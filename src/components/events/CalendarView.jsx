import { useState } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import moment from "moment";

export default function CalendarView({ events }) {
  const [current, setCurrent] = useState(moment().startOf("month"));

  const prev = () => setCurrent(current.clone().subtract(1, "month"));
  const next = () => setCurrent(current.clone().add(1, "month"));

  const startOfGrid = current.clone().startOf("week");
  const endOfGrid = current.clone().endOf("month").endOf("week");

  const days = [];
  let day = startOfGrid.clone();
  while (day.isSameOrBefore(endOfGrid, "day")) {
    days.push(day.clone());
    day.add(1, "day");
  }

  const eventsByDate = {};
  events.forEach((e) => {
    if (!e.start_datetime) return;
    const key = moment(e.start_datetime).format("YYYY-MM-DD");
    if (!eventsByDate[key]) eventsByDate[key] = [];
    eventsByDate[key].push(e);
  });

  const today = moment().format("YYYY-MM-DD");

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold">{current.format("MMMM YYYY")}</h2>
        <div className="flex gap-1">
          <Button variant="ghost" size="icon" className="rounded-full" onClick={prev}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" className="rounded-full text-xs" onClick={() => setCurrent(moment().startOf("month"))}>
            Today
          </Button>
          <Button variant="ghost" size="icon" className="rounded-full" onClick={next}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Day names */}
      <div className="grid grid-cols-7 mb-1">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} className="text-center text-[10px] font-semibold text-black/30 uppercase py-2">{d}</div>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-7 border-l border-t border-black/10">
        {days.map((d) => {
          const key = d.format("YYYY-MM-DD");
          const isToday = key === today;
          const isCurrentMonth = d.month() === current.month();
          const dayEvents = eventsByDate[key] || [];

          return (
            <div
              key={key}
              className={`border-r border-b border-black/10 min-h-[90px] p-1.5 ${!isCurrentMonth ? "bg-black/[0.01]" : "bg-white"}`}
            >
              <div className={`w-6 h-6 flex items-center justify-center rounded-full text-xs font-medium mb-1 ${
                isToday ? "bg-black text-white" : isCurrentMonth ? "text-black" : "text-black/25"
              }`}>
                {d.date()}
              </div>
              <div className="space-y-0.5">
                {dayEvents.slice(0, 3).map((ev) => {
                  const orgSlug = ev.org_name ? ev.org_name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') : 'organization';
                  const dateStr = ev.start_datetime ? moment(ev.start_datetime).format('YYYY-MM-DD') : 'date';
                  const eventLink = ev.slug ? `/${orgSlug}/events/${dateStr}/${ev.slug}` : `/EventDetail?id=${ev.id}`;
                  return (
                  <Link
                    key={ev.id}
                    to={eventLink}
                    className="block text-[10px] leading-tight px-1.5 py-0.5 rounded bg-[#12ccf7]/20 text-[#144fd9] hover:bg-[#12ccf7]/40 truncate transition-colors font-medium"
                    title={ev.title}
                  >
                    {ev.title}
                  </Link>
                  );
                })}
                {dayEvents.length > 3 && (
                  <span className="text-[9px] text-black/30 px-1">+{dayEvents.length - 3} more</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}