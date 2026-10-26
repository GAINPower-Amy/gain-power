import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, Plus } from "lucide-react";

const SECTORS = [
  {
    index: "01",
    title: "Nonprofits & Advocacy",
    desc: "501(c)(3) and 501(c)(4) organizations, foundations, and coalitions fighting for progressive causes.",
    path: "/democracydirectory/nonprofits",
    sub: [
      { label: "Advocacy & coalitions", path: "/democracydirectory/nonprofits" },
      { label: "Foundations & funders", path: "/democracydirectory/nonprofits" },
      { label: "Voter education & registration", path: "/democracydirectory/nonprofits" },
    ],
  },
  {
    index: "02",
    title: "Political",
    desc: "PACs, super PACs, candidate campaigns, and party committees at every level of the ballot.",
    path: "/democracydirectory/political",
    sub: [
      { label: "PACs & Super PACs", path: "/democracydirectory/political" },
      { label: "Candidate campaigns", path: "/DirectoryCampaigns" },
      { label: "Party committees", path: "/democracydirectory/political" },
    ],
  },
  {
    index: "03",
    title: "Government",
    desc: "Official offices, agencies, legislative bodies, courts, and election authorities.",
    path: "/democracydirectory/government",
    sub: [
      { label: "Federal & state offices", path: "/democracydirectory/government" },
      { label: "Agencies & courts", path: "/democracydirectory/government" },
      { label: "Election authorities", path: "/democracydirectory/government" },
    ],
  },
  {
    index: "04",
    title: "Businesses & Consultants",
    desc: "Firms, freelancers, technology companies, and service providers who power the movement.",
    path: "/democracydirectory/marketplace",
    sub: [
      { label: "Political consulting", path: "/democracydirectory/marketplace" },
      { label: "Tech & data vendors", path: "/democracydirectory/marketplace" },
      { label: "Legal & compliance", path: "/democracydirectory/marketplace" },
    ],
  },
  {
    index: "05",
    title: "Media",
    desc: "Journalism, publishers, independent media, and creators covering democracy.",
    path: "/DirectoryMedia",
    sub: [
      { label: "Outlets & publishers", path: "/DirectoryMedia" },
      { label: "Independent media", path: "/DirectoryMedia" },
      { label: "Creators", path: "/DirectoryMedia" },
    ],
  },
];

// The five directory sectors as bold microsite landing tiles.
export default function DirectorySectorGrid() {
  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
      <div className="flex items-start justify-between gap-4 mb-10">
        <div>
          <div className="flex items-center gap-3 mb-3">
            <span className="w-2.5 h-2.5 bg-[#12ccf7]" aria-hidden="true" />
            <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-black/50">Browse</p>
          </div>
          <h2 className="font-display text-4xl sm:text-5xl uppercase text-black leading-none">
            Five sectors. One ecosystem.
          </h2>
        </div>
        <Link
          to="/Apply?intent=org"
          className="hidden md:inline-flex items-center gap-2 px-4 py-2 bg-[#bffa30] text-black text-sm font-bold rounded-full hover:bg-[#bffa30]/90 transition-colors shrink-0"
        >
          <Plus className="w-4 h-4" /> List an organization
        </Link>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {SECTORS.map((sector, i) => (
          <article
            key={sector.title}
            className={`group p-6 sm:p-8 bg-black text-white rounded-3xl transition-colors ${i === 0 ? "lg:col-span-2" : ""}`}
          >
            <span className="font-display text-[#bffa30] text-xl">{sector.index}</span>
            <h3 className="font-display text-2xl sm:text-3xl uppercase mt-2 leading-tight">
              <Link to={sector.path} className="hover:text-[#12ccf7] transition-colors">
                {sector.title}
              </Link>
            </h3>
            <p className="text-sm text-white/60 mt-3">{sector.desc}</p>
            <ul className="mt-5 space-y-2">
              {sector.sub.map((sub) => (
                <li key={sub.label}>
                  <Link
                    to={sub.path}
                    className="inline-flex items-center gap-2 text-sm text-white/80 hover:text-[#12ccf7] transition-colors"
                  >
                    <ArrowUpRight className="w-4 h-4 text-[#12ccf7]" />
                    {sub.label}
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              to={sector.path}
              className="mt-6 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-[#12ccf7]"
            >
              Explore
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}