import React, { useState, useEffect } from "react";
import PageMeta from "../components/shared/PageMeta";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { MapPin, Clock, Calendar, Video, Building2, ExternalLink, ArrowLeft, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import ReactMarkdown from "react-markdown";
import moment from "moment";

export default function EventDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const eventId = urlParams.get("id");
  const [user, setUser] = useState(null);
  const [rsvpStatus, setRsvpStatus] = useState(null);
  const [existingRsvp, setExistingRsvp] = useState(null);

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (auth) setUser(await base44.auth.me());
    })();
  }, []);

  const { data: event, isLoading } = useQuery({
    queryKey: ["event", eventId],
    queryFn: async () => { const r = await base44.entities.Event.filter({ id: eventId }); return r[0]; },
    enabled: !!eventId,
  });

  const { data: rsvps = [] } = useQuery({
    queryKey: ["event-rsvp", eventId, user?.email],
    queryFn: () => base44.entities.EventRSVP.filter({ event_id: eventId, user_email: user.email }),
    enabled: !!eventId && !!user,
  });

  const { data: allRsvps = [] } = useQuery({
    queryKey: ["event-rsvps-count", eventId],
    queryFn: () => base44.entities.EventRSVP.filter({ event_id: eventId }),
    enabled: !!eventId,
  });

  useEffect(() => {
    if (rsvps.length) { setRsvpStatus(rsvps[0].rsvp_status); setExistingRsvp(rsvps[0]); }
  }, [rsvps]);

  const handleRsvp = async (status) => {
    if (!user) return base44.auth.redirectToLogin();
    if (existingRsvp) {
      await base44.entities.EventRSVP.update(existingRsvp.id, { rsvp_status: status });
    } else {
      await base44.entities.EventRSVP.create({ event_id: eventId, user_email: user.email, rsvp_status: status });
    }
    setRsvpStatus(status);
  };

  const goingCount = allRsvps.filter((r) => r.rsvp_status === "going").length;
  const interestedCount = allRsvps.filter((r) => r.rsvp_status === "interested").length;

  if (isLoading) return <div className="max-w-3xl mx-auto px-4 py-20"><div className="animate-pulse space-y-4"><div className="h-8 bg-black/5 rounded w-1/2" /><div className="h-64 bg-black/5 rounded" /></div></div>;
  if (!event) return <div className="max-w-3xl mx-auto px-4 py-20 text-center"><Calendar className="w-12 h-12 text-black/10 mx-auto" /><p className="mt-4 text-black/40">Event not found.</p></div>;

  const start = event.start_datetime ? moment(event.start_datetime) : null;
  const end = event.end_datetime ? moment(event.end_datetime) : null;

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

      {event.featured_image && (
        <div className="rounded-2xl overflow-hidden mb-8 h-64">
          <img src={event.featured_image} alt={event.title} className="w-full h-full object-cover" />
        </div>
      )}

      <h1 className="text-2xl md:text-3xl font-bold">{event.title}</h1>
      {event.org_name && (
        <Link to={createPageUrl("OrgProfile") + `?id=${event.org_id}`} className="text-sm text-black/50 hover:text-[#144fd9] mt-1 block">
          Hosted by {event.org_name}
        </Link>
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
          </span>
        )}
        {event.location_type && (
          <Badge variant="outline" className="border-black/10 text-xs">
            {event.location_type === "virtual" ? <Video className="w-3 h-3 mr-1" /> : <MapPin className="w-3 h-3 mr-1" />}
            {event.location_type === "virtual" ? "Virtual" : event.location_type === "hybrid" ? "Hybrid" : "In-Person"}
          </Badge>
        )}
        {event.location_text && <span className="text-sm text-black/40">{event.location_text}</span>}
      </div>

      <div className="flex gap-3 mt-6 flex-wrap">
        {event.registration_link && (
          <a href={event.registration_link} target="_blank" rel="noopener noreferrer">
            <Button className="bg-black text-white hover:bg-black/80 rounded-full px-6">
              <ExternalLink className="w-4 h-4 mr-2" /> Register
            </Button>
          </a>
        )}
        <Button variant={rsvpStatus === "going" ? "default" : "outline"} className="rounded-full" onClick={() => handleRsvp("going")}>
          Going {goingCount > 0 && `(${goingCount})`}
        </Button>
        <Button variant={rsvpStatus === "interested" ? "default" : "outline"} className="rounded-full" onClick={() => handleRsvp("interested")}>
          Interested {interestedCount > 0 && `(${interestedCount})`}
        </Button>
      </div>

      {event.description && (
        <div className="prose prose-sm max-w-none mt-8">
          <ReactMarkdown>{event.description}</ReactMarkdown>
        </div>
      )}
    </div>
  );
}