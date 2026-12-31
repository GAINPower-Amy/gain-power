import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const MARKET_NAV = [
  { label: "Directory", to: "/democracydirectory/marketplace" },
  { label: "Technology", href: "/democracymarket#technology" },
  { label: "Compare", to: "/marketplace/compare" },
  { label: "Shortlist", to: "/marketplace/shortlist" },
];

const navClass = "px-3 py-2 text-[13px] font-semibold uppercase tracking-wide text-white/70 hover:text-black hover:bg-[#bffa30] rounded-full transition-colors whitespace-nowrap";

function MarketNavItem({ item }) {
  if (item.href) {
    return (
      <a href={item.href} className="px-3 py-2 text-[13px] font-semibold text-white/70 hover:text-black hover:bg-[#bffa30] rounded-full transition-colors whitespace-nowrap">
        {item.label}
      </a>
    );
  }
  return (
    <Link to={item.to} className="px-3 py-2 text-[13px] font-medium text-white/75 hover:text-black hover:bg-[#bffa30] rounded-full transition-colors whitespace-nowrap">
      {item.label}
    </Link>
  );
}

export default function DemocracyMarketShell({ children }) {
  return (
    <div className="min-h-screen bg-white text-black font-body flex flex-col">
      <header className="site-chrome sticky top-0 z-50 bg-black text-white border-b-2 border-[#bffa30]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="h-16 flex items-center justify-between gap-3">
            <Link to="/democracymarket" className="flex items-center gap-3 shrink-0" aria-label="Democracy Market home">
              <span className="w-2 h-9 bg-[#bffa30]" aria-hidden="true" />
              <span className="leading-none">
                <span className="block font-display uppercase text-lg sm:text-xl tracking-wide">
                  Democracy Market
                </span>
                <span className="block text-[9px] sm:text-[10px] uppercase tracking-[0.28em] text-white/45 mt-1">
                  A GAIN Power microsite
                </span>
              </span>
            </Link>

            <nav className="hidden lg:flex items-center gap-1">
              {MARKET_NAV.map((item) =>
                item.href ? (
                  <a key={item.label} href={item.href} className="px-3 py-2 text-sm font-medium text-white/70 hover:text-black hover:bg-[#bffa30] rounded-full transition-colors">
                    {item.label}
                  </a>
                ) : (
                  <Link key={item.label} to={item.to} className="px-3 py-2 text-sm font-medium text-white/70 hover:text-black hover:bg-[#bffa30] rounded-full transition-colors">
                    {item.label}
                  </Link>
                )
              )}
            </nav>

            <div className="flex items-center gap-2">
              <a href="https://gainpower.org" className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-white/70 hover:text-white transition-colors">
                GAIN Power <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <Link to="/OrgMembershipUpgrade" className="px-4 py-2 bg-[#bffa30] text-black text-xs font-extrabold uppercase tracking-wide rounded-full hover:bg-[#d3ff62] transition-colors">
                Get listed
              </Link>
            </div>
          </div>

          <div className="lg:hidden flex gap-1 overflow-x-auto pb-2 -mt-1">
            {MARKET_NAV.map((item) =>
              item.href ? (
                <a key={item.label} href={item.href} className="shrink-0 px-3 py-1.5 text-xs font-semibold text-white/70 border border-white/20 rounded-full">
                  {item.label}
                </a>
              ) : (
                <Link key={item.label} to={item.to} className="shrink-0 px-3 py-1.5 text-xs font-semibold text-white/70 border border-white/20 rounded-full">
                  {item.label}
                </Link>
              )
            )}
            <a href="https://gainpower.org" className="shrink-0 px-3 py-1.5 text-xs font-semibold text-[#bffa30] border border-[#bffa30]/40 rounded-full">
              GAIN Power ↗
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      <footer className="site-chrome bg-black text-white mt-20 border-t-2 border-[#bffa30]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <div className="flex items-center gap-3">
                <span className="w-2.5 h-7 bg-[#bffa30]" aria-hidden="true" />
                <span className="font-display uppercase text-lg tracking-wide">Democracy Market</span>
              </div>
              <p className="mt-4 text-sm text-white/50 leading-relaxed max-w-xs">
                The marketplace for the consultants, freelancers, technology, and vendors who power pro-democracy work.
              </p>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-white/40 mb-4">The Market</h4>
              <div className="space-y-2 text-sm">
                <Link to="/democracydirectory/marketplace" className="block text-white/70 hover:text-white">Firms &amp; Consultants</Link>
                <a href="/democracymarket#technology" className="block text-white/70 hover:text-white">Technology</a>
                <Link to="/marketplace/compare" className="block text-white/70 hover:text-white">Compare</Link>
                <Link to="/marketplace/shortlist" className="block text-white/70 hover:text-white">Shortlist</Link>
              </div>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-white/40 mb-4">For Vendors</h4>
              <div className="space-y-2 text-sm">
                <Link to="/OrgMembershipUpgrade" className="block text-white/70 hover:text-white">Get listed</Link>
                <Link to="/marketplace/manage" className="block text-white/70 hover:text-white">Manage your listing</Link>
                <Link to="/WhyListYourOrg" className="block text-white/70 hover:text-white">Why list your firm</Link>
                <Link to="/pricing" className="block text-white/70 hover:text-white">Pricing</Link>
              </div>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-white/40 mb-4">GAIN Power</h4>
              <div className="space-y-2 text-sm">
                <a href="https://gainpower.org" className="block text-white/70 hover:text-white">gainpower.org</a>
                <a href="https://gainpower.org/jobs" className="block text-white/70 hover:text-white">Jobs</a>
                <a href="https://gainpower.org/events" className="block text-white/70 hover:text-white">Events</a>
                <a href="https://gainpower.org/democracydirectory" className="block text-white/70 hover:text-white">Democracy Directory</a>
              </div>
            </div>
          </div>
          <div className="mt-12 pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between gap-3">
            <p className="text-xs text-white/40">Democracy Market is a GAIN Power microsite. © {new Date().getFullYear()} GAIN Power, LLC.</p>
            <a href="https://gainpower.org" className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-[#bffa30] hover:text-white">
              Back to GAIN Power <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}