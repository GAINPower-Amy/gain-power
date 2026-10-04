import React, { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/AuthContext";
import { Search, SlidersHorizontal, X, Calendar, List, Plus } from "lucide-react";
import CalendarView from "../components/events/CalendarView";
import PendingEventsSection from "@/components/events/PendingEventsSection";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import EventCard from "../components/shared/EventCard";
import MobilizeEventsFeed from "@/components/events/MobilizeEventsFeed";
import { publicList } from "@/lib/publicContent";

export default function Events() {
  const { user } = useAuth();
  const [viewMode, setViewMode] = useState("list");
  const [search, setSearch] = useState("");
  const [locType, setLocType] = useState("all");
  const [showFilters, setShowFilters] = useState(false);

  const { data: events = [], isLoading } = useQuery({
    queryKey: ["all-events"],
    queryFn: () => publicList("Event", { status: "published" }, "start_datetime", 200),
  });

  const filtered = useMemo(() => {
    let result = [...events];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((e) => e.title?.toLowerCase().includes(q) || e.org_name?.toLowerCase().includes(q) || e.location?.toLowerCase().includes(q));
    }
    if (locType !== "all") result = result.filter((e) => e.event_type === locType);
    result.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || new Date(a.start_time) - new Date(b.start_time));
    return result;
  }, [events, search, locType]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Events</h1>
          <p className="text-black/50 mt-2">Conferences, meetups, trainings, and more</p>
        </div>
        <div className="flex items-center gap-3">
          {user && (
            <Link to="/EventCreate">
              <Button className="bg-[#12ccf7] hover:bg-[#12ccf7]/90 text-black font-bold">
                <Plus className="w-4 h-4 mr-1" /> Create Event
              </Button>
            </Link>
          )}
          <div className="flex gap-1 border border-black/10 rounded-xl p-1">
            <button onClick={() => setViewMode("list")} className={`p-2 rounded-lg transition-colors ${viewMode === "list" ? "bg-black text-white" : "text-black/40 hover:text-black"}`}><List className="w-4 h-4" /></button>
            <button onClick={() => setViewMode("calendar")} className={`p-2 rounded-lg transition-colors ${viewMode === "calendar" ? "bg-black text-white" : "text-black/40 hover:text-black"}`}><Calendar className="w-4 h-4" /></button>
          </div>
        </div>
      </div>

      {user && <PendingEventsSection />}

      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search events..."
            className="w-full pl-11 pr-4 py-3 border border-black/10 rounded-xl text-sm focus:outline-none focus:border-black/30" />
          {search && <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2"><X className="w-4 h-4 text-black/30" /></button>}
        </div>
        <Button variant="outline" onClick={() => setShowFilters(!showFilters)} className="rounded-xl border-black/10">
          <SlidersHorizontal className="w-4 h-4 mr-2" /> Filters
        </Button>
      </div>

      {showFilters && (
        <div className="border border-black/10 rounded-xl p-5 mb-6">
          <label className="text-xs font-semibold text-black/50 uppercase tracking-wider">Format</label>
          <Select value={locType} onValueChange={setLocType}>
            <SelectTrigger className="mt-2 w-40 rounded-lg border-black/10"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="virtual">Virtual</SelectItem>
              <SelectItem value="in_person">In-Person</SelectItem>
              <SelectItem value="hybrid">Hybrid</SelectItem>
            </SelectContent>
          </Select>
        </div>
      )}

      {viewMode === "calendar" && (
        <div className="border border-black/10 rounded-2xl p-4 mb-6">
          <CalendarView events={filtered} />
        </div>
      )}

      {viewMode === "list" && <p className="text-xs text-black/40 mb-4">{filtered.length} event{filtered.length !== 1 ? "s" : ""}</p>}

      {!search && (
        <div className="mb-12">
          <MobilizeEventsFeed />
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3">{Array(4).fill(0).map((_, i) => <div key={i} className="h-20 bg-black/[0.02] border border-black/8 rounded-xl animate-pulse" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20"><Calendar className="w-12 h-12 text-black/10 mx-auto" /><p className="mt-4 text-black/40">No events found.</p></div>
      ) : viewMode === "list" ? (
        <div className="space-y-3">{filtered.map((ev) => <EventCard key={ev.id} event={ev} />)}</div>
      ) : null
      }
    </div>
  );
}