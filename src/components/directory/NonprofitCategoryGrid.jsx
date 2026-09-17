import React from "react";

const CATEGORIES = [
  {
    value: "nonprofit_advocacy",
    label: "Nonprofits & Advocacy",
    image: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?q=80&w=800&auto=format&fit=crop",
    span: "col-span-2",
  },
  {
    value: "pac_super_pac",
    label: "PACs & Super PACs",
    image: "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?q=80&w=800&auto=format&fit=crop",
    span: "col-span-1",
  },
  {
    value: "party_committee",
    label: "Party Committees",
    image: "https://images.unsplash.com/photo-1540317580384-e5d43616b9aa?q=80&w=800&auto=format&fit=crop",
    span: "col-span-1",
  },
  {
    value: "voter_education_registration",
    label: "Voter Education & Registration",
    image: "https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?q=80&w=800&auto=format&fit=crop",
    span: "col-span-1",
  },
  {
    value: "labor_union",
    label: "Labor Unions",
    image: "https://images.unsplash.com/photo-1491438590914-bc09fcaaf77a?q=80&w=800&auto=format&fit=crop",
    span: "col-span-2",
  },
  {
    value: "candidate_campaign",
    label: "Candidate Campaigns",
    image: "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?q=80&w=800&auto=format&fit=crop",
    span: "col-span-1",
  },
  {
    value: "ballot_measure",
    label: "Ballot Measures",
    image: "https://images.unsplash.com/photo-1540910419892-4a36d2c3266c?q=80&w=800&auto=format&fit=crop",
    span: "col-span-1",
  },
  {
    value: "coalition_table",
    label: "Coalitions & Tables",
    image: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?q=80&w=800&auto=format&fit=crop",
    span: "col-span-1",
  },
  {
    value: "academic_institute",
    label: "Academic Institutes",
    image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?q=80&w=800&auto=format&fit=crop",
    span: "col-span-1",
  },
];

export default function NonprofitCategoryGrid({ onSelectCategory }) {
  return (
    <div>
      <div className="mb-8 text-center">
        <p className="text-black/50 text-sm font-medium uppercase tracking-widest mb-2">Browse by Type</p>
        <h2 className="text-2xl md:text-3xl font-black text-black tracking-tight">What kind of organization are you looking for?</h2>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            onClick={() => onSelectCategory(cat.value)}
            className={`relative overflow-hidden rounded-xl group cursor-pointer border-0 p-0 text-left ${cat.span}`}
            style={{ aspectRatio: cat.span === "col-span-2" ? "16/7" : "4/3" }}
          >
            <img
              src={cat.image}
              alt={cat.label}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 grayscale group-hover:grayscale-0"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            <div className="absolute inset-0 bg-[#12ccf7]/0 group-hover:bg-[#12ccf7]/10 transition-colors duration-300" />
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <span className="text-white font-bold text-sm md:text-base leading-tight drop-shadow-sm">
                {cat.label}
              </span>
            </div>
            <div className="absolute inset-0 rounded-xl ring-0 group-hover:ring-2 ring-[#12ccf7] transition-all duration-200" />
          </button>
        ))}
      </div>

      <div className="mt-6 text-center">
        <button
          onClick={() => onSelectCategory(null)}
          className="text-sm text-black/40 hover:text-black underline underline-offset-4 transition-colors"
        >
          Browse all organizations →
        </button>
      </div>
    </div>
  );
}