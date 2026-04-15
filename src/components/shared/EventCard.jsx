import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { MapPin, Calendar, Clock, Video, Building2, CheckCircle } from "lucide-react";
import SaveButton from "./SaveButton";
import { Badge } from "@/components/ui/badge";
import moment from "moment";
import { base44 } from "@/api/base44Client";

const LOCATION_ICONS = {
  virtual: Video,
  in_person: MapPin,
  hybrid: Building2,
};

export default function EventCard({ event }) {
  const LocationIcon = LOCATION_ICONS[event.location_type] || MapPin;
  const startDate = event.start_datetime ? moment(event.start_datetime) : null;
  const [user, setUser] = useState(null);
  const [rsvpStatus, setRsvpStatus] = useState(null);
  const [existingRsvp, setExistingRsvp] = useState(null);

  const orgSlug = event.org_name ? event.org_name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') : 'organization';
  const dateStr = startDate ? startDate.format('YYYY-MM-DD') : 'date';
  const eventLink = event.slug ? `/${orgSlug}/events/${dateStr}/${event.slug}` : `/EventDetail?id=${event.id}`;

  useEffect(() => {
    base44.auth.me().then(async (me) => {
      setUser(me);
      const r = await base44.entities.EventRSVP.filter({ event_id: event.id, user_email: me.email });
      if (r[0]) { setRsvpStatus(r[0].rsvp_status); setExistingRsvp(r[0]); }
    }).catch(() => {});
  }, [event.id]);

  const handleRsvp = async (e) => {
    e.preventDefault();
    if (!user) return base44.auth.redirectToLogin();
    const newStatus = rsvpStatus === "going" ? null : "going";
    if (existingRsvp) {
      if (newStatus) { await base44.entities.EventRSVP.update(existingRsvp.id, { rsvp_status: newStatus }); setRsvpStatus(newStatus); }
      else { await base44.entities.EventRSVP.delete(existingRsvp.id); setRsvpStatus(null); setExistingRsvp(null); }
    } else if (newStatus) {
      const created = await base44.entities.EventRSVP.create({ event_id: event.id, user_email: user.email, rsvp_status: newStatus });
      setExistingRsvp(created); setRsvpStatus(newStatus);
    }
  };

  return (
    <div className="group block bg-white border border-black/8 rounded-xl overflow-hidden hover:border-black/20 hover:shadow-md transition-all duration-300">
      <Link to={eventLink} className="flex flex-col sm:flex-row">
        <div className="w-full sm:w-48 h-32 sm:h-auto shrink-0 bg-black/5">
          <img 
            src={event.featured_image || event.share_image || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&q=80&auto=format&fit=crop"} 
            alt={event.title} 
            className="w-full h-full object-cover" 
          />
        </div>
        <div className="flex flex-1 min-w-0">
          {/* Date block */}
          {startDate && (
            <div className="w-20 shrink-0 bg-black/[0.03] flex flex-col items-center justify-center p-3 border-r border-black/5">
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
        <div className="flex flex-col items-end justify-between p-3 shrink-0 gap-2 border-l border-black/5">
          <SaveButton
            contentType="event"
            contentId={event.id}
            title={event.title}
            image={event.featured_image}
            link={eventLink}
            meta={event.org_name || (startDate ? startDate.format("MMM D, YYYY") : "")}
          />
          {event.featured && (
            <span className="text-[10px] font-semibold bg-[#12ccf7] text-black px-2 py-0.5 rounded-full uppercase tracking-wider">
              Featured
            </span>
          )}
          {event.registration_link ? (
            <button
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); window.open(event.registration_link, "_blank", "noopener,noreferrer"); }}
              className="flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1 rounded-full border border-black/15 text-black/50 hover:border-black/40 hover:text-black bg-white transition-all"
            >
              Register
            </button>
          ) : (
            <button
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleRsvp(e); }}
              className={`flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1 rounded-full border transition-all ${
                rsvpStatus === "going"
                  ? "bg-green-500 text-white border-green-500"
                  : "border-black/15 text-black/50 hover:border-black/40 hover:text-black bg-white"
              }`}
            >
              <CheckCircle className="w-3 h-3" />
              {rsvpStatus === "going" ? "Going" : "RSVP"}
            </button>
          )}
        </div>
        </div>
      </Link>
    </div>
  );
}