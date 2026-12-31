import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";

// Full-bleed hero for the Democracy Directory microsite landing: a black band,
// an Anton headline in white, and the search field.
export default function DirectoryHero({ initialQuery = "", onSearch }) {
  const [query, setQuery] = useState(initialQuery);

  const submit = (e) => {
    e.preventDefault();
    onSearch?.(query.trim());
  };

  return (
    <section className="bg-black text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-16 sm:pt-24 pb-14 sm:pb-20">
        <h1 className="font-display text-5xl sm:text-7xl lg:text-8xl leading-[0.95] max-w-4xl">
          The Democracy Directory
        </h1>

        <p className="mt-6 text-base sm:text-lg text-white/70 max-w-2xl leading-relaxed">
          Explore employers across the pro-democracy community, from nonprofits and campaigns to consulting firms, service providers, and media organizations.
        </p>

        <form onSubmit={submit} className="mt-10 flex flex-col sm:flex-row gap-3 max-w-2xl">
          <label htmlFor="directory-search" className="sr-only">Search all organizations</label>
          <div className="relative flex-1">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-5 h-5 text-black/40" aria-hidden="true" />
            <input
              id="directory-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search all organizations by name, type, or location…"
              className="w-full h-14 pl-14 pr-5 rounded-full bg-white text-black placeholder:text-black/40 text-base outline-none focus:ring-4 focus:ring-[#12CCF7]/50"
            />
          </div>
          <button
            type="submit"
            className="h-14 px-8 rounded-full bg-[#12CCF7] text-black font-semibold hover:bg-[#12CCF7]/90 transition-colors"
          >
            Search
          </button>
        </form>

        <Link
          to="/democracydirectory?browse=all"
          className="mt-5 inline-block text-sm font-semibold text-white underline underline-offset-4 hover:text-[#12CCF7]"
        >
          Browse all organizations
        </Link>
      </div>
    </section>
  );
}