import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Ticket, Calendar, MapPin, Clock, Video, ArrowRight, QrCode } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import moment from "moment";
import QRCode from "react-qr-code";

function TicketCard({ rsvp, event }) {
  const [showCode, setShowCode] = useState(false);
  if (!event) return null;
  const start = event.start_datetime ? moment(event.start_datetime) : null;
  const isPast = start && start.isBefore(moment());

  return (
    <div className={`border rounded-2xl overflow-hidden transition-all ${isPast ? "border-black/8 opacity-60" : "border-black/12 hover:border-black/25 hover:shadow-md"}`}>
      <div className="flex">
        {/* Left color bar */}
        <div className={`w-2 shrink-0 ${isPast ? "bg-black/10" : "bg-[#144fd9]"}`} />

        <div className="flex-1 p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 min-w-0">
              <p className={`font-semibold text-sm mb-1 ${isPast ? "text-black/50" : ""}`}>{event.title}</p>
              {event.org_name && <p className="text-xs text-black/40 mb-2">By {event.org_name}</p>}

              <div className="flex flex-wrap gap-3 text-xs text-black/50">
                {start && (
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {start.format("MMM D, YYYY")}
                  </span>
                )}
                {start && (
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {start.format("h:mm A")}
                  </span>
                )}
                {event.location_type && (
                  <span className="flex items-center gap-1">
                    {event.location_type === "virtual" ? <Video className="w-3 h-3" /> : <MapPin className="w-3 h-3" />}
                    {event.location_type === "virtual" ? "Virtual" : event.location_text || "In-Person"}
                  </span>
                )}
              </div>
            </div>

            <div className="text-right shrink-0">
              <Badge className={`text-[10px] mb-2 block ${
                isPast ? "bg-black/5 text-black/40" :
                rsvp.rsvp_status === "going" ? "bg-green-50 text-green-700 border-green-200" :
                "bg-blue-50 text-blue-600 border-blue-200"
              }`}>
                {isPast ? "Past" : rsvp.rsvp_status === "going" ? "Attending" : "Interested"}
              </Badge>
              {rsvp.ticket_type_name && (
                <p className="text-[10px] text-black/40">{rsvp.ticket_type_name}</p>
              )}
              {rsvp.ticket_price > 0 && (
                <p className="text-xs font-semibold text-[#144fd9]">${rsvp.ticket_price}</p>
              )}
              {rsvp.ticket_price === 0 && rsvp.ticket_type_name && (
                <p className="text-[10px] text-[#00bf63] font-semibold">Free</p>
              )}
            </div>
          </div>

          {/* Confirmation code */}
          {rsvp.confirmation_code && !isPast && (
            <div className="mt-3 pt-3 border-t border-black/6">
              <button
                onClick={() => setShowCode(!showCode)}
                className="flex items-center gap-1.5 text-xs text-[#144fd9] hover:underline"
              >
                <QrCode className="w-3 h-3" />
                {showCode ? "Hide" : "Show"} Confirmation Code
              </button>
              {showCode && (
                <div className="mt-4 flex flex-col items-center justify-center">
                  <div className="bg-white p-3 rounded-xl shadow-sm border border-black/10 inline-block mb-3">
                    <QRCode value={rsvp.confirmation_code} size={150} />
                  </div>
                  <div className="bg-black/[0.03] rounded-lg px-3 py-2 font-mono text-sm font-bold tracking-widest text-center text-black/70">
                    {rsvp.confirmation_code}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="mt-3 flex items-center justify-between">
            <Link
              to={createPageUrl("EventDetail") + `?id=${event.id}`}
              className="text-xs text-black/40 hover:text-[#144fd9] flex items-center gap-1 transition-colors"
            >
              View event <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MyTickets() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) { base44.auth.redirectToLogin(); return; }
      setUser(await base44.auth.me());
    })();
  }, []);

  const { data: rsvps = [], isLoading: loadingRsvps } = useQuery({
    queryKey: ["my-rsvps", user?.email],
    queryFn: () => base44.entities.EventRSVP.filter({ user_email: user.email }, "-created_date", 100),
    enabled: !!user,
  });

  const { data: events = [], isLoading: loadingEvents } = useQuery({
    queryKey: ["my-ticket-events", rsvps.map((r) => r.event_id).join(",")],
    queryFn: async () => {
      const ids = [...new Set(rsvps.map((r) => r.event_id))];
      if (ids.length === 0) return [];
      const all = await base44.entities.Event.filter({ status: "published" }, "-start_datetime", 200);
      return all.filter((e) => ids.includes(e.id));
    },
    enabled: rsvps.length > 0,
  });

  const eventMap = Object.fromEntries(events.map((e) => [e.id, e]));

  const upcoming = rsvps.filter((r) => {
    const ev = eventMap[r.event_id];
    return ev && (!ev.start_datetime || moment(ev.start_datetime).isAfter(moment()));
  });
  const past = rsvps.filter((r) => {
    const ev = eventMap[r.event_id];
    return ev && ev.start_datetime && moment(ev.start_datetime).isBefore(moment());
  });

  const isLoading = loadingRsvps || loadingEvents;

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-center gap-3 mb-8">
        <div className="w-10 h-10 bg-[#144fd9] rounded-xl flex items-center justify-center">
          <Ticket className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold">My Tickets</h1>
          <p className="text-sm text-black/40">Your event registrations and attendance</p>
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="border border-black/8 rounded-2xl h-24 animate-pulse bg-black/[0.02]" />
          ))}
        </div>
      ) : rsvps.length === 0 ? (
        <div className="text-center py-20">
          <Ticket className="w-12 h-12 text-black/10 mx-auto mb-3" />
          <p className="text-black/40 mb-4">You haven't registered for any events yet.</p>
          <Link to={createPageUrl("Events")} className="text-sm text-[#144fd9] hover:underline">Browse Events →</Link>
        </div>
      ) : (
        <div className="space-y-8">
          {upcoming.length > 0 && (
            <section>
              <h2 className="text-xs font-semibold text-black/40 uppercase tracking-wider mb-3">
                Upcoming ({upcoming.length})
              </h2>
              <div className="space-y-3">
                {upcoming.map((r) => (
                  <TicketCard key={r.id} rsvp={r} event={eventMap[r.event_id]} />
                ))}
              </div>
            </section>
          )}
          {past.length > 0 && (
            <section>
              <h2 className="text-xs font-semibold text-black/40 uppercase tracking-wider mb-3">
                Past Events ({past.length})
              </h2>
              <div className="space-y-3">
                {past.map((r) => (
                  <TicketCard key={r.id} rsvp={r} event={eventMap[r.event_id]} />
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}