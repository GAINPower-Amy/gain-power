import React, { useState, useMemo } from "react";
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

const GAIN_LOGO = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/71164d9b0_BlackSquarebackgroundFisticonforbase55.png";

function logoFallback(name) {
  return (name || "?").split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}

// Accept #hex or plain hex; return rgba string
function hexToRgba(hex, alpha = 1) {
  if (!hex) return `rgba(18,204,247,${alpha})`;
  let h = hex.replace("#", "").trim();
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  if (!/^[0-9a-fA-F]{6}$/.test(h)) return `rgba(18,204,247,${alpha})`;
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function useTheme() {
  const p = new URLSearchParams(window.location.search);
  return {
    accent: p.get("accent") || "#12ccf7",
    bg: p.get("bg") || "#ffffff",
    text: p.get("text") || "#000000",
    title: p.get("title") || "Consultant Directory",
    logo: p.get("logo") === "none" ? null : (p.get("logo") || GAIN_LOGO),
    header: (p.get("header") || "show") !== "hide",
    poweredby: (p.get("poweredby") || "show") !== "hide",
    cta: (p.get("cta") || "show") !== "hide",
    columns: p.get("columns") === "1" ? 1 : 2
  };
}

export default function ConsultantDirectoryEmbed() {
  const urlParams = new URLSearchParams(window.location.search);
  const [search, setSearch] = useState(urlParams.get("q") || "");
  const [stateFilter, setStateFilter] = useState(urlParams.get("state") || "");
  const [typeFilter, setTypeFilter] = useState(urlParams.get("type") || "");
  const limit = parseInt(urlParams.get("limit") || "50", 10);
  const theme = useTheme();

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
    // Neutral order: paid plans never change rank in the embeddable directory,
    // so it can't read as GAIN Power ranking or endorsing providers.
    result.sort((a, b) => (a.org_name || "").localeCompare(b.org_name || ""));
    return result.slice(0, limit);
  }, [orgs, search, stateFilter, typeFilter, limit]);

  const appOrigin = window.location.origin;
  const accent = theme.accent;
  const gridCols = theme.columns === 1 ? "1fr" : "1fr 1fr";

  return (
    <div style={{ fontFamily: "Poppins, system-ui, sans-serif", background: theme.bg, color: theme.text }}>
      {theme.header && (
        <div className="sticky top-0 z-10 border-b" style={{ background: theme.bg, borderColor: hexToRgba(theme.text, 0.1) }}>
          <div className="flex items-center justify-between px-4 py-3 gap-3">
            <div className="flex items-center gap-2 min-w-0">
              {theme.logo && (
                <img src={theme.logo} alt="" className="w-7 h-7 rounded-md object-cover shrink-0" />
              )}
              <div className="min-w-0">
                <p className="font-bold text-sm leading-tight truncate">{theme.title}</p>
                {!urlParams.get("title") && <p className="text-[10px] opacity-50 leading-tight">by GAIN Power</p>}
              </div>
            </div>
            {theme.cta && (
              <a
                href={appOrigin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] font-semibold flex items-center gap-1 shrink-0"
                style={{ color: accent }}
              >
                Join <ArrowUpRight className="w-3 h-3" />
              </a>
            )}
          </div>
          <div className="flex flex-col sm:flex-row gap-2 px-4 pb-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 opacity-40" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search firms, services, tools..."
                className="w-full pl-9 pr-3 py-2 border rounded-lg text-xs focus:outline-none"
                style={{ borderColor: hexToRgba(theme.text, 0.15), background: theme.bg, color: theme.text }}
              />
            </div>
            <select
              value={stateFilter}
              onChange={(e) => setStateFilter(e.target.value)}
              className="border rounded-lg text-xs px-2 py-2 focus:outline-none"
              style={{ borderColor: hexToRgba(theme.text, 0.15), background: theme.bg, color: theme.text }}
            >
              <option value="">All states</option>
              {availableStates.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="border rounded-lg text-xs px-2 py-2 focus:outline-none"
              style={{ borderColor: hexToRgba(theme.text, 0.15), background: theme.bg, color: theme.text }}
            >
              <option value="">All types</option>
              {CONSULTANT_TYPES.map((t) => <option key={t} value={t}>{ORG_TYPE_LABELS[t]}</option>)}
            </select>
          </div>
        </div>
      )}

      <div className="p-4">
        <p className="text-[11px] mb-3" style={{ color: hexToRgba(theme.text, 0.5) }}>{filtered.length} consultant{filtered.length !== 1 ? "s" : ""}</p>
        {isLoading ? (
          <div className="grid gap-3" style={{ gridTemplateColumns: gridCols }}>
            {Array(6).fill(0).map((_, i) => (
              <div key={i} className="border rounded-xl h-32 animate-pulse" style={{ borderColor: hexToRgba(theme.text, 0.08), background: hexToRgba(theme.text, 0.02) }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <Building2 className="w-10 h-10 mx-auto opacity-10" />
            <p className="mt-3 text-xs opacity-50">No consultants found matching your criteria.</p>
          </div>
        ) : (
          <div className="grid gap-3" style={{ gridTemplateColumns: gridCols }}>
            {filtered.map((org) => (
              <a
                key={org.id}
                href={`${appOrigin}/org/${org.slug || org.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="group block border rounded-xl p-3 transition-all"
                style={{ borderColor: hexToRgba(theme.text, 0.1) }}
                onMouseEnter={(e) => (e.currentTarget.style.borderColor = accent)}
                onMouseLeave={(e) => (e.currentTarget.style.borderColor = hexToRgba(theme.text, 0.1))}
              >
                <div className="flex items-start gap-3">
                  {org.logo ? (
                    <img src={org.logo} alt={org.org_name} className="w-11 h-11 rounded-lg object-cover shrink-0 border" style={{ borderColor: hexToRgba(theme.text, 0.05) }} />
                  ) : (
                    <div className="w-11 h-11 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 text-white" style={{ background: theme.text }}>
                      {logoFallback(org.org_name)}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="font-semibold text-sm leading-tight truncate">{org.org_name}</p>
                      <ExternalLink className="w-3 h-3 opacity-20 group-hover:opacity-100 shrink-0 mt-0.5" style={{ color: accent }} />
                    </div>
                    {org.tagline && <p className="text-[11px] leading-snug line-clamp-2 mt-0.5" style={{ color: hexToRgba(theme.text, 0.5) }}>{org.tagline}</p>}
                    <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                      {org.org_type && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded font-medium" style={{ background: hexToRgba(accent, 0.12), color: accent }}>
                          {ORG_TYPE_LABELS[org.org_type] || org.org_type}
                        </span>
                      )}
                      {org.primary_location && (
                        <span className="text-[10px] flex items-center gap-0.5" style={{ color: hexToRgba(theme.text, 0.4) }}>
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

      {(theme.poweredby || theme.cta) && (
        <div className="border-t px-4 py-3 flex items-center justify-between" style={{ borderColor: hexToRgba(theme.text, 0.1) }}>
          {theme.poweredby ? (
            <a href={appOrigin} target="_blank" rel="noopener noreferrer" className="text-[10px] flex items-center gap-1" style={{ color: hexToRgba(theme.text, 0.4) }}>
              Powered by <span className="font-semibold" style={{ color: accent }}>GAIN Power</span>
            </a>
          ) : <span />}
          {theme.cta && (
            <a
              href={`${appOrigin}/login`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[11px] font-bold px-3 py-1.5 rounded-full"
              style={{ background: accent, color: theme.bg }}
            >
              Log in
            </a>
          )}
        </div>
      )}
    </div>
  );
}