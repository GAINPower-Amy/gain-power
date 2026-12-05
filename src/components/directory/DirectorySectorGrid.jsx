import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const BROWSE_GROUPS = [
  {
    title: "Nonprofits & Political Organizations",
    description: "Advocacy organizations, nonprofits, coalitions, campaigns, political parties, and committees.",
    links: [
      { label: "Nonprofits & Advocacy", path: "/democracydirectory/nonprofits" },
      { label: "Campaigns, Parties & Committees", path: "/democracydirectory/political" },
    ],
  },
  {
    title: "Political Consultants, Freelancers, Technology, and Vendors",
    description: "Political consulting firms, pollsters, digital agencies, and political and civic technology providers.",
    links: [
      { label: "Browse Political Consultants, Freelancers, Technology, and Vendors", path: "/democracydirectory/marketplace" },
    ],
  },
];

export default function DirectorySectorGrid() {
  return (
    <section id="browse-organizations" className="max-w-7xl mx-auto px-4 sm:px-6 py-12 scroll-mt-24">
      <h2 className="font-display text-4xl sm:text-5xl uppercase text-black mb-7">Browse Organizations</h2>
      <div className="grid md:grid-cols-2 gap-4">
        {BROWSE_GROUPS.map(({ title, description, links }) => (
          <article key={title} className="p-6 sm:p-8 bg-black text-white rounded-3xl">
            <h3 className="font-display text-2xl sm:text-3xl uppercase leading-tight">{title}</h3>
            <p className="text-sm text-white/70 mt-3">{description}</p>
            <ul className="mt-5 space-y-3">
              {links.map(({ label, path }) => (
                <li key={path}>
                  <Link to={path} className="inline-flex items-center gap-2 text-sm font-bold text-[#12ccf7] hover:underline">
                    {label} <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
        <Link to="/democracydirectory?browse=all" className="underline underline-offset-4">All Organizations</Link>
        <Link to="/DirectoryMedia" className="underline underline-offset-4">Media & Publishers</Link>
        <Link to="/DirectoryCampaigns" className="underline underline-offset-4">Campaign Directory</Link>
      </div>
    </section>
  );
}