import React, { useState, useMemo } from "react";
import { X, ChevronDown } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

const FilterSection = ({ title, items, selected, onToggle, isMulti = true }) => {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="border-b border-black/8 pb-4">
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center justify-between w-full text-sm font-semibold text-black mb-3 hover:text-black/70 transition-colors"
      >
        {title}
        <ChevronDown className={`w-4 h-4 transition-transform ${expanded ? "rotate-180" : ""}`} />
      </button>

      {expanded && (
        <div className="space-y-2.5">
          {items.map((item) => (
            <label key={item.value} className="flex items-center gap-2.5 text-sm cursor-pointer">
              <Checkbox
                checked={selected.includes(item.value)}
                onCheckedChange={() => onToggle(item.value)}
              />
              <span className="text-black/70 flex-1">{item.label}</span>
              {item.count !== undefined && (
                <span className="text-xs text-black/30">({item.count})</span>
              )}
            </label>
          ))}
        </div>
      )}
    </div>
  );
};

export default function FilterSidebar({
  locations = [],
  sizes = [],
  specialties = [],
  selectedLocations = [],
  selectedSizes = [],
  selectedSpecialties = [],
  verifiedOnly = false,
  onLocationChange,
  onSizeChange,
  onSpecialtyChange,
  onVerifiedChange,
  onReset,
  activeFiltersCount = 0,
}) {
  const [showAllLocations, setShowAllLocations] = useState(false);

  const displayedLocations = showAllLocations ? locations : locations.slice(0, 5);

  return (
    <div className="w-full lg:w-64 space-y-4">
      {/* Filter Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wider text-black">Filters</h3>
        {activeFiltersCount > 0 && (
          <button
            onClick={onReset}
            className="text-xs text-red-500 hover:text-red-700 font-medium"
          >
            Clear all
          </button>
        )}
      </div>

      {/* Filters Container */}
      <div className="bg-white border border-black/8 rounded-xl p-4 space-y-4">
        {/* Location Filter */}
        {locations.length > 0 && (
          <FilterSection
            title="Location"
            items={displayedLocations}
            selected={selectedLocations}
            onToggle={onLocationChange}
          />
        )}

        {/* Show More Locations */}
        {locations.length > 5 && !showAllLocations && (
          <button
            onClick={() => setShowAllLocations(true)}
            className="text-xs font-medium text-black/60 hover:text-black transition-colors"
          >
            Show {locations.length - 5} more locations...
          </button>
        )}

        {/* Organization Size Filter */}
        {sizes.length > 0 && (
          <FilterSection title="Organization Size" items={sizes} selected={selectedSizes} onToggle={onSizeChange} />
        )}

        {/* Specialty/Services Filter */}
        {specialties.length > 0 && (
          <FilterSection
            title="Specialty"
            items={specialties.slice(0, 8)}
            selected={selectedSpecialties}
            onToggle={onSpecialtyChange}
          />
        )}

        {/* Verified Checkbox */}
        <div className="border-t border-black/8 pt-4">
          <label className="flex items-center gap-2.5 text-sm cursor-pointer">
            <Checkbox checked={verifiedOnly} onCheckedChange={onVerifiedChange} />
            <span className="text-black/70">Verified Only</span>
          </label>
        </div>
      </div>
    </div>
  );
}