import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, BadgeCheck, Building2, Check, HeartHandshake, MapPin, Repeat2, UserRoundCheck } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { publicList } from "@/lib/publicContent";
import { Button } from "@/components/ui/button";
import RFPRequestDialog from "@/components/directory/RFPRequestDialog";

const POSITION_LABELS = {
  politically_specialized: "Politically Specialized",
  politically_experienced: "Politically Experienced",
  general_market_supplier: "General-Market Supplier",
};

const AVAILABILITY_LABELS = {
  accepting_clients: "Accepting Clients",
  limited_availability: "Limited Availability",
  at_capacity: "At Capacity",
};

export default function MarketplaceCompare() {
  const ids = useMemo(() => new URLSearchParams(window.location.search).get("ids")?.split(",").map(id => id.trim()).filter(Boolean).slice(0, 4) || [], []);
  const [rfpOpen, setRfpOpen] = useState(false);

  const { data: orgs = [], isLoading } = useQuery({
    queryKey: ["marketplace-compare-orgs", ids.join("|")],
    queryFn: async () => {
      const all = await publicList("Organization", {}, "org_name", 500);
      return ids.map(id => all.find(org => org.id === id)).filter(Boolean);
    },
    enabled: ids.length > 0,
  });

  const { data: services = [] } = useQuery({
    queryKey: ["marketplace-compare-services", ids.join("|")],
    queryFn: () => base44.entities.ProviderService.filter({ provider_type: "organization", provider_org_id: { $in: ids }, status: "active" }, "provider_name", 500),
    enabled: ids.length > 0,
  });

  const { data: categories = [] } = useQuery({
    queryKey: ["marketplace-compare-categories"],
    queryFn: () => base44.entities.ServiceCategory.filter({ status: "active" }, "sort_order", 500),
  });

  const { data: trustSignals = {} } = useQuery({
    queryKey: ["marketplace-compare-trust", ids.join("|")],
    queryFn: async () => {
      const response = await base44.functions.invoke("getMarketplaceTrustSignals", { org_ids: ids });
      return response?.data?.signals || {};
    },
    enabled: ids.length > 0,
  });

  const categoryMap = useMemo(() => new Map(categories.map(c => [c.slug, c.name])), [categories]);
  const serviceMap = useMemo(() => {
    const map = new Map();
    for (const id of ids) map.set(id, services.filter(s => s.provider_org_id === id));
    return map;
  }, [ids, services]);

  if (isLoading) return <div className="max-w-6xl mx-auto px-4 py-16 text-center text-black/40">Loading comparison…</div>;

  if (orgs.length < 2) {
    return <div className="max-w-3xl mx-auto px-4 py-16 text-center"><h1 className="text-2xl font-bold">Choose at least two providers to compare.</h1><Link to="/ServicesHub?mode=organization"><Button className="mt-5 rounded-full">Back to Marketplace</Button></Link></div>;
  }

  const rows = [
    ["Political fit", (org) => POSITION_LABELS[org.provider_market_position] || "Not specified"],
    ["Democratic / progressive only", (org) => org.progressive_clients_only ? <Check className="w-4 h-4 inline" /> : "Not specified"],
    ["Availability", (org) => AVAILABILITY_LABELS[org.availability_status] || "See services"],
    ["Location", (org) => org.primary_location || (org.remote_only ? "Remote" : "Not specified")],
    ["States served", (org) => Array.isArray(org.states_served) && org.states_served.length ? org.states_served.slice(0, 8).join(", ") + (org.states_served.length > 8 ? "…" : "") : "Not specified"],
    ["Ownership", (org) => [org.women_owned && "Women-Owned", org.black_owned && "Black-Owned", org.latino_owned && "Latino-Owned", org.aapi_owned && "AAPI-Owned", org.lgbtq_owned && "LGBTQ+-Owned", org.veteran_owned && "Veteran-Owned"].filter(Boolean).join(" · ") || "Not specified"],
    ["Recommendations", (org) => trustSignals[org.id]?.recommendation_count || 0],
    ["Verified experiences", (org) => trustSignals[org.id]?.verified_count || 0],
    ["Repeat relationships", (org) => trustSignals[org.id]?.repeat_relationship_count || 0],
    ["References available", (org) => trustSignals[org.id]?.reference_available_count || 0],
    ["Recommended for", (org) => trustSignals[org.id]?.top_strength_tags?.length ? trustSignals[org.id].top_strength_tags.join(", ") : "No recommendation themes yet"],
    ["Services", (org) => {
      const items = serviceMap.get(org.id) || [];
      const names = [...new Set(items.map(s => categoryMap.get(s.service_category_slug) || s.title).filter(Boolean))];
      return names.slice(0, 8).join(", ") + (names.length > 8 ? "…" : "");
    }],
  ];

  return (
    <div className="min-h-screen bg-[#f7f4ef]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <Link to="/ServicesHub?mode=organization" className="inline-flex items-center gap-2 text-sm text-black/50 hover:text-black"><ArrowLeft className="w-4 h-4" /> Back to Marketplace</Link>
        <div className="mt-5 flex flex-col md:flex-row md:items-end md:justify-between gap-4">
          <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#144fd9]">GAIN Marketplace</p><h1 className="text-3xl md:text-5xl font-black mt-2">Compare providers</h1><p className="text-black/50 mt-2 max-w-3xl">Side-by-side comparison emphasizes fit and positive professional evidence. GAIN does not use public negative star scores for professional providers.</p></div>
          <Button onClick={() => setRfpOpen(true)} className="rounded-full bg-black text-white hover:bg-black/80">Request proposals from selected providers</Button>
        </div>

        <div className="mt-8 overflow-x-auto rounded-2xl border border-[#ded8cf] bg-white shadow-sm">
          <table className="w-full min-w-[900px] border-collapse">
            <thead><tr><th className="w-48 p-4 text-left text-xs uppercase tracking-wider text-black/40 border-b border-r border-black/5">Compare</th>{orgs.map(org => <th key={org.id} className="min-w-[220px] p-5 text-left align-top border-b border-r last:border-r-0 border-black/5"><div className="flex items-start gap-3"><div className="w-12 h-12 rounded-xl border bg-white overflow-hidden flex items-center justify-center shrink-0">{org.logo ? <img src={org.logo} alt="" className="w-full h-full object-cover"/> : <Building2 className="w-5 h-5 text-black/20"/>}</div><div><Link to={`/org/${org.slug || org.id}`} className="font-bold text-lg hover:underline">{org.org_name}</Link>{org.primary_location && <p className="text-xs text-black/45 mt-1 inline-flex items-center gap-1"><MapPin className="w-3 h-3"/>{org.primary_location}</p>}</div></div>{trustSignals[org.id]?.recommendation_count > 0 && <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] text-green-800"><span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-1"><HeartHandshake className="w-3 h-3"/>{trustSignals[org.id].recommendation_count} recs</span>{trustSignals[org.id].verified_count > 0 && <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-1"><BadgeCheck className="w-3 h-3"/>{trustSignals[org.id].verified_count} verified</span>}{trustSignals[org.id].repeat_relationship_count > 0 && <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-1"><Repeat2 className="w-3 h-3"/>{trustSignals[org.id].repeat_relationship_count} repeat</span>}{trustSignals[org.id].reference_available_count > 0 && <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2 py-1"><UserRoundCheck className="w-3 h-3"/>{trustSignals[org.id].reference_available_count} refs</span>}</div>}</th>)}</tr></thead>
            <tbody>{rows.map(([label, render]) => <tr key={label}><th className="p-4 text-left align-top text-sm font-semibold text-black/55 bg-[#fbf8f3] border-r border-b border-black/5">{label}</th>{orgs.map(org => <td key={org.id} className="p-4 align-top text-sm text-black/70 border-r last:border-r-0 border-b border-black/5">{render(org)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      </div>
      <RFPRequestDialog isOpen={rfpOpen} onClose={() => setRfpOpen(false)} selectedVendors={orgs} />
    </div>
  );
}
