import React, { useState, useEffect } from "react";
import PageMeta from "../components/shared/PageMeta";
import { base44 } from "@/api/base44Client";
import { safeUrl } from "@/lib/safeUrl";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useParams, useNavigate } from "react-router-dom";
import { createPageUrl } from "../utils";
import { MapPin, Clock, Calendar, Video, ExternalLink, ArrowLeft, Ticket, CheckCircle2, Download, Trash2, Plus, Layers, Pencil } from "lucide-react";
import { programUrl } from "@/lib/program";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ReactMarkdown from "react-markdown";
import moment from "moment";
import ShareButton from "../components/shared/ShareButton";
import VideoInput from "../components/shared/VideoInput";
import AttendeeList from "../components/events/AttendeeList";
import TimeZoneLabel from "../components/shared/TimeZoneLabel";
import EventEditDialog from "../components/events/EventEditDialog";
import { toast } from "sonner";
import { publicList, isRecordId } from "@/lib/publicContent";
import { eventImage } from "@/lib/eventImage";

export default function EventDetail() {
  const { id: paramId, slug: paramSlug } = useParams();
  const navigate = useNavigate();
  const urlParams = new URLSearchParams(window.location.search);
  const queryId = urlParams.get("id");
  const eventIdParam = paramSlug || paramId || queryId;
  const [user, setUser] = useState(null);
  const [myOrgs, setMyOrgs] = useState([]);
  const [rsvpStatus, setRsvpStatus] = useState(null);
  const [existingRsvp, setExistingRsvp] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [editing, setEditing] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (auth) {
        const me = await base44.auth.me();
        setUser(me);
        const response = await base44.functions.invoke("getMyOrganizations", {});
        setMyOrgs((response?.data?.organizations || []).map(item => item.organization?.id).filter(Boolean));
      }
    })();
  }, []);

  const { data: event, isLoading } = useQuery({
    queryKey: ["event", eventIdParam],
    queryFn: async () => { 
      if (!eventIdParam) return null;
      let r = await publicList("Event", { slug: eventIdParam });
      if (!r.length && isRecordId(eventIdParam)) r = await publicList("Event", { id: eventIdParam });
      // Fallback for owners/admins previewing drafts (RLS allows their own records)
      if (!r.length) {
        let d = await base44.entities.Event.filter({ slug: eventIdParam });
        if (!d.length && isRecordId(eventIdParam)) d = await base44.entities.Event.filter({ id: eventIdParam });
        r = d;
      }
      return r[0];
    },
    enabled: !!eventIdParam,
  });

  const eventId = event?.id || eventIdParam;

  // Resolve the hosting Organization for the "Hosted by" line (public-safe read).
  const { data: hostOrg } = useQuery({
    queryKey: ["event-host-org", event?.org_id],
    queryFn: async () => {
      const r = await publicList("Organization", { id: event.org_id }, null, 1);
      return r[0] || null;
    },
    enabled: isRecordId(event?.org_id),
  });

  const { data: rsvps = [] } = useQuery({
    queryKey: ["event-rsvp", eventId, user?.email],
    queryFn: () => base44.entities.EventRSVP.filter({ event_id: eventId, user_email: user.email }),
    enabled: !!eventId && !!user,
  });

  const { data: allRsvps = [] } = useQuery({
    queryKey: ["event-rsvps-count", eventId],
    queryFn: () => base44.entities.EventRSVP.filter({ event_id: eventId }),
    // RSVP records are owner-only, so counts load for signed-in members only.
    enabled: !!eventId && !!user,
  });

  const [selectedTicketTypeId, setSelectedTicketTypeId] = useState("");

  const { data: ticketTypes = [] } = useQuery({
    queryKey: ["ticket-types-public", eventId],
    queryFn: () => base44.entities.EventTicketType.filter({ event_id: eventId, is_active: true }, "sort_order"),
    enabled: !!eventId,
  });

  useEffect(() => {
    if (rsvps.length) { setRsvpStatus(rsvps[0].rsvp_status); setExistingRsvp(rsvps[0]); }
  }, [rsvps]);

  const handleRsvp = async (status) => {
    if (!user) return base44.auth.redirectToLogin();
    const selectedTicket = ticketTypes.find((t) => t.id === selectedTicketTypeId);

    if (status === "going" && selectedTicket && selectedTicket.price > 0) {
      // Initiate paid checkout
      try {
        const res = await base44.functions.invoke("checkoutEventTicket", {
          event_id: eventId,
          ticket_type_id: selectedTicket.id,
          success_url: `${window.location.origin}/EventCheckoutSuccess?event_id=${eventId}&session_id={CHECKOUT_SESSION_ID}`
        });
        if (res.data?.url) {
          window.location.href = res.data.url;
          return;
        }
      } catch (err) {
        console.error(err);
        return;
      }
    }

    // Free RSVPs and their ticket are issued server-side (rsvpEvent); paid tickets go
    // through Stripe checkout above, and the webhook confirms them.
    try {
      const res = await base44.functions.invoke("rsvpEvent", {
        event_id: eventId,
        status,
        ticket_type_id: selectedTicket?.id || null,
      });
      const out = res.data || {};
      if (out.reason === "ticket_required") { toast.error("Choose a ticket type first"); return; }
      if (out.reason === "payment_required") { toast.error("Paid tickets require checkout"); return; }
      if (out.reason === "sold_out") { toast.error("That ticket type is sold out"); return; }
      if (!out.ok) { toast.error("Could not save your RSVP"); return; }
      if (out.rsvp) setExistingRsvp(out.rsvp);
      setRsvpStatus(status);
    } catch (err) {
      toast.error("Could not save your RSVP");
    }
  };

  const isOrganizer = user && event && (
    user.role === 'admin' ||
    myOrgs.includes(event.org_id)
  );

  const canEdit = !!user && !!event && (user.role === 'admin' || event.created_by_id === user.id);

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${event.title}"? Its RSVPs are removed too and this cannot be undone.`)) return;
    setDeleting(true);
    await base44.entities.Event.delete(event.id);
    await base44.entities.EventRSVP.deleteMany({ event_id: event.id });
    toast.success("Event deleted");
    navigate("/events");
  };

  const downloadICS = () => {
    if (!event) return;
    const fmt = (d) => new Date(d).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const lines = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//GAINPower//Events//EN',
      'BEGIN:VEVENT',
      `UID:${event.id}@gainpower.org`,
      `SUMMARY:${event.title}`,
      `DTSTART:${fmt(event.start_time)}`,
      event.end_time ? `DTEND:${fmt(event.end_time)}` : '',
      event.location ? `LOCATION:${event.location}` : '',
      event.virtual_link ? `URL:${event.virtual_link}` : event.registration_url ? `URL:${event.registration_url}` : '',
      event.description ? `DESCRIPTION:${event.description.replace(/\n/g, '\\n').replace(/[#*>`]/g, '').slice(0, 500)}` : '',
      'END:VEVENT', 'END:VCALENDAR',
    ].filter(Boolean).join('\r\n');
    const blob = new Blob([lines], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${event.title.replace(/\s+/g, '-').toLowerCase()}.ics`; a.click();
    URL.revokeObjectURL(url);
  };

  const goingCount = allRsvps.filter((r) => r.rsvp_status === "going").length;
  const interestedCount = allRsvps.filter((r) => r.rsvp_status === "interested").length;

  if (isLoading) return <div className="max-w-3xl mx-auto px-4 py-20"><div className="animate-pulse space-y-4"><div className="h-8 bg-black/5 rounded w-1/2" /><div className="h-64 bg-black/5 rounded" /></div></div>;
  if (!event) return <div className="max-w-3xl mx-auto px-4 py-20 text-center"><Calendar className="w-12 h-12 text-black/10 mx-auto" /><p className="mt-4 text-black/40">Event not found.</p></div>;

  const start = event.start_time ? moment(event.start_time) : null;
  const end = event.end_time ? moment(event.end_time) : null;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <PageMeta
        title={event.title}
        description={event.description ? event.description.replace(/[#*>\-`]/g, "").slice(0, 200) : `Join us for ${event.title}`}
        image={event.share_image || event.featured_image}
      />
      <Link to={createPageUrl("Events")} className="inline-flex items-center gap-1.5 text-sm text-black/40 hover:text-black mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Events
      </Link>

      {(canEdit || user?.role === "admin") && (
        <div className="flex items-center gap-2 mb-6 flex-wrap">
          {canEdit && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setEditing(true)}
              className="rounded-full bg-white text-black border-black/20 hover:bg-black/5 hover:text-black"
            >
              <Pencil className="w-3.5 h-3.5 mr-1" /> Edit Event
            </Button>
          )}
          {user?.role === "admin" && (
            <Link to="/EventCreate">
              <Button size="sm" variant="outline" className="rounded-full bg-white text-black border-black/20 hover:bg-black/5 hover:text-black">
                <Plus className="w-3.5 h-3.5 mr-1" /> New Event
              </Button>
            </Link>
          )}
          {user?.role === "admin" && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleDelete}
              disabled={deleting}
              className="rounded-full bg-white border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
            >
              <Trash2 className="w-3.5 h-3.5 mr-1" /> {deleting ? "Deleting…" : "Delete Event"}
            </Button>
          )}
        </div>
      )}

      {eventImage(event) && (
        <div className="rounded-2xl overflow-hidden mb-8 bg-black/[0.03] flex justify-center">
          <img
            src={eventImage(event)}
            alt={event.title}
            className="w-auto max-w-full max-h-[340px] object-contain"
          />
        </div>
      )}

      <h1 className="text-2xl md:text-3xl font-bold">{event.title}</h1>
      {hostOrg?.org_name && (
        <Link
          to={hostOrg.slug ? `/org/${hostOrg.slug}` : createPageUrl("OrgProfile") + `?id=${event.org_id}`}
          className="inline-flex items-center gap-2 text-sm text-black/50 hover:text-[#144fd9] mt-1"
        >
          {hostOrg.logo && (
            <img src={hostOrg.logo} alt="" className="w-5 h-5 rounded object-contain bg-black/[0.03]" />
          )}
          Hosted by {hostOrg.org_name}
        </Link>
      )}
      {event.program && (
        <div className="mt-2">
          <Link
            to={programUrl(event.program_slug || event.program.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""))}
            className="inline-flex items-center gap-1.5 text-xs font-semibold bg-black/5 hover:bg-[#12ccf7] text-black rounded-full px-3 py-1 transition-colors"
          >
            <Layers className="w-3 h-3" /> Part of {event.program} series
          </Link>
        </div>
      )}

      <div className="flex items-center gap-4 mt-4 flex-wrap">
        {start && (
          <span className="flex items-center gap-1.5 text-sm text-black/60">
            <Calendar className="w-4 h-4" /> {start.format("MMMM D, YYYY")}
          </span>
        )}
        {start && (
          <span className="flex items-center gap-1.5 text-sm text-black/60">
            <Clock className="w-4 h-4" /> {start.format("h:mm A")} {end && `– ${end.format("h:mm A")}`}
            <TimeZoneLabel date={start.toDate()} className="text-black/50" />
          </span>
        )}
        {event.event_type && (
          <Badge variant="outline" className="border-black/10 text-xs text-black">
            {event.event_type === "virtual" ? <Video className="w-3 h-3 mr-1" /> : <MapPin className="w-3 h-3 mr-1" />}
            {event.event_type === "virtual" ? "Virtual" : event.event_type === "hybrid" ? "Hybrid" : "In-Person"}
          </Badge>
        )}
        {event.location && <span className="text-sm text-black/40">{event.location}</span>}
      </div>

      {/* Ticket type selector */}
      {ticketTypes.length > 0 && !existingRsvp && (
        <div className="mt-6 p-4 border border-black/10 rounded-2xl bg-black/[0.02]">
          <p className="text-xs font-semibold text-black/50 uppercase tracking-wider mb-3 flex items-center gap-1.5">
            <Ticket className="w-3.5 h-3.5" /> Select Ticket Type
          </p>
          <div className="space-y-2">
            {ticketTypes.map((tt) => {
              const sold = tt.tickets_sold || 0;
              const isFull = tt.capacity && sold >= tt.capacity;
              return (
                <label key={tt.id} className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${
                  selectedTicketTypeId === tt.id
                    ? "border-[#144fd9] bg-[#144fd9]/5"
                    : isFull ? "border-black/8 opacity-50 cursor-not-allowed" : "border-black/10 hover:border-black/25"
                }`}>
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="ticket_type"
                      value={tt.id}
                      disabled={isFull}
                      checked={selectedTicketTypeId === tt.id}
                      onChange={() => setSelectedTicketTypeId(tt.id)}
                      className="accent-[#144fd9]"
                    />
                    <div>
                      <p className="text-sm font-medium">{tt.name}</p>
                      {tt.description && <p className="text-xs text-black/40">{tt.description}</p>}
                      {tt.capacity && <p className="text-xs text-black/30">{isFull ? "Sold out" : `${tt.capacity - sold} spots left`}</p>}
                    </div>
                  </div>
                  <span className={`text-sm font-semibold ${tt.price === 0 ? "text-[#22b370]" : "text-[#144fd9]"}`}>
                    {tt.price === 0 ? "Free" : `$${tt.price}`}
                  </span>
                </label>
              );
            })}
          </div>
        </div>
      )}

      {existingRsvp && (
        <div className="mt-6 flex items-center gap-2 text-sm text-[#22b370] bg-green-50 rounded-xl px-4 py-3 border border-green-100">
          <CheckCircle2 className="w-4 h-4" />
          You're {rsvpStatus === "going" ? "attending" : "interested in"} this event.
          {existingRsvp.ticket_type_name && <span className="text-black/50 ml-1">· {existingRsvp.ticket_type_name}</span>}
          {existingRsvp.confirmation_code && <span className="font-mono text-xs bg-black/5 px-2 py-0.5 rounded ml-1">{existingRsvp.confirmation_code}</span>}
          <button onClick={downloadICS} className="ml-auto flex items-center gap-1 text-xs text-[#22b370] hover:text-green-700 font-semibold">
            <Download className="w-3.5 h-3.5" /> Add to Calendar
          </button>
        </div>
      )}

      <div className="flex gap-3 mt-4 flex-wrap">
        {safeUrl(event.registration_url) ? (
          <a href={safeUrl(event.registration_url)} target="_blank" rel="noopener noreferrer">
            <Button className="bg-black text-white hover:bg-black/80 rounded-full px-6">
              <ExternalLink className="w-4 h-4 mr-2" /> Register on partner site
            </Button>
          </a>
        ) : (
          !existingRsvp && (
            <Button
              variant="default"
              className="rounded-full bg-[#144fd9] hover:bg-[#144fd9]/90"
              onClick={() => handleRsvp("going")}
              disabled={ticketTypes.length > 0 && !selectedTicketTypeId}
            >
              <Ticket className="w-4 h-4 mr-1" /> Register / RSVP {goingCount > 0 && `(${goingCount})`}
            </Button>
          )
        )}
        {!existingRsvp && (
          <Button
            variant={rsvpStatus === "interested" ? "default" : "outline"}
            className={`rounded-full ${rsvpStatus === "interested" ? "" : "bg-white text-black border-black/20 hover:bg-black/5 hover:text-black"}`}
            onClick={() => handleRsvp("interested")}
          >
            Interested {interestedCount > 0 && `(${interestedCount})`}
          </Button>
        )}
        <Button variant="outline" className="rounded-full bg-white text-black border-black/20 hover:bg-black/5 hover:text-black" onClick={downloadICS}>
          <Download className="w-4 h-4 mr-1" /> Add to Calendar
        </Button>
        <ShareButton
          className="rounded-full bg-white text-black border border-black/20 hover:bg-black/5 hover:text-black"
          title={event.title}
          url={`${window.location.origin}/functions/socialShare?type=event&id=${event.id}`}
        />
      </div>

      <AttendeeList eventId={eventId} user={user} isOrganizer={isOrganizer} />

      {canEdit && (
        <EventEditDialog
          event={event}
          open={editing}
          onOpenChange={setEditing}
          onSaved={() => queryClient.invalidateQueries({ queryKey: ["event", eventIdParam] })}
          canManageStatus={user?.role === "admin"}
          canPromote={user?.role === "admin"}
        />
      )}

      {event.recording_video_url && (
        <div className="mt-8">
          <h2 className="text-xl font-bold mb-4">Event Recording</h2>
          <div className="rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
            <VideoInput url={event.recording_video_url} readOnly={true} />
          </div>
        </div>
      )}

      {event.description && (
        <div className="prose prose-sm max-w-none mt-8">
          <ReactMarkdown>{event.description}</ReactMarkdown>
        </div>
      )}

    </div>
  );
}