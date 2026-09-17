import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Building2, ShieldCheck, MapPin, ExternalLink, MessageSquare, BadgeCheck, Repeat2, UserRoundCheck, Scale, HeartHandshake, ChevronRight, Bookmark } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const PRICING_LABELS = {
  retainer: "Retainer",
  commission_percentage: "Commission",
  hourly: "Hourly",
  fixed_project: "Fixed Project",
  subscription: "Subscription",
  usage_based: "Usage Based",
  custom_proposal: "Custom Proposal",
  free: "Free",
  other: "Custom Pricing",
};

const TYPE_GRADIENTS = {
  political_consulting: "linear-gradient(135deg, #8b5cf6, #7c3aed)",
  tech_data_vendor: "linear-gradient(135deg, #3b82f6, #0891b2)",
  creative_media_vendor: "linear-gradient(135deg, #ec4899, #e11d48)",
  legal_compliance_accounting: "linear-gradient(135deg, #475569, #1e293b)",
  fundraising_vendor: "linear-gradient(135deg, #10b981, #0d9488)",
  field_organizing_vendor: "linear-gradient(135deg, #f97316, #d97706)",
  training_coaching: "linear-gradient(135deg, #6366f1, #2563eb)",
  other: "linear-gradient(135deg, #64748b, #334155)",
};

const ORG_TYPE_SHORT = {
  political_consulting: "CONSULTING",
  tech_data_vendor: "TECHNOLOGY",
  creative_media_vendor: "CREATIVE",
  legal_compliance_accounting: "LEGAL",
  fundraising_vendor: "FUNDRAISING",
  field_organizing_vendor: "FIELD",
  training_coaching: "TRAINING",
  other: "FIRM",
};

const getCoverGradient = (mode, org) => {
  if (mode === "individual") return "linear-gradient(135deg, #f59e0b, #ea580c)";
  if (mode === "technology_product") return "linear-gradient(135deg, #3b82f6, #0891b2)";
  return TYPE_GRADIENTS[org?.org_type] || TYPE_GRADIENTS.other;
};

const getCoverLabel = (mode, org) => {
  if (mode === "individual") return "FREELANCER";
  if (mode === "technology_product") return "TECHNOLOGY";
  return ORG_TYPE_SHORT[org?.org_type] || "FIRM";
};

/**
 * Marketplace provider card.
 * compact=true renders the short card (cover, name, one-line services, actions).
 * compact=false renders the detailed card with full service write-ups.
 */
export default function ProviderCard({
  entry,
  mode,
  meta,
  trust = {},
  confirmed,
  accepting,
  visibleServices,
  compact,
  categoryMap,
  tagMap,
  serviceTags,
  savedToShortlist,
  selectedForCompare,
  compareListLength,
  onToggleShortlist,
  onToggleCompare,
  onRequestIntro,
}) {
  const [logoError, setLogoError] = useState(false);
  const firstService = visibleServices[0];
  const hasMoreServices = entry.matchingServices.length > visibleServices.length;
  const featured = entry.matchingServices.some((service) => service.featured);
  const canRequestIntro = mode === "organization" && confirmed && firstService?.public_contact_allowed !== false && firstService?.request_quote_enabled !== false;
  const lastUpdated = mode === "organization" && (entry.provider.marketplace_last_confirmed_at || entry.provider.marketplace_last_updated_at);

  const shortlistButton = (size) => (
    <button
      type="button"
      onClick={onToggleShortlist}
      className={`rounded-full border ${size} font-semibold transition-all ${savedToShortlist ? "border-[#315d31] bg-[#f4fbf3] text-[#315d31]" : "border-black/10 text-black/55 hover:border-black/30"}`}
    >
      <Bookmark className="w-3 h-3 inline mr-1" />{savedToShortlist ? "Saved" : "Shortlist"}
    </button>
  );

  const compareButton = (size) => (
    <button
      type="button"
      onClick={onToggleCompare}
      className={`rounded-full border ${size} font-semibold transition-all ${selectedForCompare ? "border-[#144fd9] bg-[#eef3ff] text-[#144fd9]" : "border-black/10 text-black/55 hover:border-black/30"}`}
    >
      <Scale className="w-3 h-3 inline mr-1" />{selectedForCompare ? "Selected" : compareListLength >= 4 ? "Limit reached" : "Compare"}
    </button>
  );

  if (compact) {
    return (
      <article className="bg-white border border-[#ded8cf] rounded-2xl overflow-hidden flex flex-col hover:shadow-[0_10px_28px_rgba(30,25,20,0.10)] transition-all">
        <div className="h-14 relative overflow-hidden">
          {mode === "organization" && entry.provider.cover_image ? (
            <img src={entry.provider.cover_image} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center" style={{ background: getCoverGradient(mode, entry.provider) }}>
              <span className="text-white/20 text-xl font-black uppercase tracking-wider">{getCoverLabel(mode, entry.provider)}</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
          {featured && <Badge className="absolute top-2.5 right-2.5 bg-white text-black border-0 text-[10px] px-2 py-0.5">Featured</Badge>}
        </div>

        <div className="px-4 pb-4 flex flex-col flex-1">
          <div className="flex items-center justify-between gap-2 -mt-5 relative z-10">
            <div className="w-11 h-11 rounded-xl bg-white border-2 border-white shadow overflow-hidden flex items-center justify-center shrink-0">
              {meta.image && !logoError ? <img src={meta.image} alt={meta.name} className="w-full h-full object-cover" onError={() => setLogoError(true)} /> : <span className="text-lg font-black text-slate-400 uppercase">{meta.name?.[0]}</span>}
            </div>
            {accepting ? <span className="text-[10px] font-semibold rounded-full bg-[#eef7d5] text-[#35520b] border border-[#dcecb2] px-2 py-0.5">Accepting Clients</span> : !confirmed ? <span className="text-[10px] font-semibold rounded-full bg-[#f4f1eb] text-black/55 border border-[#ded8cf] px-2 py-0.5">GAIN Basic Listing</span> : null}
          </div>

          <div className="mt-2.5">
            <div className="flex items-center gap-1.5">
              <h2 className="font-serif text-[19px] leading-tight font-semibold tracking-[-0.02em] truncate">{meta.name}</h2>
              {meta.verified && <ShieldCheck className="w-3.5 h-3.5 text-[#144fd9] shrink-0" />}
            </div>
            {meta.subtitle && <p className="text-xs text-black/50 mt-1 line-clamp-1 leading-snug">{meta.subtitle}</p>}
            <div className="flex flex-wrap gap-x-2.5 gap-y-1 mt-2 text-[11px] text-black/45">
              {meta.location && <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" />{meta.location}</span>}
              {meta.marketPosition && <span className="font-semibold text-black/55">{meta.marketPosition}</span>}
              {meta.ownership.map((label) => <span key={label}>{label}</span>)}
              {meta.exclusiveFocus && <span className="text-[#144fd9] font-semibold">Democratic &amp; Progressive Only</span>}
            </div>
            {lastUpdated && <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[10px] text-black/45">
              {entry.provider.marketplace_last_confirmed_at && <span>Last confirmed {new Date(entry.provider.marketplace_last_confirmed_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</span>}
              {entry.provider.marketplace_last_updated_at && <span>Last updated {new Date(entry.provider.marketplace_last_updated_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</span>}
            </div>}
          </div>

          {mode === "organization" && (trust.recommendation_count > 0 || trust.verified_count > 0) && <div className="mt-3 rounded-lg border border-[#dcebdc] bg-[#f4fbf3] px-3 py-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[#315d31]">
            {trust.recommendation_count > 0 && <span className="inline-flex items-center gap-1 font-semibold"><HeartHandshake className="w-3 h-3" /> {trust.recommendation_count} recommendation{trust.recommendation_count !== 1 ? "s" : ""}</span>}
            {trust.verified_count > 0 && <span className="inline-flex items-center gap-1"><BadgeCheck className="w-3 h-3" /> {trust.verified_count} verified</span>}
            {trust.repeat_relationship_count > 0 && <span className="inline-flex items-center gap-1"><Repeat2 className="w-3 h-3" /> {trust.repeat_relationship_count} repeat</span>}
            {trust.reference_available_count > 0 && <span className="inline-flex items-center gap-1"><UserRoundCheck className="w-3 h-3" /> {trust.reference_available_count} reference{trust.reference_available_count !== 1 ? "s" : ""}</span>}
          </div>}

          <div className="mt-2.5">
            <p className="text-[11px] leading-snug text-black/70 line-clamp-2">
              <span className="font-semibold text-black/40">Services: </span>
              {visibleServices.map((service) => service.title).join(" · ")}
              {hasMoreServices ? ` · +${entry.matchingServices.length - visibleServices.length} more` : ""}
            </p>
          </div>

          <div className="mt-auto pt-3.5 space-y-2">
            <div className="flex gap-2">
              <Link to={meta.profileUrl} className="flex-1"><Button variant="outline" className="w-full rounded-full h-8 text-xs">View Provider <ChevronRight className="w-3.5 h-3.5 ml-1" /></Button></Link>
              {canRequestIntro && <Button onClick={() => onRequestIntro(firstService)} className="flex-1 rounded-full h-8 text-xs bg-black text-white hover:bg-black/80"><MessageSquare className="w-3.5 h-3.5 mr-1" /> Request Intro</Button>}
            </div>
            {(mode === "organization" || mode === "technology_product") && <div className="grid grid-cols-2 gap-2">
              {shortlistButton("px-2 py-1.5 text-[11px]")}
              {compareButton("px-2 py-1.5 text-[11px]")}
            </div>}
          </div>
          <div className="mt-2 flex items-center justify-between gap-2">
            {!confirmed && mode === "organization" && <p className="text-[10px] text-black/40">Basic listing — not yet claimed.</p>}
            {meta.website && <a href={meta.website} target="_blank" rel="noopener noreferrer" className="text-[11px] text-black/45 hover:text-black inline-flex items-center gap-1 shrink-0 ml-auto">Website <ExternalLink className="w-3 h-3" /></a>}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="bg-white border border-[#ded8cf] rounded-[22px] overflow-hidden flex flex-col hover:shadow-[0_10px_28px_rgba(30,25,20,0.10)] transition-all">
      <div className="h-24 relative overflow-hidden">
        {mode === "organization" && entry.provider.cover_image ? (
          <img src={entry.provider.cover_image} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center" style={{ background: getCoverGradient(mode, entry.provider) }}>
            <span className="text-white/20 text-2xl font-black uppercase tracking-wider">{getCoverLabel(mode, entry.provider)}</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent pointer-events-none" />
        {featured && <Badge className="absolute top-3 right-3 bg-white text-black border-0">Featured</Badge>}
      </div>

      <div className="p-6 pt-0 flex flex-col flex-1">
        <div className="flex items-end justify-between gap-3 -mt-8 relative z-10">
          <div className="w-16 h-16 rounded-2xl bg-white border-[3px] border-white shadow-md overflow-hidden flex items-center justify-center">
            {meta.image && !logoError ? <img src={meta.image} alt={meta.name} className="w-full h-full object-cover" onError={() => setLogoError(true)} /> : <span className="text-2xl font-black text-slate-400 uppercase">{meta.name?.[0]}</span>}
          </div>
          {accepting ? <span className="mb-1 text-[11px] font-semibold rounded-full bg-[#eef7d5] text-[#35520b] border border-[#dcecb2] px-2.5 py-1">Accepting Clients</span> : !confirmed ? <span className="mb-1 text-[11px] font-semibold rounded-full bg-[#f4f1eb] text-black/55 border border-[#ded8cf] px-2.5 py-1">GAIN Basic Listing</span> : null}
        </div>

        <div className="mt-4">
          <div className="flex items-center gap-2">
            <h2 className="font-serif text-[25px] leading-tight font-semibold tracking-[-0.02em]">{meta.name}</h2>
            {meta.verified && <ShieldCheck className="w-4 h-4 text-[#144fd9] shrink-0" />}
          </div>
          {meta.subtitle && <p className="text-sm text-black/50 mt-1.5 line-clamp-2 leading-relaxed">{meta.subtitle}</p>}
          <div className="flex flex-wrap gap-x-3 gap-y-1 mt-3 text-xs text-black/40">
            {meta.location && <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" />{meta.location}</span>}
            {meta.marketPosition && <span className="font-semibold text-black/55">{meta.marketPosition}</span>}
            {meta.ownership.map((label) => <span key={label}>{label}</span>)}
            {meta.exclusiveFocus && <span className="text-[#144fd9] font-semibold">Democratic &amp; Progressive Only</span>}
          </div>
          {lastUpdated && <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-black/45">
            {entry.provider.marketplace_last_confirmed_at && <span>Last confirmed {new Date(entry.provider.marketplace_last_confirmed_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</span>}
            {entry.provider.marketplace_last_updated_at && <span>Last updated {new Date(entry.provider.marketplace_last_updated_at).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}</span>}
          </div>}
        </div>

        {mode === "organization" && (trust.recommendation_count > 0 || trust.verified_count > 0) && <div className="mt-5 rounded-xl border border-[#dcebdc] bg-[#f4fbf3] p-3.5">
          <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#315d31]">
            {trust.recommendation_count > 0 && <span className="inline-flex items-center gap-1.5 font-semibold"><HeartHandshake className="w-3.5 h-3.5" /> {trust.recommendation_count} recommendation{trust.recommendation_count !== 1 ? "s" : ""}</span>}
            {trust.verified_count > 0 && <span className="inline-flex items-center gap-1.5"><BadgeCheck className="w-3.5 h-3.5" /> {trust.verified_count} verified</span>}
            {trust.repeat_relationship_count > 0 && <span className="inline-flex items-center gap-1.5"><Repeat2 className="w-3.5 h-3.5" /> {trust.repeat_relationship_count} repeat</span>}
            {trust.reference_available_count > 0 && <span className="inline-flex items-center gap-1.5"><UserRoundCheck className="w-3.5 h-3.5" /> {trust.reference_available_count} reference{trust.reference_available_count !== 1 ? "s" : ""}</span>}
          </div>
          {trust.top_strength_tags?.length > 0 && <div className="flex flex-wrap gap-1.5 mt-2.5">{trust.top_strength_tags.map(tag => <span key={tag} className="rounded-full bg-white border border-[#dcebdc] px-2 py-0.5 text-[10px] text-[#315d31]">Clients mention: {tag}</span>)}</div>}
        </div>}

        <div className="mt-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-black/35 mb-2">Services for hire</p>
          <div className="space-y-3">
            {visibleServices.map((service) => (
              <div key={service.id} className="border border-black/[0.07] rounded-xl p-3.5 bg-[#fcfbf8]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-semibold">{service.title}</h3>
                    <p className="text-[11px] text-[#144fd9] mt-0.5">{categoryMap.get(service.service_category_slug)?.name || service.service_category_slug}</p>
                  </div>
                  {service.pricing_model && <span className="text-[10px] text-black/40 shrink-0">{PRICING_LABELS[service.pricing_model] || service.pricing_model}</span>}
                </div>
                {service.description && <p className="text-xs text-black/50 mt-2 line-clamp-2 leading-relaxed">{service.description}</p>}
                {serviceTags(service).length > 0 && <div className="flex flex-wrap gap-1.5 mt-2">
                  {serviceTags(service).slice(0, 4).map(slug => <span key={slug} className="rounded-full bg-[#eef3ff] text-[#144fd9] px-2 py-0.5 text-[10px]">{tagMap.get(slug)?.name || slug}</span>)}
                </div>}
              </div>
            ))}
          </div>
          {hasMoreServices && <p className="text-xs text-black/35 mt-2">+{entry.matchingServices.length - visibleServices.length} more service{entry.matchingServices.length - visibleServices.length === 1 ? "" : "s"}</p>}
        </div>

        <div className="mt-auto pt-6 space-y-2">
          <div className="flex gap-2">
            <Link to={meta.profileUrl} className="flex-1"><Button variant="outline" className="w-full rounded-full">View Provider <ChevronRight className="w-4 h-4 ml-1" /></Button></Link>
            {canRequestIntro && <Button onClick={() => onRequestIntro(firstService)} className="flex-1 rounded-full bg-black text-white hover:bg-black/80"><MessageSquare className="w-4 h-4 mr-1.5" /> Request Intro</Button>}
          </div>
          {(mode === "organization" || mode === "technology_product") && <div className="grid grid-cols-2 gap-2">
            {shortlistButton("px-3 py-2 text-xs")}
            {compareButton("px-3 py-2 text-xs")}
          </div>}
        </div>
        {!confirmed && mode === "organization" && <p className="text-xs text-black/45 mt-3">This is a basic GAIN directory listing. The provider has not yet claimed or expanded the profile, so additional information may not be available yet.</p>}
        {meta.website && <a href={meta.website} target="_blank" rel="noopener noreferrer" className="text-xs text-black/40 hover:text-black mt-3 inline-flex items-center gap-1">Provider website <ExternalLink className="w-3 h-3" /></a>}
      </div>
    </article>
  );
}