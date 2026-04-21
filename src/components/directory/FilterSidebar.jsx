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
  issueFocus = [],
  geographyScopes = [],
  states = [],
  constituencies = [],
  tactics = [],
  values = [],
  legalStructures = [],
  selectedLocations = [],
  selectedSizes = [],
  selectedSpecialties = [],
  selectedIssueFocus = [],
  selectedGeographyScopes = [],
  selectedStates = [],
  selectedConstituencies = [],
  selectedTactics = [],
  selectedValues = [],
  selectedLegalStructures = [],
  verifiedOnly = false,
  progressiveClientsOnly = false,
  womenOwned = false,
  bipocOwned = false,
  unionizedWorkforce = false,
  showVendorFilters = true,
  onLocationChange,
  onSizeChange,
  onSpecialtyChange,
  onIssueFocusChange,
  onGeographyScopeChange,
  onStateChange,
  onConstituencyChange,
  onTacticChange,
  onValueChange,
  onVerifiedChange,
  onProgressiveClientsChange,
  onLegalStructureChange,
  onWomenOwnedChange,
  onBipocOwnedChange,
  onUnionizedWorkforceChange,
  onReset,
  activeFiltersCount = 0,
}) {
  const [showAllLocations, setShowAllLocations] = useState(false);
  const [showAllStates, setShowAllStates] = useState(false);

  const displayedLocations = showAllLocations ? locations : locations.slice(0, 5);
  const displayedStates = showAllStates ? states : states.slice(0, 8);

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

        {/* Issue Focus */}
        {issueFocus.length > 0 && (
          <FilterSection
            title="Issue Focus"
            items={issueFocus}
            selected={selectedIssueFocus}
            onToggle={onIssueFocusChange}
          />
        )}

        {/* Geography Scope */}
        {geographyScopes.length > 0 && (
          <FilterSection
            title="Geographic Scope"
            items={geographyScopes}
            selected={selectedGeographyScopes}
            onToggle={onGeographyScopeChange}
          />
        )}

        {/* Legal Structure */}
        {legalStructures && legalStructures.length > 0 && (
          <FilterSection
            title="Legal Structure"
            items={legalStructures}
            selected={selectedLegalStructures || []}
            onToggle={onLegalStructureChange}
          />
        )}

        {/* States Served */}
        {states.length > 0 && (
          <>
            <FilterSection
              title="States Served"
              items={displayedStates}
              selected={selectedStates}
              onToggle={onStateChange}
            />
            {states.length > 8 && !showAllStates && (
              <button
                onClick={() => setShowAllStates(true)}
                className="text-xs font-medium text-black/60 hover:text-black transition-colors ml-4"
              >
                Show {states.length - 8} more states...
              </button>
            )}
          </>
        )}

        {/* Constituencies Served */}
        {constituencies.length > 0 && (
          <FilterSection
            title="Community/Constituency"
            items={constituencies}
            selected={selectedConstituencies}
            onToggle={onConstituencyChange}
          />
        )}

        {/* Tactics/Programs */}
        {tactics.length > 0 && (
          <FilterSection
            title="Tactics & Programs"
            items={tactics}
            selected={selectedTactics}
            onToggle={onTacticChange}
          />
        )}

        {/* Values Alignment */}
        {values && values.length > 0 && (
          <FilterSection
            title="Values Alignment"
            items={values}
            selected={selectedValues}
            onToggle={onValueChange}
          />
        )}

        {/* Verified Checkbox */}
        <div className="border-t border-black/8 pt-4 space-y-3">
          {showVendorFilters && (
            <label className="flex items-center gap-2.5 text-sm cursor-pointer">
              <Checkbox checked={progressiveClientsOnly} onCheckedChange={onProgressiveClientsChange} />
              <span className="text-black/70">Democratic/Progressive Clients Only</span>
            </label>
          )}
          <label className="flex items-center gap-2.5 text-sm cursor-pointer">
            <Checkbox checked={verifiedOnly} onCheckedChange={onVerifiedChange} />
            <span className="text-black/70">Verified Only</span>
          </label>
          {showVendorFilters && (
            <>
              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                <Checkbox checked={womenOwned} onCheckedChange={onWomenOwnedChange} />
                <span className="text-black/70">Women-Owned</span>
              </label>
              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                <Checkbox checked={bipocOwned} onCheckedChange={onBipocOwnedChange} />
                <span className="text-black/70">BIPOC-Owned</span>
              </label>
              <label className="flex items-center gap-2.5 text-sm cursor-pointer">
                <Checkbox checked={unionizedWorkforce} onCheckedChange={onUnionizedWorkforceChange} />
                <span className="text-black/70">Union-Friendly</span>
              </label>
            </>
          )}
        </div>
      </div>
    </div>
  );
}