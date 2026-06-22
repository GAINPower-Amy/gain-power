import React from "react";

const CATEGORIES = [
  {
    value: "political_consulting",
    label: "Political Consulting",
    image: "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?q=80&w=800&auto=format&fit=crop",
    span: "col-span-2",
  },
  {
    value: "tech_data_vendor",
    label: "Technology & Data",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=800&auto=format&fit=crop",
    span: "col-span-1",
  },
  {
    value: "creative_media_vendor",
    label: "Creative & Media",
    image: "https://images.unsplash.com/photo-1558403194-611308249627?q=80&w=800&auto=format&fit=crop",
    span: "col-span-1",
  },
  {
    value: "fundraising_vendor",
    label: "Fundraising",
    image: "https://images.unsplash.com/photo-1532629345422-7515f3d16bb6?q=80&w=800&auto=format&fit=crop",
    span: "col-span-1",
  },
  {
    value: "field_organizing_vendor",
    label: "Field & Organizing",
    image: "https://images.unsplash.com/photo-1491438590914-bc09fcaaf77a?q=80&w=800&auto=format&fit=crop",
    span: "col-span-1",
  },
  {
    value: "legal_compliance_accounting",
    label: "Legal, Compliance & Finance",
    image: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?q=80&w=800&auto=format&fit=crop",
    span: "col-span-1",
  },
  {
    value: "training_coaching",
    label: "Training & Coaching",
    image: "https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=800&auto=format&fit=crop",
    span: "col-span-2",
  },
  {
    value: "other",
    label: "Other Services",
    image: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?q=80&w=800&auto=format&fit=crop",
    span: "col-span-1",
  },
];

export default function ConsultantCategoryGrid({ onSelectCategory }) {
  return (
    <div>
      <div className="mb-8 text-center">
        <p className="text-black/50 text-sm font-medium uppercase tracking-widest mb-2">Browse by Category</p>
        <h2 className="text-2xl md:text-3xl font-black text-black tracking-tight">What are you looking for?</h2>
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
            {/* Dark overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
            {/* Accent hover overlay */}
            <div className="absolute inset-0 bg-[#12ccf7]/0 group-hover:bg-[#12ccf7]/10 transition-colors duration-300" />
            {/* Label */}
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <span className="text-white font-bold text-sm md:text-base leading-tight drop-shadow-sm">
                {cat.label}
              </span>
            </div>
            {/* Hover border accent */}
            <div className="absolute inset-0 rounded-xl ring-0 group-hover:ring-2 ring-[#12ccf7] transition-all duration-200" />
          </button>
        ))}
      </div>

      <div className="mt-6 text-center">
        <button
          onClick={() => onSelectCategory(null)}
          className="text-sm text-black/40 hover:text-black underline underline-offset-4 transition-colors"
        >
          Browse all consultants & vendors →
        </button>
      </div>
    </div>
  );
}