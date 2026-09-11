import React, { useState, useMemo, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Search, Building2, MapPin, ExternalLink, ArrowUpRight } from "lucide-react";

const CONSULTANT_TYPES = [
  "political_consulting",
  "tech_data_vendor",
  "creative_media_vendor",
  "legal_compliance_accounting",
  "fundraising_vendor",
  "field_organizing_vendor",
  "training_coaching",
  "other"
];

const US_STATES = ["Alabama","Alaska","Arizona","Arkansas","California","Colorado","Connecticut","Delaware","Florida","Georgia","Hawaii","Idaho","Illinois","Indiana","Iowa","Kansas","Kentucky","Louisiana","Maine","Maryland","Massachusetts","Michigan","Minnesota","Mississippi","Missouri","Montana","Nebraska","Nevada","New Hampshire","New Jersey","New Mexico","New York","North Carolina","North Dakota","Ohio","Oklahoma","Oregon","Pennsylvania","Rhode Island","South Carolina","South Dakota","Tennessee","Texas","Utah","Vermont","Virginia","Washington","West Virginia","Wisconsin","Wyoming"];

const ORG_TYPE_LABELS = {
  political_consulting: "Political Consulting",
  tech_data_vendor: "Technology & Data",
  creative_media_vendor: "Creative & Media",
  legal_compliance_accounting: "Legal & Compliance",
  fundraising_vendor: "Fundraising",
  field_organizing_vendor: "Field & Organizing",
  training_coaching: "Training & Coaching",
  other: "Other Services"
};

function logoFallback(name) {
  const initials = (name || "?")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return initials;
}

export default function ConsultantDirectoryEmbed() {
  const urlParams = new URLSearchParams(window.location.search);
  const [search, setSearch] = useState(urlParams.get("q") || "");
  const [stateFilter, setStateFilter] = useState(urlParams.get("state") || "");
  const [typeFilter, setTypeFilter] = useState(urlParams.get("type") || "");
  const limit = parseInt(urlParams.get("limit") || "50", 10);

  const { data: orgs = [], isLoading } = useQuery({
    queryKey: ["embed-consultants"],
    queryFn: () =>
      base44.entities.Organization.filter(
        { status: "approved", org_type: { $in: CONSULTANT_TYPES } },
        "-created_date",
        300
      )
  });

  const availableStates = useMemo(() => {
    const set = new Set();
    orgs.forEach((o) => Array.isArray(o.states_served) && o.states_served.forEach((s) => set.add(s)));
    return US_STATES.filter((s) => set.has(s));
  }, [orgs]);

  const filtered = useMemo(() => {
    let result = [...orgs];
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (o) =>
          o.org_name?.toLowerCase().includes(q) ||
          o.tagline?.toLowerCase().includes(q) ||
          (Array.isArray(o.tags) && o.tags.some((t) => t.toLowerCase().includes(q))) ||
          o.primary_location?.toLowerCase().includes(q)
      );
    }
    if (stateFilter) result = result.filter((o) => Array.isArray(o.states_served) && o.states_served.includes(stateFilter));
    if (typeFilter) result = result.filter((o) => o.org_type === typeFilter);
    // featured/membership prioritization
    const tier = { large: 4, medium: 3, small: 2, none: 1 };
    result.sort((a, b) => (tier[b.membership_plan] || 0) - (tier[a.membership_plan] || 0) || (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    return result.slice(0, limit);
  }, [orgs, search, stateFilter, typeFilter, limit]);

  const appOrigin = window.location.origin;

  return (
    <div className="font-sans bg-white text-black" style={{ fontFamily: "Poppins, system-ui, sans-serif" }}>
      {/* Header */}
      <div className="sticky top-0 z-10 bg-white border-b border-black/10">
        <div className="flex items-center justify-between px-4 py-3 gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <img
              src="https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/71164d9b0_BlackSquarebackgroundFisticonforbase55.png"
              alt="GAIN Power"
              className="w-7 h-7 rounded-md object-cover shrink-0"
            />
            <div className="min-w-0">
              <p className="font-bold text-sm leading-tight truncate">Consultant Directory</p>
              <p className="text-[10px] text-black/40 leading-tight">by GAIN Power</p>
            </div>
          </div>
          <a
            href={appOrigin}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-semibold text-[#144fd9] hover:underline flex items-center gap-1 shrink-0"
          >
            Join <ArrowUpRight className="w-3 h-3" />
          </a>
        </div>
        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-2 px-4 pb-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-black/30" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search firms, services, tools..."
              className="w-full pl-9 pr-3 py-2 border border-black/10 rounded-lg text-xs focus:outline-none focus:border-black/30"
            />
          </div>
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="border border-black/10 rounded-lg text-xs px-2 py-2 focus:outline-none bg-white"
          >
            <option value="">All states</option>
            {availableStates.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="border border-black/10 rounded-lg text-xs px-2 py-2 focus:outline-none bg-white"
          >
            <option value="">All types</option>
            {CONSULTANT_TYPES.map((t) => (
              <option key={t} value={t}>{ORG_TYPE_LABELS[t]}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Results */}
      <div className="p-4">
        <p className="text-[11px] text-black/40 mb-3">{filtered.length} consultant{filtered.length !== 1 ? "s" : ""}</p>
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {Array(6).fill(0).map((_, i) => (
              <div key={i} className="border border-black/8 rounded-xl h-32 animate-pulse bg-black/[0.02]" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <Building2 className="w-10 h-10 text-black/10 mx-auto" />
            <p className="mt-3 text-xs text-black/40">No consultants found matching your criteria.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {filtered.map((org) => (
              <a
                key={org.id}
                href={`${appOrigin}/org/${org.slug || org.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group block border border-black/10 rounded-xl p-3 hover:border-[#12ccf7] hover:shadow-sm transition-all"
              >
                <div className="flex items-start gap-3">
                  {org.logo ? (
                    <img src={org.logo} alt={org.org_name} className="w-11 h-11 rounded-lg object-cover shrink-0 border border-black/5" />
                  ) : (
                    <div className="w-11 h-11 rounded-lg bg-slate-900 text-white flex items-center justify-center text-sm font-bold shrink-0">
                      {logoFallback(org.org_name)}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-sm leading-tight truncate">{org.org_name}</p>
                      <ExternalLink className="w-3 h-3 text-black/20 group-hover:text-[#12ccf7] shrink-0 mt-0.5" />
                    </div>
                    {org.tagline && <p className="text-[11px] text-black/50 leading-snug line-clamp-2 mt-0.5">{org.tagline}</p>}
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      {org.org_type && (
                        <span className="text-[10px] bg-[#12ccf7]/10 text-[#0a7a96] px-1.5 py-0.5 rounded font-medium">
                          {ORG_TYPE_LABELS[org.org_type] || org.org_type}
                        </span>
                      )}
                      {org.primary_location && (
                        <span className="text-[10px] text-black/40 flex items-center gap-0.5">
                          <MapPin className="w-2.5 h-2.5" /> {org.primary_location}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </a>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="border-t border-black/10 px-4 py-3 flex items-center justify-between">
        <p className="text-[10px] text-black/40">Log in to contact consultants or request proposals.</p>
        <a
          href={`${appOrigin}/login`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[11px] font-bold bg-[#12ccf7] text-black px-3 py-1.5 rounded-full hover:bg-[#12ccf7]/90"
        >
          Log in
        </a>
      </div>
    </div>
  );
}