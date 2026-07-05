import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Star } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { CATEGORY_LABELS } from '@/components/gigs/GigCard';

export default function MarketplaceTeaser() {
  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await base44.entities.Gig.filter({ status: 'published' }, '-created_date', 4);
        setGigs(data);
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  return (
    <section className="bg-gradient-to-br from-[#12ccf7]/5 via-white to-[#bffa30]/5 py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="inline-flex items-center gap-2 bg-black text-[#bffa30] rounded-full px-3 py-1 text-[10px] font-bold tracking-[0.2em] uppercase mb-3">
              <Sparkles className="w-3 h-3" /> New
            </span>
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">
              Movement Freelance Marketplace
            </h2>
            <p className="text-black/50 text-sm mt-2 max-w-lg">
              Hire vetted pro-democracy freelancers for design, copywriting, data, video, and more.
            </p>
          </div>
          <Link to="/GigMarketplace" className="group flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-black hover:text-[#144fd9] transition-colors shrink-0">
            Browse All Gigs <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="aspect-[4/5] rounded-xl bg-black/5 animate-pulse" />
            ))}
          </div>
        ) : gigs.length === 0 ? null : (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {gigs.map(gig => {
              const minPrice = gig.packages?.length ? Math.min(...gig.packages.map(p => p.price || 0)) : 0;
              return (
                <Link key={gig.id} to={`/gig/${gig.slug || gig.id}`} className="group block">
                  <div className="bg-white rounded-xl border border-black/10 overflow-hidden hover:shadow-lg transition-all hover:-translate-y-0.5">
                    <div className="aspect-video bg-slate-100 overflow-hidden">
                      {gig.gallery_images?.[0] ? (
                        <img src={gig.gallery_images[0]} alt={gig.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                          <Sparkles className="w-8 h-8" />
                        </div>
                      )}
                    </div>
                    <div className="p-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#12ccf7] mb-1">
                        {CATEGORY_LABELS[gig.category] || gig.category}
                      </p>
                      <h3 className="font-semibold text-xs text-black line-clamp-2 min-h-[2rem] group-hover:text-[#144fd9] transition-colors">
                        {gig.title}
                      </h3>
                      <div className="flex items-center gap-1 mt-2">
                        <Star className={`w-3 h-3 ${gig.rating_avg ? 'fill-[#bffa30] text-[#bffa30]' : 'text-slate-200'}`} />
                        <span className="text-[10px] font-bold">{gig.rating_avg ? gig.rating_avg.toFixed(1) : 'New'}</span>
                      </div>
                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-black/5">
                        <span className="text-[10px] text-black/40">From</span>
                        <span className="font-black text-sm">${minPrice}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        <div className="mt-8 text-center">
          <Link to="/GigCreate" className="inline-flex items-center gap-2 bg-black text-white px-6 py-3 rounded-full font-bold uppercase tracking-wider text-xs hover:bg-black/80 transition-colors">
            Sell on GAIN <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </section>
  );
}