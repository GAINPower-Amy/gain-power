import React from "react";

export default function GAIChips({ chips, folded, onNavigate, onSend, onReport }) {
  return (
    <div className={`gai-chips-wrap relative z-10 ${folded ? "gai-folded" : ""}`} aria-hidden={folded}>
      <div>
        <div className="flex flex-wrap gap-2 px-3 pb-3">
          {chips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              tabIndex={folded ? -1 : 0}
              onClick={() => (chip.report ? onReport() : chip.to ? onNavigate(chip.to) : onSend(chip.send))}
              className="inline-flex min-h-9 items-center gap-2 rounded-full border border-black/15 bg-white px-3.5 py-2 text-sm font-medium text-black transition-colors hover:bg-black hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-black"
            >
              <span
                className={`h-2.5 w-2.5 shrink-0 rounded-sm ${chip.to ? "bg-[#12ccf7]" : "bg-[#bffa30]"}`}
              />
              {chip.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}