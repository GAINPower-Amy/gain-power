import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { MapPin, Clock, Video, Building2, CheckCircle, Play } from "lucide-react";
import SaveButton from "./SaveButton";
import TimeZoneLabel from "./TimeZoneLabel";
import { Badge } from "@/components/ui/badge";
import moment from "moment";
import { base44 } from "@/api/base44Client";
import { safeUrl } from "@/lib/safeUrl";
import { currentUser, dedupe } from "@/lib/viewerLookup";
import { eventImage } from "@/lib/eventImage";

// Default host shown for events with no linked Organization.
const GAIN_POWER_HOST = {
  org_name: "GAIN Power",
  slug: null,
  logo: "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/71164d9b0_BlackSquarebackgroundFisticonforbase55.png",
};

const LOCATION_ICONS = {
  virtual: Video,
  in_person: MapPin,
  hybrid: Building2,
};

export default function EventCard({ event, hostOrg, showHost = true, hideMeta = false }) {
  const navigate = useNavigate();
  const LocationIcon = LOCATION_ICONS[event.event_type] || MapPin;
  const startDate = event.start_time ? moment(event.start_time) : null;
  const [user, setUser] = useState(null);
  const [rsvpStatus, setRsvpStatus] = useState(null);
  const [existingRsvp, setExistingRsvp] = useState(null);

  const host = hostOrg || (event.org_name ? { org_name: event.org_name } : GAIN_POWER_HOST);
  // The "Hosted by" link goes to the host's own website. The flagship series
  // hosts use the short addresses people recognize; other orgs fall back to
  // the website on their profile, then their internal org page.
  const hostWebsite = (() => {
    const name = (host.org_name || "").toLowerCase();
    if (name.includes("arena")) return "https://arena.run/";
    if (name.includes("democratic national") || name.includes("dnc")) return "https://dnc.run/";
    if (name.includes("gain power") || name.includes("gainpower")) return "https://gainpower.org/";
    return safeUrl(host.website) || null;
  })();
  const goHost = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (hostWebsite) window.open(hostWebsite, "_blank", "noopener,noreferrer");
    else if (host.slug) navigate(`/org/${host.slug}`);
  };

  const eventLink = `/event/${event.slug || event.id}`;
  // A finished event points at its recording instead of a registration form.
  const isPast = !!event.start_time && new Date(event.end_time || event.start_time) < new Date();
  const recordingLink = isPast ? safeUrl(event.recording_video_url) : null;

  useEffect(() => {
    let active = true;
    currentUser().then(async (me) => {
      if (!active || !me) return;
      setUser(me);
      const r = await dedupe(`${me.email}:event-rsvp:${event.id}`, () =>
        base44.entities.EventRSVP.filter({ event_id: event.id, user_email: me.email })
      );
      if (!active || !r[0]) return;
      setRsvpStatus(r[0].rsvp_status);
      setExistingRsvp(r[0]);
    }).catch(() => {});
    return () => { active = false; };
  }, [event.id]);

  const handleRsvp = async (e) => {
    e.preventDefault();
    if (!user) return base44.auth.redirectToLogin();
    const newStatus = rsvpStatus === "going" ? null : "going";
    if (existingRsvp && !newStatus) {
      await base44.entities.EventRSVP.delete(existingRsvp.id);
      setRsvpStatus(null); setExistingRsvp(null);
      return;
    }
    // RSVPs are written server-side; events with tickets need a ticket chosen on the event page.
    const res = await base44.functions.invoke("rsvpEvent", { event_id: event.id, status: "going" });
    const out = res.data || {};
    if (out.reason === "ticket_required" || out.reason === "payment_required") { navigate(eventLink); return; }
    if (!out.ok) return;
    setExistingRsvp(out.rsvp); setRsvpStatus("going");
  };

  return (
    <div className="group bg-white border border-black/8 rounded-xl overflow-hidden hover:border-black/20 hover:shadow-md transition-all duration-300">
      <Link to={eventLink} className="flex flex-col sm:flex-row">
        <div className="w-full sm:w-48 h-32 sm:h-auto sm:self-stretch shrink-0 bg-black/[0.03] flex items-center justify-center">
          <img 
            src={eventImage(event) || "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=400&q=80&auto=format&fit=crop"} 
            alt={event.title} 
            className="w-full h-full object-contain" 
          />
        </div>
        <div className="flex flex-1 min-w-0 flex-col sm:flex-row">
          {/* Date block */}
          {startDate && (
            <div className="shrink-0 flex flex-row sm:flex-col items-center justify-center gap-1.5 sm:gap-0 bg-black/[0.03] px-4 py-2 sm:p-3 sm:w-20 border-b sm:border-b-0 sm:border-r border-black/5">
            <span className="text-[10px] font-semibold uppercase text-black/40">{startDate.format("MMM")}</span>
            <span className="text-lg sm:text-2xl font-bold leading-tight">{startDate.format("DD")}</span>
            <span className="text-[10px] text-black/40">{startDate.format("ddd")}</span>
          </div>
        )}
        <div className="p-4 flex-1 min-w-0">
          <h3 className="font-semibold text-sm group-hover:text-[#144fd9] transition-colors line-clamp-1">
            {event.title}
          </h3>
          {event.description && (
            <p className="text-xs text-black/55 leading-relaxed line-clamp-2 mt-1">
              {event.description}
            </p>
          )}
          {showHost && (
            <div className="flex items-center gap-1.5 mt-0.5">
              <img
                src={host.logo || "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/71164d9b0_BlackSquarebackgroundFisticonforbase55.png"}
                alt={host.org_name}
                className="w-4 h-4 rounded object-contain bg-black/[0.03] shrink-0"
              />
              <button
                type="button"
                onClick={goHost}
                className={`text-xs text-black/50 hover:text-black hover:underline underline-offset-2 truncate ${hostWebsite || host.slug ? "cursor-pointer" : "cursor-default"}`}
              >
                Hosted by {host.org_name}
              </button>
            </div>
          )}
          {!hideMeta && (
          <div className="flex items-center gap-3 mt-2 flex-wrap">
            {startDate && (
              <span className="flex items-center gap-1 text-[10px] text-black/40">
                <Clock className="w-3 h-3" />
                {startDate.format("h:mm A")}
                <TimeZoneLabel date={startDate.toDate()} />
              </span>
            )}
            {event.event_type && (
              <Badge variant="outline" className="text-[10px] border-black/10 text-black/60">
                <LocationIcon className="w-3 h-3 mr-1" />
                {event.event_type === "virtual" ? "Virtual" : event.event_type === "hybrid" ? "Hybrid" : "In-Person"}
              </Badge>
            )}
            {event.location && (
              <span className="text-[10px] text-black/40">{event.location}</span>
            )}
          </div>
          )}
        </div>
        <div className="flex flex-row sm:flex-col items-center sm:items-end justify-between gap-2 p-3 shrink-0 border-t sm:border-t-0 sm:border-l border-black/5">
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
          {recordingLink ? (
            <button
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); window.open(recordingLink, "_blank", "noopener,noreferrer"); }}
              className="flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1 rounded-full border border-black bg-black text-white hover:bg-black/80 transition-all"
            >
              <Play className="w-3 h-3" />
              Watch recording
            </button>
          ) : event.registration_url ? (
            <button
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); const dest = safeUrl(event.registration_url); if (dest) window.open(dest, "_blank", "noopener,noreferrer"); }}
              className="flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1 rounded-full border border-black/40 text-black hover:bg-black hover:text-white bg-white transition-all"
            >
              Register
            </button>
          ) : (
            <button
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleRsvp(e); }}
              className={`flex items-center gap-1 text-[10px] font-semibold px-2.5 py-1 rounded-full border transition-all ${
                rsvpStatus === "going"
                  ? "bg-green-500 text-white border-green-500"
                  : "border-black/40 text-black hover:bg-black hover:text-white bg-white"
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