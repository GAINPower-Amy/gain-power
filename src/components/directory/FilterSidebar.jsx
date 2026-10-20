import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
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
  
  // Optional map of which boolean toggles can match at least one organization.
  // When it is not provided, every toggle is shown (previous behaviour).
  availableToggles = null,
  
  showVendorFilters = true,
  showPoliticalFilters = true,
  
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

  // A toggle is hidden unless it can match something, so nobody is offered a filter
  // that leads to an empty result set.
  const toggleDefs = [
    { key: "endorsesCandidates", label: "Endorses Candidates", checked: endorsesCandidates, onChange: onEndorsesCandidatesChange, visible: showPoliticalFilters },
    { key: "donatesToCandidates", label: "Donates to Candidates", checked: donatesToCandidates, onChange: onDonatesToCandidatesChange, visible: showPoliticalFilters },
    { key: "makesIndependentExpenditures", label: "Makes Independent Expenditures", checked: makesIndependentExpenditures, onChange: onMakesIndependentExpendituresChange, visible: showPoliticalFilters },
    { key: "progressiveClients", label: "Democratic/Progressive Clients Only", checked: progressiveClientsOnly, onChange: onProgressiveClientsChange, visible: showVendorFilters },
    { key: "verified", label: "Verified Only", checked: verifiedOnly, onChange: onVerifiedChange, visible: true },
    { key: "womenOwned", label: "Women-Owned", checked: womenOwned, onChange: onWomenOwnedChange, visible: showVendorFilters },
    { key: "bipocOwned", label: "BIPOC-Owned", checked: bipocOwned, onChange: onBipocOwnedChange, visible: showVendorFilters },
    { key: "unionizedWorkforce", label: "Union-Friendly", checked: unionizedWorkforce, onChange: onUnionizedWorkforceChange, visible: showVendorFilters },
  ];
  const visibleToggles = toggleDefs.filter(
    (toggle) => toggle.visible && (!availableToggles || availableToggles[toggle.key] === true)
  );

  return (
    <div className="w-full lg:w-64 shrink-0 space-y-4">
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

        {/* Category (matches landing grid) */}
        {orgTypes.length > 0 && (
          <FilterSection title="Organization Type" items={orgTypes} selected={selectedOrgTypes} onToggle={onOrgTypeChange} />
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
          <FilterSection title="Communities Served" items={targetConstituencies} selected={selectedTargetConstituencies} onToggle={onTargetConstituencyChange} />
        )}
        {constituencies.length > 0 && (
          <FilterSection title="Community/Constituency (Legacy)" items={constituencies} selected={selectedConstituencies} onToggle={onConstituencyChange} />
        )}

        {/* How They Work (Tactics) */}
        {programTacticFocus.length > 0 && (
          <FilterSection title="Functions / Activities" items={programTacticFocus} selected={selectedProgramTacticFocus} onToggle={onProgramTacticFocusChange} />
        )}

        {/* Geography */}
        {geographyScopes.length > 0 && (
          <FilterSection title="Geographic Scope" items={geographyScopes} selected={selectedGeographyScopes} onToggle={onGeographyScopeChange} />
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
          <FilterSection title="Specialty / Service" items={specialties} selected={selectedSpecialties} onToggle={onSpecialtyChange} />
        )}

        {/* Boolean Toggles — only the ones that can match something */}
        {visibleToggles.length > 0 && (
          <div className="border-t border-black/8 pt-4 space-y-3">
            {visibleToggles.map((toggle) => (
              <label key={toggle.key} className="flex items-center gap-2.5 text-sm cursor-pointer">
                <Checkbox checked={toggle.checked} onCheckedChange={toggle.onChange} />
                <span className="text-black/70">{toggle.label}</span>
              </label>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}