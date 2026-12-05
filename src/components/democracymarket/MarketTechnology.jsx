import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export default function MarketTechnology() {
  const { data: products = [] } = useQuery({
    queryKey: ["market-technology-products"],
    queryFn: () => base44.entities.TechnologyProduct.filter({ status: "approved" }, "-created_date", 6),
  });

  if (!products.length) return null;

  return (
    <section id="technology" className="max-w-7xl mx-auto px-4 sm:px-6 py-14 sm:py-16 scroll-mt-24">
      <h2 className="font-display uppercase text-3xl sm:text-4xl">Technology &amp; Tools</h2>
      <p className="mt-2 text-sm sm:text-base text-black/60 max-w-2xl">
        Platforms built for campaigns, committees, and the organizations that support them.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((product) => (
          <Link
            key={product.id}
            to={`/TechnologyProductDetail?id=${product.id}`}
            className="bg-white border-2 border-[#131a4a] rounded-[14px] overflow-hidden hover:shadow-lg transition-shadow"
          >
            <div className="h-1.5 bg-[#12ccf7]" aria-hidden="true" />
            <div className="p-6">
              <h3 className="font-display uppercase text-lg leading-tight">{product.name}</h3>
              <p className="mt-2 text-sm text-black/60 line-clamp-3">{product.tagline || product.description}</p>
              {product.vendor_name && (
                <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-black/40">{product.vendor_name}</p>
              )}
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}