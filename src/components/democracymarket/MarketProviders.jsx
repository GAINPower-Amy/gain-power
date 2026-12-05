import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { base44 } from "@/api/base44Client";

export default function MarketProviders() {
  const { data: orgs = [] } = useQuery({
    queryKey: ["market-featured-providers"],
    queryFn: () => base44.entities.Organization.filter({ sector: "business", listing_status: "public" }, "-view_count", 6),
  });

  if (!orgs.length) return null;

  return (
    <section className="bg-[#f6f7f9] border-y border-black/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display uppercase text-3xl sm:text-4xl">Firms in the Market</h2>
            <p className="mt-2 text-sm sm:text-base text-black/60">Consultants, freelancers, and vendors serving the democracy community.</p>
          </div>
          <Link to="/democracydirectory/marketplace" className="inline-flex items-center gap-1 text-sm font-bold text-[#131a4a] hover:text-black">
            Browse all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {orgs.map((org) => (
            <Link
              key={org.id}
              to={`/org/${org.slug || org.id}`}
              className="bg-white border-2 border-[#131a4a] rounded-[14px] overflow-hidden hover:shadow-lg transition-shadow"
            >
              <div className="h-1.5 bg-[#12ccf7]" aria-hidden="true" />
              <div className="p-5 flex gap-4">
                {org.logo ? (
                  <img src={org.logo} alt="" className="w-12 h-12 rounded-lg object-contain bg-black shrink-0" />
                ) : (
                  <span className="w-12 h-12 rounded-lg bg-black text-[#bffa30] font-display text-lg flex items-center justify-center shrink-0">
                    {(org.org_name || "?").slice(0, 2).toUpperCase()}
                  </span>
                )}
                <div className="min-w-0">
                  <h3 className="font-display uppercase text-base leading-tight truncate">{org.org_name}</h3>
                  {org.tagline && <p className="mt-1 text-xs text-black/60 line-clamp-2">{org.tagline}</p>}
                  {org.primary_location && <p className="mt-2 text-xs text-black/40">{org.primary_location}</p>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}