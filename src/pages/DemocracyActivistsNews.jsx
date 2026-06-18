import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { ExternalLink, Mail, Star, TrendingUp } from "lucide-react";
import PageMeta from "@/components/shared/PageMeta";

export default function DemocracyActivistsNews() {
  const { data: newsletters = [], isLoading } = useQuery({
    queryKey: ["newsletters"],
    queryFn: () => base44.entities.NewsletterDirectory.list()
  });

  const internalNewsletters = newsletters.filter(n => n.category === "internal");
  const communityNewsletters = newsletters.filter(n => n.category !== "internal");

  return (
    <>
      <PageMeta title="Democracy Activists News" description="Discover top newsletters from GAIN Power and the pro-democracy community." />
      <div className="min-h-screen bg-white">
        {/* HERO */}
        <section className="bg-gradient-to-b from-black to-slate-900 text-white py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 text-center">
            <Mail className="w-12 h-12 text-[#12ccf7] mx-auto mb-6" />
            <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tight mb-6">
              Democracy Activists News
            </h1>
            <p className="text-xl text-white/70 max-w-2xl mx-auto">
              Your curated directory of the best pro-democracy, campaigning, and political tech newsletters.
            </p>
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          {isLoading ? (
            <div className="flex justify-center py-20">
              <div className="w-8 h-8 border-4 border-black/20 border-t-[#12ccf7] rounded-full animate-spin"></div>
            </div>
          ) : (
            <div className="space-y-16">
              {/* Official Newsletters */}
              <section>
                <div className="flex items-center gap-3 mb-8 border-b border-black/10 pb-4">
                  <Star className="w-6 h-6 text-[#eb00b0]" />
                  <h2 className="text-2xl font-bold uppercase tracking-tight">Official GAIN Power Newsletters</h2>
                </div>
                {internalNewsletters.length === 0 ? (
                  <p className="text-black/50 italic">No official newsletters added yet. Admins can add them in the dashboard.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {internalNewsletters.map(nl => <NewsletterCard key={nl.id} newsletter={nl} />)}
                  </div>
                )}
              </section>

              {/* Community Favorites */}
              <section>
                <div className="flex items-center gap-3 mb-8 border-b border-black/10 pb-4">
                  <TrendingUp className="w-6 h-6 text-[#bffa30]" />
                  <h2 className="text-2xl font-bold uppercase tracking-tight">Community Favorites</h2>
                </div>
                {communityNewsletters.length === 0 ? (
                  <p className="text-black/50 italic">No community newsletters added yet. Admins can add them in the dashboard.</p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {communityNewsletters.map(nl => <NewsletterCard key={nl.id} newsletter={nl} />)}
                  </div>
                )}
              </section>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function NewsletterCard({ newsletter }) {
  return (
    <a 
      href={newsletter.url} 
      target="_blank" 
      rel="noopener noreferrer"
      className="group block h-full bg-white border border-black/10 rounded-2xl overflow-hidden hover:shadow-xl hover:border-[#12ccf7]/50 transition-all duration-300 flex flex-col"
    >
      {newsletter.thumbnail_url ? (
        <div className="h-40 w-full bg-slate-100 overflow-hidden relative">
          <img src={newsletter.thumbnail_url} alt={newsletter.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        </div>
      ) : (
        <div className="h-32 w-full bg-gradient-to-br from-slate-100 to-slate-200 flex items-center justify-center">
          <Mail className="w-8 h-8 text-black/20" />
        </div>
      )}
      <div className="p-6 flex-1 flex flex-col">
        <h3 className="text-xl font-bold text-black group-hover:text-[#144fd9] transition-colors mb-2">
          {newsletter.title}
        </h3>
        {newsletter.author && (
          <p className="text-sm font-semibold text-black/60 mb-3">By {newsletter.author}</p>
        )}
        <p className="text-sm text-black/70 flex-1">
          {newsletter.description}
        </p>
        <div className="mt-6 flex items-center text-sm font-bold text-[#12ccf7] uppercase tracking-wider group-hover:text-[#144fd9] transition-colors">
          Read & Subscribe <ExternalLink className="w-4 h-4 ml-2" />
        </div>
      </div>
    </a>
  );
}