import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Users, CheckCircle2, Circle, Search, Download } from "lucide-react";

export default function AttendeeList({ eventId, user, isOrganizer }) {
  const [search, setSearch] = useState("");
  const [checkingIn, setCheckingIn] = useState(null);
  const queryClient = useQueryClient();

  const { data: rsvps = [], isLoading } = useQuery({
    queryKey: ["attendee-list", eventId],
    queryFn: () => base44.entities.EventRSVP.filter({ event_id: eventId }),
    enabled: !!isOrganizer,
  });

  if (!isOrganizer) return null;

  const going = rsvps.filter(r => r.rsvp_status === "going");
  const interested = rsvps.filter(r => r.rsvp_status === "interested");
  const checkedIn = going.filter(r => r.checked_in);

  const filtered = going.filter(r =>
    !search ||
    r.attendee_name?.toLowerCase().includes(search.toLowerCase()) ||
    r.user_email?.toLowerCase().includes(search.toLowerCase()) ||
    r.confirmation_code?.toLowerCase().includes(search.toLowerCase())
  );

  const handleCheckIn = async (rsvp) => {
    setCheckingIn(rsvp.id);
    await base44.entities.EventRSVP.update(rsvp.id, { checked_in: !rsvp.checked_in });
    queryClient.invalidateQueries(["attendee-list", eventId]);
    setCheckingIn(null);
  };

  const exportCSV = () => {
    const rows = [["Name", "Email", "Ticket", "Confirmation", "Checked In"]];
    going.forEach(r => rows.push([
      r.attendee_name || "", r.user_email, r.ticket_type_name || "General",
      r.confirmation_code || "", r.checked_in ? "Yes" : "No"
    ]));
    const csv = rows.map(r => r.map(c => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `attendees-${eventId}.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mt-10 border border-black/10 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="bg-black px-6 py-4 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-white/80" />
          <span className="text-sm font-bold text-white">Attendee List</span>
          <span className="text-xs text-white/70 ml-1">Organizer View</span>
        </div>
        <div className="flex items-center gap-3 text-xs text-white/80">
          <span>{going.length} going · {interested.length} interested · {checkedIn.length} checked in</span>
          <button onClick={exportCSV} className="flex items-center gap-1 font-semibold text-white hover:text-[#12ccf7] transition-colors">
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="px-6 py-3 border-b border-black/8 bg-black/[0.01]">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-black/30" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name, email, or confirmation code..."
            className="w-full pl-8 pr-4 py-2 text-sm text-black bg-white placeholder:text-black/40 border border-black/10 rounded-lg focus:outline-none focus:border-black/30"
          />
        </div>
      </div>

      {/* List */}
      {isLoading ? (
        <div className="px-6 py-8 text-center text-sm text-black/30">Loading attendees…</div>
      ) : filtered.length === 0 ? (
        <div className="px-6 py-8 text-center text-sm text-black/30">
          {going.length === 0 ? "No attendees yet." : "No results match your search."}
        </div>
      ) : (
        <div className="divide-y divide-black/5 max-h-96 overflow-y-auto">
          {filtered.map(rsvp => (
            <div key={rsvp.id} className={`flex items-center justify-between px-6 py-3 transition-colors ${rsvp.checked_in ? "bg-green-50" : "hover:bg-black/[0.01]"}`}>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{rsvp.attendee_name || rsvp.user_email}</p>
                <p className="text-xs text-black/40 truncate">
                  {rsvp.user_email}
                  {rsvp.ticket_type_name && ` · ${rsvp.ticket_type_name}`}
                  {rsvp.confirmation_code && <span className="font-mono ml-1 text-black/30">{rsvp.confirmation_code}</span>}
                </p>
              </div>
              <button
                onClick={() => handleCheckIn(rsvp)}
                disabled={checkingIn === rsvp.id}
                className="ml-4 flex items-center gap-1.5 text-xs font-semibold transition-colors shrink-0"
              >
                {rsvp.checked_in
                  ? <><CheckCircle2 className="w-5 h-5 text-green-500" /><span className="text-green-600">Checked In</span></>
                  : <><Circle className="w-5 h-5 text-black/20" /><span className="text-black/40 hover:text-black">Check In</span></>
                }
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}