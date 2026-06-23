import React from "react";

const CATEGORIES = [
  {
    value: "candidate_campaign",
    label: "Candidate Campaigns",
    image: "https://images.unsplash.com/photo-1555848962-6e79363ec58f?q=80&w=800&auto=format&fit=crop",
    span: "col-span-2",
  },
  {
    value: "ballot_measure",
    label: "Ballot Measures",
    image: "https://images.unsplash.com/photo-1494172961521-33799ddd43a5?q=80&w=800&auto=format&fit=crop",
    span: "col-span-2",
  },
];

export default function CampaignCategoryGrid({ onSelectCategory }) {
  return (
    <div>
      <div className="mb-8 text-center">
        <p className="text-black/50 text-sm font-medium uppercase tracking-widest mb-2">Browse by Type</p>
        <h2 className="text-2xl md:text-3xl font-black text-black tracking-tight">What are you looking for?</h2>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            onClick={() => onSelectCategory(cat.value)}
            className={`relative overflow-hidden rounded-xl group cursor-pointer border-0 p-0 text-left ${cat.span}`}
            style={{ aspectRatio: "16/7" }}
          >
            <img
              src={cat.image}
              alt={cat.label}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 grayscale group-hover:grayscale-0"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <div className="absolute inset-0 bg-[#bffa30]/0 group-hover:bg-[#bffa30]/10 transition-colors duration-300" />
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <span className="text-white font-bold text-sm md:text-base leading-tight drop-shadow-sm">
                {cat.label}
              </span>
            </div>
            <div className="absolute inset-0 rounded-xl ring-0 group-hover:ring-2 ring-[#bffa30] transition-all duration-200" />
          </button>
        ))}
      </div>

      <div className="mt-6 text-center">
        <button
          onClick={() => onSelectCategory(null)}
          className="text-sm text-black/40 hover:text-black underline underline-offset-4 transition-colors"
        >
          Browse all campaigns →
        </button>
      </div>
    </div>
  );
}