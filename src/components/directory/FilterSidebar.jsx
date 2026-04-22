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
  orgTypes = [],
  budgetScales = [],
  teamSizes = [],
  locations = [],
  sizes = [],
  specialties = [],
  issueFocus = [],
  geographyScopes = [],
  geographyRegions = [],
  states = [],
  constituencies = [],
  targetConstituencies = [],
  tactics = [],
  programTacticFocus = [],
  values = [],
  orgValues = [],
  legalStructures = [],
  trainingFocus = [],
  languagesServed = [],
  hiringStatuses = [],
  
  selectedOrgTypes = [],
  selectedBudgetScales = [],
  selectedTeamSizes = [],
  selectedLocations = [],
  selectedSizes = [],
  selectedSpecialties = [],
  selectedIssueFocus = [],
  selectedGeographyScopes = [],
  selectedGeographyRegions = [],
  selectedStates = [],
  selectedConstituencies = [],
  selectedTargetConstituencies = [],
  selectedTactics = [],
  selectedProgramTacticFocus = [],
  selectedValues = [],
  selectedOrgValues = [],
  selectedLegalStructures = [],
  selectedTrainingFocus = [],
  selectedLanguagesServed = [],
  selectedHiringStatuses = [],
  
  verifiedOnly = false,
  progressiveClientsOnly = false,
  womenOwned = false,
  bipocOwned = false,
  unionizedWorkforce = false,
  endorsesCandidates = false,
  donatesToCandidates = false,
  makesIndependentExpenditures = false,
  offersFellowships = false,
  offersGrants = false,
  
  showVendorFilters = true,
  
  onOrgTypeChange,
  onBudgetScaleChange,
  onTeamSizeChange,
  onLocationChange,
  onSizeChange,
  onSpecialtyChange,
  onIssueFocusChange,
  onGeographyScopeChange,
  onGeographyRegionChange,
  onStateChange,
  onConstituencyChange,
  onTargetConstituencyChange,
  onTacticChange,
  onProgramTacticFocusChange,
  onValueChange,
  onOrgValueChange,
  onVerifiedChange,
  onProgressiveClientsChange,
  onLegalStructureChange,
  onWomenOwnedChange,
  onBipocOwnedChange,
  onUnionizedWorkforceChange,
  onTrainingFocusChange,
  onLanguageServedChange,
  onHiringStatusChange,
  onEndorsesCandidatesChange,
  onDonatesToCandidatesChange,
  onMakesIndependentExpendituresChange,
  onOffersFellowshipsChange,
  onOffersGrantsChange,
  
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

        {/* Top Level Filters */}
        {orgTypes.length > 0 && (
          <FilterSection title="Organization Type" items={orgTypes} selected={selectedOrgTypes} onToggle={onOrgTypeChange} />
        )}
        
        {budgetScales.length > 0 && (
          <FilterSection title="Budget Scale" items={budgetScales} selected={selectedBudgetScales} onToggle={onBudgetScaleChange} />
        )}
        
        {teamSizes.length > 0 && (
          <FilterSection title="Team Size" items={teamSizes} selected={selectedTeamSizes} onToggle={onTeamSizeChange} />
        )}

        {sizes.length > 0 && (
          <FilterSection title="Organization Size (Legacy)" items={sizes} selected={selectedSizes} onToggle={onSizeChange} />
        )}

        {/* Issue Focus */}
        {issueFocus.length > 0 && (
          <FilterSection title="Issue Focus" items={issueFocus} selected={selectedIssueFocus} onToggle={onIssueFocusChange} />
        )}

        {/* Who They Serve */}
        {targetConstituencies.length > 0 && (
          <FilterSection title="Who They Serve" items={targetConstituencies} selected={selectedTargetConstituencies} onToggle={onTargetConstituencyChange} />
        )}
        {constituencies.length > 0 && (
          <FilterSection title="Community/Constituency (Legacy)" items={constituencies} selected={selectedConstituencies} onToggle={onConstituencyChange} />
        )}

        {/* How They Work (Tactics) */}
        {programTacticFocus.length > 0 && (
          <FilterSection title="How They Work" items={programTacticFocus} selected={selectedProgramTacticFocus} onToggle={onProgramTacticFocusChange} />
        )}
        {tactics.length > 0 && (
          <FilterSection title="Tactics & Programs (Legacy)" items={tactics} selected={selectedTactics} onToggle={onTacticChange} />
        )}

        {/* Geography */}
        {geographyScopes.length > 0 && (
          <FilterSection title="Geographic Scope" items={geographyScopes} selected={selectedGeographyScopes} onToggle={onGeographyScopeChange} />
        )}
        {geographyRegions.length > 0 && (
          <FilterSection title="Geographic Regions" items={geographyRegions} selected={selectedGeographyRegions} onToggle={onGeographyRegionChange} />
        )}

        {/* Org Identity / Values */}
        {orgValues.length > 0 && (
          <FilterSection title="Org Identity / Values" items={orgValues} selected={selectedOrgValues} onToggle={onOrgValueChange} />
        )}
        {values.length > 0 && (
          <FilterSection title="Values Alignment (Legacy)" items={values} selected={selectedValues} onToggle={onValueChange} />
        )}

        {/* Training & Fellowships */}
        {trainingFocus.length > 0 && (
          <FilterSection title="Training Focus" items={trainingFocus} selected={selectedTrainingFocus} onToggle={onTrainingFocusChange} />
        )}

        {/* Languages Served */}
        {languagesServed.length > 0 && (
          <FilterSection title="Languages Served" items={languagesServed} selected={selectedLanguagesServed} onToggle={onLanguageServedChange} />
        )}

        {/* Hiring Status */}
        {hiringStatuses.length > 0 && (
          <FilterSection title="Hiring Status" items={hiringStatuses} selected={selectedHiringStatuses} onToggle={onHiringStatusChange} />
        )}

        {/* Legal Structure */}
        {legalStructures && legalStructures.length > 0 && (
          <FilterSection title="Legal Structure" items={legalStructures} selected={selectedLegalStructures} onToggle={onLegalStructureChange} />
        )}

        {/* Location Filter */}
        {locations.length > 0 && (
          <FilterSection title="Location" items={displayedLocations} selected={selectedLocations} onToggle={onLocationChange} />
        )}
        {locations.length > 5 && !showAllLocations && (
          <button onClick={() => setShowAllLocations(true)} className="text-xs font-medium text-black/60 hover:text-black transition-colors">
            Show {locations.length - 5} more locations...
          </button>
        )}

        {/* States Served */}
        {states.length > 0 && (
          <>
            <FilterSection title="States Served" items={displayedStates} selected={selectedStates} onToggle={onStateChange} />
            {states.length > 8 && !showAllStates && (
              <button onClick={() => setShowAllStates(true)} className="text-xs font-medium text-black/60 hover:text-black transition-colors ml-4">
                Show {states.length - 8} more states...
              </button>
            )}
          </>
        )}

        {/* Specialty/Services Filter */}
        {specialties.length > 0 && (
          <FilterSection title="Specialty (Legacy)" items={specialties.slice(0, 8)} selected={selectedSpecialties} onToggle={onSpecialtyChange} />
        )}

        {/* Boolean Toggles */}
        <div className="border-t border-black/8 pt-4 space-y-3">
          <label className="flex items-center gap-2.5 text-sm cursor-pointer">
            <Checkbox checked={endorsesCandidates} onCheckedChange={onEndorsesCandidatesChange} />
            <span className="text-black/70">Endorses Candidates</span>
          </label>
          <label className="flex items-center gap-2.5 text-sm cursor-pointer">
            <Checkbox checked={donatesToCandidates} onCheckedChange={onDonatesToCandidatesChange} />
            <span className="text-black/70">Donates to Candidates</span>
          </label>
          <label className="flex items-center gap-2.5 text-sm cursor-pointer">
            <Checkbox checked={makesIndependentExpenditures} onCheckedChange={onMakesIndependentExpendituresChange} />
            <span className="text-black/70">Makes Independent Expenditures</span>
          </label>
          <label className="flex items-center gap-2.5 text-sm cursor-pointer">
            <Checkbox checked={offersFellowships} onCheckedChange={onOffersFellowshipsChange} />
            <span className="text-black/70">Offers Fellowships</span>
          </label>
          <label className="flex items-center gap-2.5 text-sm cursor-pointer">
            <Checkbox checked={offersGrants} onCheckedChange={onOffersGrantsChange} />
            <span className="text-black/70">Offers Grants</span>
          </label>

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