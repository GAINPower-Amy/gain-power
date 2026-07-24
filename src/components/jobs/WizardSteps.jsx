import React from "react";
import { Check } from "lucide-react";

export const WIZARD_STEPS = [
  { id: 0, label: "Product", short: "Product" },
  { id: 1, label: "Job Basics", short: "Basics" },
  { id: 2, label: "Description", short: "Content" },
  { id: 3, label: "Compensation", short: "Pay" },
  { id: 4, label: "Location", short: "Location" },
  { id: 5, label: "Contact", short: "Contact" },
  { id: 6, label: "Review & Publish", short: "Publish" },
];

export default function WizardProgress({ currentStep, totalSteps }) {
  const steps = WIZARD_STEPS.slice(0, totalSteps);

  return (
    <div className="mb-8">
      {/* Desktop horizontal stepper */}
      <div className="hidden sm:flex items-center justify-between relative">
        <div className="absolute top-4 left-0 right-0 h-0.5 bg-black/10" />
        <div
          className="absolute top-4 left-0 h-0.5 bg-black transition-all duration-300"
          style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
        />
        {steps.map((step) => {
          const isComplete = step.id < currentStep;
          const isCurrent = step.id === currentStep;
          return (
            <div key={step.id} className="relative z-10 flex flex-col items-center gap-1.5">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition-all ${
                  isComplete
                    ? "bg-black text-white border-black"
                    : isCurrent
                    ? "bg-white text-black border-black shadow-md"
                    : "bg-white text-black/30 border-black/15"
                }`}
              >
                {isComplete ? <Check className="w-4 h-4" /> : step.id + 1}
              </div>
              <span
                className={`text-[10px] font-medium whitespace-nowrap ${
                  isCurrent ? "text-black" : isComplete ? "text-black/50" : "text-black/30"
                }`}
              >
                {step.short}
              </span>
            </div>
          );
        })}
      </div>

      {/* Mobile compact indicator */}
      <div className="sm:hidden">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-bold text-black">
            Step {currentStep + 1} of {steps.length}
          </span>
          <span className="text-xs text-black/50">{steps[currentStep]?.label}</span>
        </div>
        <div className="h-1.5 bg-black/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-black rounded-full transition-all duration-300"
            style={{ width: `${((currentStep + 1) / steps.length) * 100}%` }}
          />
        </div>
      </div>
    </div>
  );
}