import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { ArrowLeft, Ticket, Search, CheckCircle2, QrCode, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Html5QrcodeScanner } from 'html5-qrcode';
import moment from "moment";

export default function OrgEventTickets() {
  const urlParams = new URLSearchParams(window.location.search);
  const orgId = urlParams.get("org_id");
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [search, setSearch] = useState("");
  const [selectedEventId, setSelectedEventId] = useState("all");
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    if (!scanning) return;
    
    const scanner = new Html5QrcodeScanner("reader", { 
      qrbox: { width: 250, height: 250 }, 
      fps: 10,
    }, false);
    
    scanner.render(
      (decodedText) => {
        scanner.clear();
        setScanning(false);
        handleScan(decodedText);
      },
      (error) => {
        // ignore errors
      }
    );
    
    return () => {
      scanner.clear().catch(console.error);
    };
  }, [scanning]);

  const handleScan = async (code) => {
    const rsvp = rsvps.find(r => r.confirmation_code === code);
    if (rsvp) {
      if (rsvp.checked_in) {
        toast.info(`${rsvp.attendee_name} is already checked in!`);
      } else {
        try {
          await base44.entities.EventRSVP.update(rsvp.id, { checked_in: true });
          queryClient.invalidateQueries({ queryKey: ["org-tickets", orgId, selectedEventId] });
          toast.success(`${rsvp.attendee_name} successfully checked in!`);
        } catch(e) {
          toast.error("Failed to check in");
        }
      }
    } else {
      toast.error("Invalid QR code or ticket not found for this event.");
    }
  };

  useEffect(() => { 
    base44.auth.me().then(setUser).catch(() => base44.auth.redirectToLogin()); 
  }, []);

  const { data: events = [] } = useQuery({
    queryKey: ["org-events-tickets", orgId],
    queryFn: () => base44.entities.Event.filter({ org_id: orgId }, "-start_datetime"),
    enabled: !!orgId,
  });

  const { data: rsvps = [], isLoading } = useQuery({
    queryKey: ["org-tickets", orgId, selectedEventId],
    queryFn: async () => {
      // Find events first to fetch their RSVPs
      const targetEventIds = selectedEventId === "all" ? events.map(e => e.id) : [selectedEventId];
      if (targetEventIds.length === 0) return [];
      
      const allRsvps = await Promise.all(
        targetEventIds.map(eventId => base44.entities.EventRSVP.filter({ event_id: eventId, rsvp_status: 'going' }))
      );
      return allRsvps.flat();
    },
    enabled: events.length > 0,
  });

  useEffect(() => {
    const unsub = base44.entities.EventRSVP.subscribe(() => {
      queryClient.invalidateQueries({ queryKey: ["org-tickets", orgId, selectedEventId] });
    });
    return () => unsub();
  }, [queryClient, orgId, selectedEventId]);

  const toggleCheckIn = async (rsvp) => {
    try {
      await base44.entities.EventRSVP.update(rsvp.id, { checked_in: !rsvp.checked_in });
      queryClient.invalidateQueries(["org-tickets", orgId, selectedEventId]);
      toast.success(rsvp.checked_in ? "Check-in reverted" : "Attendee checked in");
    } catch(e) {
      toast.error("Failed to update check-in status");
    }
  };

  const filteredRsvps = rsvps.filter(r => {
    if (search.trim()) {
      const q = search.toLowerCase();
      return r.attendee_name?.toLowerCase().includes(q) || 
             r.user_email?.toLowerCase().includes(q) ||
             r.confirmation_code?.toLowerCase().includes(q);
    }
    return true;
  });

  if (!user) return <div className="text-center p-10">Loading...</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <Link to={createPageUrl("OrgDashboard")} className="inline-flex items-center gap-1.5 text-sm text-black/40 hover:text-black mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Dashboard
      </Link>
      
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Ticket className="w-6 h-6 text-[#144fd9]" /> Event Ticketing & Check-In
          </h1>
          <p className="text-black/50 text-sm mt-1">Manage attendees and scan tickets</p>
        </div>
      </div>

      <div className="bg-white border border-black/10 rounded-2xl p-6 mb-8">
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
            <Input 
              placeholder="Search by name, email, or confirmation code (e.g. GAIN-123456)..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Button onClick={() => setScanning(true)} className="bg-black text-white w-full sm:w-auto">
            <QrCode className="w-4 h-4 mr-2" /> Scan QR
          </Button>
          <Select value={selectedEventId} onValueChange={setSelectedEventId}>
            <SelectTrigger className="w-full sm:w-64">
              <SelectValue placeholder="All Events" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Events</SelectItem>
              {events.map(ev => (
                <SelectItem key={ev.id} value={ev.id}>{ev.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <div className="text-center py-10 text-black/40">Loading attendees...</div>
        ) : filteredRsvps.length === 0 ? (
          <div className="text-center py-12 text-black/30">
            <QrCode className="w-10 h-10 mx-auto mb-3 opacity-20" />
            <p>No attendees found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-black/5 text-xs uppercase font-semibold text-black/50">
                <tr>
                  <th className="px-4 py-3 rounded-tl-lg">Attendee</th>
                  <th className="px-4 py-3">Event</th>
                  <th className="px-4 py-3">Ticket / Payment</th>
                  <th className="px-4 py-3">Confirmation #</th>
                  <th className="px-4 py-3 text-center rounded-tr-lg">Check-In Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-black/5">
                {filteredRsvps.map((rsvp) => {
                  const eventName = events.find(e => e.id === rsvp.event_id)?.title || "Unknown Event";
                  return (
                    <tr key={rsvp.id} className={`hover:bg-black/[0.02] transition-colors ${rsvp.checked_in ? 'bg-green-50/30' : ''}`}>
                      <td className="px-4 py-3">
                        <p className="font-semibold">{rsvp.attendee_name}</p>
                        <p className="text-[10px] text-black/40">{rsvp.user_email}</p>
                      </td>
                      <td className="px-4 py-3 text-xs text-black/70 max-w-[200px] truncate" title={eventName}>
                        {eventName}
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs font-medium">{rsvp.ticket_type_name || "General Admission"}</p>
                        <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${
                          rsvp.payment_status === 'paid' ? 'bg-green-100 text-green-700' : 
                          rsvp.payment_status === 'free' ? 'bg-blue-100 text-blue-700' : 
                          'bg-yellow-100 text-yellow-700'
                        }`}>
                          {rsvp.payment_status || "Free"}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-black/60">
                        {rsvp.confirmation_code}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {rsvp.checked_in ? (
                          <Button 
                            variant="outline" 
                            size="sm" 
                            onClick={() => toggleCheckIn(rsvp)}
                            className="bg-green-50 text-green-700 border-green-200 hover:bg-green-100 w-full"
                          >
                            <CheckCircle2 className="w-4 h-4 mr-1.5" /> Checked In
                          </Button>
                        ) : (
                          <Button 
                            variant="default" 
                            size="sm" 
                            onClick={() => toggleCheckIn(rsvp)}
                            className="w-full"
                          >
                            Check In
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Dialog open={scanning} onOpenChange={setScanning}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Scan Ticket QR Code</DialogTitle>
          </DialogHeader>
          <div id="reader" className="w-full overflow-hidden rounded-xl border border-black/10"></div>
          <Button variant="outline" onClick={() => setScanning(false)} className="w-full mt-4">
            Cancel
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}