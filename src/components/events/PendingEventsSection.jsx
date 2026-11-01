import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/AuthContext";
import { Button } from "@/components/ui/button";
import { Check, X, Clock, MapPin, Video } from "lucide-react";
import moment from "moment";
import TimeZoneLabel from "@/components/shared/TimeZoneLabel";

export default function PendingEventsSection() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const isAdmin = user?.role === "admin";
  const [actionLoading, setActionLoading] = useState(null);

  const { data: pendingEvents = [] } = useQuery({
    queryKey: ["pending-events"],
    queryFn: () => base44.entities.Event.filter({ status: "pending_approval" }, "-created_date", 50),
    enabled: !!user,
  });

  const handleApprove = async (eventId) => {
    setActionLoading(eventId);
    try {
      await base44.entities.Event.update(eventId, { status: "published" });
      queryClient.invalidateQueries(["pending-events"]);
      queryClient.invalidateQueries(["all-events"]);
    } catch (e) {
      // ignore — RLS or network error
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeny = async (eventId) => {
    setActionLoading(eventId);
    try {
      await base44.entities.Event.update(eventId, { status: "denied" });
      queryClient.invalidateQueries(["pending-events"]);
    } catch (e) {
      // ignore
    } finally {
      setActionLoading(null);
    }
  };

  if (!user || pendingEvents.length === 0) return null;

  return (
    <div className="mb-8">
      <h2 className="text-sm font-bold uppercase tracking-wider text-black/50 mb-4">
        {isAdmin ? `Pending Approval (${pendingEvents.length})` : "Your Pending Submissions"}
      </h2>
      <div className="space-y-3">
        {pendingEvents.map((ev) => (
          <div key={ev.id} className="border-2 border-black/10 rounded-xl p-4 bg-[#bffa30]/5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <h3 className="font-bold text-base text-slate-900 truncate">{ev.title}</h3>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider bg-[#bffa30] text-black px-2 py-0.5 rounded">
                    <Clock className="w-3 h-3" /> Pending
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-black/50">
                  <span className="flex items-center gap-1">
                    {moment(ev.start_time).format("MMM D, YYYY h:mm A")}
                    <TimeZoneLabel date={ev.start_time} />
                  </span>
                  {ev.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {ev.location}</span>}
                  {ev.virtual_link && <span className="flex items-center gap-1"><Video className="w-3 h-3" /> Virtual</span>}
                </div>
              </div>
              {isAdmin && (
                <div className="flex gap-2 shrink-0">
                  <Button size="sm" onClick={() => handleApprove(ev.id)} disabled={actionLoading === ev.id} className="bg-[#22b370] hover:bg-[#22b370]/90 text-white">
                    <Check className="w-4 h-4" /> Approve
                  </Button>
                  <Button size="sm" variant="outline" onClick={() => handleDeny(ev.id)} disabled={actionLoading === ev.id}>
                    <X className="w-4 h-4" /> Deny
                  </Button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}