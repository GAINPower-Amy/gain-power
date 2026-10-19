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
import PromotedEventsSection from "@/components/events/PromotedEventsSection";
import { publicList } from "@/lib/publicContent";

const US_STATES = [
  { code: "AL", name: "Alabama" }, { code: "AK", name: "Alaska" }, { code: "AZ", name: "Arizona" },
  { code: "AR", name: "Arkansas" }, { code: "CA", name: "California" }, { code: "CO", name: "Colorado" },
  { code: "CT", name: "Connecticut" }, { code: "DE", name: "Delaware" }, { code: "DC", name: "District of Columbia" },
  { code: "FL", name: "Florida" }, { code: "GA", name: "Georgia" }, { code: "HI", name: "Hawaii" },
  { code: "ID", name: "Idaho" }, { code: "IL", name: "Illinois" }, { code: "IN", name: "Indiana" },
  { code: "IA", name: "Iowa" }, { code: "KS", name: "Kansas" }, { code: "KY", name: "Kentucky" },
  { code: "LA", name: "Louisiana" }, { code: "ME", name: "Maine" }, { code: "MD", name: "Maryland" },
  { code: "MA", name: "Massachusetts" }, { code: "MI", name: "Michigan" }, { code: "MN", name: "Minnesota" },
  { code: "MS", name: "Mississippi" }, { code: "MO", name: "Missouri" }, { code: "MT", name: "Montana" },
  { code: "NE", name: "Nebraska" }, { code: "NV", name: "Nevada" }, { code: "NH", name: "New Hampshire" },
  { code: "NJ", name: "New Jersey" }, { code: "NM", name: "New Mexico" }, { code: "NY", name: "New York" },
  { code: "NC", name: "North Carolina" }, { code: "ND", name: "North Dakota" }, { code: "OH", name: "Ohio" },
  { code: "OK", name: "Oklahoma" }, { code: "OR", name: "Oregon" }, { code: "PA", name: "Pennsylvania" },
  { code: "RI", name: "Rhode Island" }, { code: "SC", name: "South Carolina" }, { code: "SD", name: "South Dakota" },
  { code: "TN", name: "Tennessee" }, { code: "TX", name: "Texas" }, { code: "UT", name: "Utah" },
  { code: "VT", name: "Vermont" }, { code: "VA", name: "Virginia" }, { code: "WA", name: "Washington" },
  { code: "WV", name: "West Virginia" }, { code: "WI", name: "Wisconsin" }, { code: "WY", name: "Wyoming" },
];

export default function Events() {
  const { user } = useAuth();
  const [viewMode, setViewMode] = useState("list");
  const [search, setSearch] = useState("");
  const [locType, setLocType] = useState("all");
  const [stateFilter, setStateFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [hostFilter, setHostFilter] = useState("all");
  const [showPast, setShowPast] = useState(false);
  const stateFilterState = stateFilter !== "all" ? US_STATES.find((s) => s.code === stateFilter) : null;

  const { data: events = [], isLoading } = useQuery({
    queryKey: ["all-events"],
    queryFn: () => publicList("Event", { status: "published" }, "start_time", 200),
  });

  // Resolve the hosting Organization for each event from its org_id link.
  const orgIds = useMemo(
    () => Array.from(new Set(events.map((e) => e.org_id).filter(Boolean))),
    [events]
  );
  const { data: orgs = [] } = useQuery({
    queryKey: ["event-host-orgs", orgIds.join(",")],
    queryFn: async () => {
      if (!orgIds.length) return [];
      const res = await base44.entities.Organization.filter(
        { id: { $in: orgIds } },
        { fields: ["org_name", "slug", "logo"], limit: 200 }
      );
      return Array.isArray(res) ? res : res.items || [];
    },
    enabled: orgIds.length > 0,
  });
  const orgById = useMemo(
    () => Object.fromEntries(orgs.map((o) => [o.id, o])),
    [orgs]
  );

  // Distinct host organizations that actually have events, for the Host filter.
  const hostOptions = useMemo(() => {
    const linked = orgs
      .filter((o) => o.org_name)
      .map((o) => ({ id: o.id, name: o.org_name }))
      .sort((a, b) => a.name.localeCompare(b.name));
    const hasUnlinked = events.some((e) => !e.org_id);
    return [...linked, ...(hasUnlinked ? [{ id: "gain_power", name: "GAIN Power" }] : [])];
  }, [orgs, events]);

  const filtered = useMemo(() => {
    let result = [...events];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter((e) => e.title?.toLowerCase().includes(q) || e.org_name?.toLowerCase().includes(q) || e.location?.toLowerCase().includes(q));
    }
    if (dateFrom) {
      const from = new Date(dateFrom + "T00:00:00");
      result = result.filter((e) => new Date(e.start_time) >= from);
    }
    if (dateTo) {
      const to = new Date(dateTo + "T23:59:59");
      result = result.filter((e) => new Date(e.start_time) <= to);
    }
    if (locType !== "all") result = result.filter((e) => e.event_type === locType);
    if (hostFilter !== "all") {
      result = hostFilter === "gain_power"
        ? result.filter((e) => !e.org_id)
        : result.filter((e) => e.org_id === hostFilter);
    }
    if (stateFilter !== "all") {
      const st = US_STATES.find((s) => s.code === stateFilter);
      const needles = st ? [st.code.toLowerCase(), st.name.toLowerCase()] : [];
      result = result.filter((e) => {
        const loc = (e.location || "").toLowerCase();
        return needles.some((n) => loc.includes(n));
      });
    }
    // Upcoming first: hide events that have already ended unless the visitor asks for them.
    if (!showPast) {
      const now = new Date();
      result = result.filter((e) => {
        const ref = e.end_time || e.start_time;
        return ref ? new Date(ref) >= now : true;
      });
    }
    result.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || new Date(a.start_time) - new Date(b.start_time));
    return result;
  }, [events, search, locType, stateFilter, dateFrom, dateTo, hostFilter, showPast]);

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

      <PromotedEventsSection />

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
        <div className="border border-black/10 rounded-xl p-5 mb-6 flex flex-wrap gap-8">
          <div>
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
          <div>
            <label className="text-xs font-semibold text-black/50 uppercase tracking-wider">Host</label>
            <Select value={hostFilter} onValueChange={setHostFilter}>
              <SelectTrigger className="mt-2 w-48 rounded-lg border-black/10"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All hosts</SelectItem>
                {hostOptions.map((h) => (
                  <SelectItem key={h.id} value={h.id}>{h.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs font-semibold text-black/50 uppercase tracking-wider">State</label>
            <Select value={stateFilter} onValueChange={setStateFilter}>
              <SelectTrigger className="mt-2 w-48 rounded-lg border-black/10"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All states</SelectItem>
                {US_STATES.map((s) => (
                  <SelectItem key={s.code} value={s.code}>{s.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="text-xs font-semibold text-black/50 uppercase tracking-wider">From Date</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              className="mt-2 w-44 rounded-lg border border-black/10 px-3 py-2 text-sm focus:outline-none focus:border-black/30"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-black/50 uppercase tracking-wider">To Date</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              className="mt-2 w-44 rounded-lg border border-black/10 px-3 py-2 text-sm focus:outline-none focus:border-black/30"
            />
          </div>
        </div>
      )}

      {viewMode === "calendar" && (
        <div className="border border-black/10 rounded-2xl p-4 mb-6">
          <CalendarView events={filtered} />
        </div>
      )}

      {viewMode === "list" && (
        <div className="flex items-center justify-between gap-3 mb-4">
          <p className="text-xs text-black/40">
            {filtered.length} {showPast ? "" : "upcoming "}event{filtered.length !== 1 ? "s" : ""}
          </p>
          <button
            onClick={() => setShowPast((v) => !v)}
            className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors ${
              showPast ? "border-black/30 text-black bg-black/5" : "border-black/10 text-black/40 hover:text-black hover:border-black/30"
            }`}
          >
            {showPast ? "Showing past events" : "Show past events"}
          </button>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3">{Array(4).fill(0).map((_, i) => <div key={i} className="h-20 bg-black/[0.02] border border-black/8 rounded-xl animate-pulse" />)}</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20"><Calendar className="w-12 h-12 text-black/10 mx-auto" /><p className="mt-4 text-black/40">No events found.</p></div>
      ) : viewMode === "list" ? (
        <div className="space-y-3">{filtered.map((ev) => <EventCard key={ev.id} event={ev} hostOrg={ev.org_id ? orgById[ev.org_id] : undefined} />)}</div>
      ) : null
      }

      <div className="mt-12">
        <MobilizeEventsFeed
          search={search}
          locType={locType}
          stateCode={stateFilter}
          stateName={stateFilterState?.name || ""}
        />
      </div>
    </div>
  );
}