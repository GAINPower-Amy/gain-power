import React from "react";
import { Link } from "react-router-dom";
import { Building2, BriefcaseBusiness, ArrowRight, Search } from "lucide-react";
import AdBanner from "@/components/shared/AdBanner";

const directoryCards = [
  {
    title: "Nonprofits & Political Groups",
    description:
      "Find nonprofits, advocacy groups, PACs and political committees, party committees, campaigns, labor unions, coalitions, voter engagement groups, and related institutions.",
    path: "/DirectoryNonprofits",
    cta: "Browse nonprofits & political groups",
    icon: Building2,
    accent: "bg-[#eb00b0]",
  },
  {
    title: "Firms & Freelancers",
    description:
      "Find consulting firms and freelancers, technology companies, and other vendors or service providers that work with campaigns, nonprofits, advocacy groups, and political organizations.",
    path: "/DirectoryConsultants",
    cta: "Browse firms & freelancers",
    icon: BriefcaseBusiness,
    accent: "bg-[#12ccf7]",
  },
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
            GAIN Power has two distinct discovery directories. They share an underlying employer system, but they are organized and filtered differently because people search for mission-driven political groups differently from firms and service providers.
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