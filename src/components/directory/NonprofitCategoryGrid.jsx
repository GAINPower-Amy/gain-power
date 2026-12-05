import React from "react";
import { orgTypesForSector } from "@/lib/organizationTaxonomy";

export default function NonprofitCategoryGrid({ sector = "nonprofit", onSelectCategory, categories: providedCategories }) {
  // Callers pass the types that actually exist in the loaded records, so no tile
  // can lead to an empty result set.
  const categories = providedCategories
    || orgTypesForSector(sector).filter(type => type.value !== "other");
  return (
    <div>
      <div className="mb-8 text-center">
        <p className="text-black/50 text-sm font-medium uppercase tracking-widest mb-2">Browse by Organization Type</p>
        <h2 className="text-2xl md:text-3xl font-black tracking-tight">What kind of organization are you looking for?</h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {categories.map(type => (
          <button key={type.value} onClick={() => onSelectCategory(type.value)}
            className="text-left bg-white border border-black/10 rounded-xl p-6 font-bold hover:border-[#144fd9] hover:bg-blue-50 transition-colors">
            {type.label}
          </button>
        ))}
      </div>
    </div>
  );
}