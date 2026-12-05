import React from "react";
import { Search, ArrowRight } from "lucide-react";

export default function MarketHero({ query, setQuery, onSubmit }) {
  return (
    <section className="bg-black text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24 pb-14 sm:pb-20">
        <div className="flex items-center gap-3 mb-6">
          <span className="w-2.5 h-2.5 bg-[#bffa30]" aria-hidden="true" />
          <p className="text-[11px] sm:text-xs font-bold uppercase tracking-[0.3em] text-white/70">
            A GAIN Power microsite
          </p>
        </div>

        <h1 className="font-display uppercase text-5xl sm:text-7xl lg:text-8xl leading-[0.92] max-w-4xl">
          The Democracy
          <br />
          <span className="text-[#bffa30]">Market</span>
        </h1>

        <p className="mt-7 text-base sm:text-xl text-white/70 max-w-2xl leading-relaxed">
          Political consultants, freelancers, technology, and vendors for the people who power democracy.
          Find a firm, compare providers, and hire with confidence.
        </p>

        <form onSubmit={onSubmit} className="mt-9 flex flex-col sm:flex-row gap-3 max-w-2xl">
          <label htmlFor="market-search" className="sr-only">Search the Democracy Market</label>
          <div className="relative flex-1">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-black/40" aria-hidden="true" />
            <input
              id="market-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search firms by service, issue, or location…"
              className="w-full h-14 pl-14 pr-5 rounded-full bg-white text-black placeholder:text-black/40 text-base font-medium outline-none focus:ring-4 focus:ring-[#bffa30]/50"
            />
          </div>
          <button
            type="submit"
            className="h-14 px-8 rounded-full bg-[#bffa30] text-black font-black uppercase tracking-wide text-sm hover:bg-[#d3ff62] transition-colors inline-flex items-center justify-center gap-2"
          >
            Search <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </div>
    </section>
  );
}