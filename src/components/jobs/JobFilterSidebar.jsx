import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

const FilterSection = ({ title, items, selected, onToggle }) => {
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
            </label>
          ))}
        </div>
      )}
    </div>
  );
};

export default function JobFilterSidebar({
  locations = [],
  employmentTypes = [],
  tags = [],
  jobFunctions = [],
  orgTypes = [],
  salaries = [],
  
  selectedLocations = [],
  selectedEmploymentTypes = [],
  selectedTags = [],
  selectedJobFunctions = [],
  selectedOrgTypes = [],
  selectedSalaries = [],

  onLocationChange,
  onEmploymentTypeChange,
  onTagChange,
  onJobFunctionChange,
  onOrgTypeChange,
  onSalaryChange,
  
  onReset,
  activeFiltersCount = 0,
}) {
  const [showAllTags, setShowAllTags] = useState(false);
  const [showAllFunctions, setShowAllFunctions] = useState(false);

  const displayedTags = showAllTags ? tags : tags.slice(0, 8);
  const displayedFunctions = showAllFunctions ? jobFunctions : jobFunctions.slice(0, 8);

  return (
    <div className="w-full lg:w-64 space-y-4 shrink-0">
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
        
        {locations.length > 0 && (
          <FilterSection
            title="Location Type"
            items={locations}
            selected={selectedLocations}
            onToggle={onLocationChange}
          />
        )}

        {employmentTypes.length > 0 && (
          <FilterSection
            title="Employment Type"
            items={employmentTypes}
            selected={selectedEmploymentTypes}
            onToggle={onEmploymentTypeChange}
          />
        )}

        {jobFunctions.length > 0 && (
          <>
            <FilterSection
              title="Job Function"
              items={displayedFunctions}
              selected={selectedJobFunctions}
              onToggle={onJobFunctionChange}
            />
            {jobFunctions.length > 8 && !showAllFunctions && (
              <button
                onClick={() => setShowAllFunctions(true)}
                className="text-xs font-medium text-black/60 hover:text-black transition-colors"
              >
                Show more functions...
              </button>
            )}
          </>
        )}

        {orgTypes.length > 0 && (
          <FilterSection
            title="Organization Type"
            items={orgTypes}
            selected={selectedOrgTypes}
            onToggle={onOrgTypeChange}
          />
        )}

        {tags.length > 0 && (
          <>
            <FilterSection
              title="Tags"
              items={displayedTags}
              selected={selectedTags}
              onToggle={onTagChange}
            />
            {tags.length > 8 && !showAllTags && (
              <button
                onClick={() => setShowAllTags(true)}
                className="text-xs font-medium text-black/60 hover:text-black transition-colors"
              >
                Show more tags...
              </button>
            )}
          </>
        )}

        {salaries.length > 0 && (
          <FilterSection
            title="Salary Range"
            items={salaries}
            selected={selectedSalaries}
            onToggle={onSalaryChange}
          />
        )}
      </div>
    </div>
  );
}