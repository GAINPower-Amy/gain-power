import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import { base44 } from "@/api/base44Client";
import OrgZoomGrid from "@/components/directory/OrgZoomGrid";

export default function MarketProviders() {
  const { data: orgs = [] } = useQuery({
    queryKey: ["market-featured-providers"],
    queryFn: () => base44.entities.Organization.filter({ sector: "business", listing_status: "public" }, "-view_count", 6),
  });

  if (!orgs.length) return null;

  return (
    <section className="bg-[#f6f7f9] border-y border-black/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16">
        <div className="zoom-fade flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <h2 className="font-display uppercase text-3xl sm:text-4xl">Firms in the Market</h2>
            <p className="mt-2 text-sm sm:text-base text-black/60">Consultants, freelancers, and vendors serving the democracy community.</p>
          </div>
          <Link to="/democracydirectory/marketplace" className="inline-flex items-center gap-1 text-sm font-bold text-[#131a4a] hover:text-black">
            Browse all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <OrgZoomGrid
          orgs={orgs}
          gridId="market-featured"
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
        />
      </div>
    </section>
  );
}