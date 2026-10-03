import React from "react";
import { Link } from "react-router-dom";
import { Building2, BriefcaseBusiness, ArrowRight, Search, Landmark, Vote, Newspaper } from "lucide-react";
import AdBanner from "@/components/shared/AdBanner";

const directoryCards = [
  { title: "Government & Public Institutions", description: "Find official offices, legislative bodies, government agencies, election authorities, courts, and public institutions.", path: "/DirectoryGovernment", cta: "Browse government", icon: Landmark, accent: "bg-[#bffa30]" },
  { title: "Political Parties, Candidates & Committees", description: "Find political parties, party committees, candidate and ballot measure campaigns, PACs, and electoral organizations.", path: "/DirectoryPolitical", cta: "Browse political organizations", icon: Vote, accent: "bg-[#144fd9]" },
  { title: "Nonprofits", description: "Find advocacy organizations, NGOs, unions, foundations, education and research institutions, community groups, and faith organizations.", path: "/DirectoryNonprofits", cta: "Browse nonprofits", icon: Building2, accent: "bg-[#eb00b0]" },
  { title: "Businesses, Consultants & Vendors", description: "Find consulting firms, freelancers, technology companies, and other businesses and service providers.", path: "/DirectoryBusinesses", cta: "Browse businesses", icon: BriefcaseBusiness, accent: "bg-[#12ccf7]" },
  { title: "Media", description: "Find news outlets, journalism organizations, publishers, independent media, newsletters, podcasts, and creator enterprises.", path: "/DirectoryMedia", cta: "Browse media", icon: Newspaper, accent: "bg-[#48f1d0]" },
];

export default function Directory() {
  return (
    <div className="min-h-screen bg-[#f7f7f4]">
      <section className="bg-black text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wider mb-6">
            <Search className="w-4 h-4" /> Directories
          </div>
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-none max-w-4xl">
            Find the right kind of entity for what you need.
          </h1>
          <p className="mt-6 max-w-3xl text-lg text-white/70 leading-relaxed">
            Explore five sectors of the democracy ecosystem. Within each, narrow your search by organization type, activities, issues, geography, and legal status.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="grid md:grid-cols-2 gap-6">
          {directoryCards.map(({ title, description, path, cta, icon: Icon, accent }) => (
            <Link
              key={title}
              to={path}
              className="group bg-white rounded-3xl border-2 border-black p-7 sm:p-9 shadow-[5px_5px_0_#000] hover:-translate-y-1 transition-transform"
            >
              <div className={`w-12 h-12 rounded-2xl ${accent} flex items-center justify-center mb-6`}>
                <Icon className="w-6 h-6 text-black" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight">{title}</h2>
              <p className="mt-4 text-black/60 leading-relaxed">{description}</p>
              <div className="mt-7 flex items-center gap-2 font-bold text-sm">
                {cta} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>

        <div className="mt-8 rounded-3xl bg-[#bffa30] border-2 border-black p-7 sm:p-9">
          <h2 className="text-2xl font-black tracking-tight">Looking for employers or open roles?</h2>
          <p className="mt-3 max-w-3xl text-black/70 leading-relaxed">
            Jobs are the shared layer across the whole platform. Companies, nonprofits, political committees, campaigns, government offices, and other employers can all appear in the Jobs experience when they have active listings.
          </p>
          <Link to="/jobs" className="inline-flex items-center gap-2 mt-6 font-bold text-sm">
            Browse jobs <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="mt-8">
          <AdBanner placement="directory_sidebar" className="h-32 md:h-40" />
        </div>
      </section>
    </div>
  );
}