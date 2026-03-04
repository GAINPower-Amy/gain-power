import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { MapPin, Calendar, Clock, Video, Building2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import moment from "moment";

const LOCATION_ICONS = {
  virtual: Video,
  in_person: MapPin,
  hybrid: Building2,
};

export default function EventCard({ event }) {
  const LocationIcon = LOCATION_ICONS[event.location_type] || MapPin;
  const startDate = event.start_datetime ? moment(event.start_datetime) : null;

  return (
    <Link
      to={createPageUrl("EventDetail") + `?id=${event.id}`}
      className="group block bg-white border border-black/8 rounded-xl overflow-hidden hover:border-black/20 hover:shadow-md transition-all duration-300"
    >
      <div className="flex">
        {/* Date block */}
        {startDate && (
          <div className="w-20 shrink-0 bg-black/[0.03] flex flex-col items-center justify-center p-3">
            <span className="text-[10px] font-semibold uppercase text-black/40">{startDate.format("MMM")}</span>
            <span className="text-2xl font-bold leading-tight">{startDate.format("DD")}</span>
            <span className="text-[10px] text-black/40">{startDate.format("ddd")}</span>
          </div>
        )}
        <div className="p-4 flex-1 min-w-0">
          <h3 className="font-semibold text-sm group-hover:text-[#144fd9] transition-colors line-clamp-1">
            {event.title}
          </h3>
          {event.org_name && (
            <p className="text-xs text-black/50 mt-0.5">Hosted by {event.org_name}</p>
          )}
          <div className="flex items-center gap-3 mt-2 flex-wrap">
            {startDate && (
              <span className="flex items-center gap-1 text-[10px] text-black/40">
                <Clock className="w-3 h-3" />
                {startDate.format("h:mm A")}
              </span>
            )}
            {event.location_type && (
              <Badge variant="outline" className="text-[10px] border-black/10 text-black/60">
                <LocationIcon className="w-3 h-3 mr-1" />
                {event.location_type === "virtual" ? "Virtual" : event.location_type === "hybrid" ? "Hybrid" : "In-Person"}
              </Badge>
            )}
            {event.location_text && (
              <span className="text-[10px] text-black/40">{event.location_text}</span>
            )}
          </div>
        </div>
        {event.featured && (
          <div className="p-3">
            <span className="text-[10px] font-semibold bg-[#12ccf7] text-black px-2 py-0.5 rounded-full uppercase tracking-wider">
              Featured
            </span>
          </div>
        )}
      </div>
    </Link>
  );
}