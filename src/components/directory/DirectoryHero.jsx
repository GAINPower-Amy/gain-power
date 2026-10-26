import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";

const QUICK_LINKS = [
  { label: "Nonprofits", path: "/democracydirectory/nonprofits" },
  { label: "Political", path: "/democracydirectory/political" },
  { label: "Government", path: "/democracydirectory/government" },
  { label: "Businesses & Consultants", path: "/democracydirectory/marketplace" },
  { label: "Media", path: "/DirectoryMedia" },
];

// Full-bleed hero for the Democracy Directory microsite landing.
export default function DirectoryHero({ initialQuery = "", onSearch }) {
  const [query, setQuery] = useState(initialQuery);

  const submit = (e) => {
    e.preventDefault();
    onSearch?.(query.trim());
  };

  return (
    <section className="relative bg-black text-white overflow-hidden">
      {/* Real crowd photography under a heavy scrim */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-40"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?q=80&w=2400&auto=format&fit=crop')" }}
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/80 to-black" aria-hidden="true" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 pt-20 sm:pt-28 pb-16 sm:pb-24">
        <div className="flex items-center gap-3 mb-6">
          <span className="w-2.5 h-2.5 bg-[#12ccf7] shrink-0" aria-hidden="true" />
          <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.3em] text-white/80">
            A GAIN Power directory
          </p>
        </div>

        <h1 className="font-display text-6xl sm:text-8xl lg:text-9xl uppercase leading-[0.92] max-w-5xl">
          The Democracy
          <br />
          <span className="text-[#12ccf7]">Directory</span>
        </h1>

        <p className="mt-8 text-base sm:text-xl text-white/70 max-w-2xl leading-relaxed">
          Every pro-democracy organization in one place — government offices, campaigns, nonprofits, consultants, and media.
        </p>

        <form onSubmit={submit} className="mt-10 flex flex-col sm:flex-row gap-3 max-w-2xl">
          <label htmlFor="directory-search" className="sr-only">Search organizations</label>
          <div className="relative flex-1">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-black/40" aria-hidden="true" />
            <input
              id="directory-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by name, focus, or location…"
              className="w-full h-14 pl-14 pr-5 rounded-full bg-white text-black placeholder:text-black/40 text-base font-medium outline-none focus:ring-4 focus:ring-[#12ccf7]/50"
            />
          </div>
          <button
            type="submit"
            className="h-14 px-8 rounded-full bg-[#12ccf7] text-black font-black uppercase tracking-wide text-sm hover:bg-[#12ccf7]/90 transition-colors"
          >
            Search
          </button>
        </form>

        <div className="mt-8 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-bold uppercase tracking-widest text-white/40 mr-1">Browse</span>
          {QUICK_LINKS.map((link) => (
            <Link
              key={link.label}
              to={link.path}
              className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-[#bffa30] hover:text-black transition-colors text-sm font-medium"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}