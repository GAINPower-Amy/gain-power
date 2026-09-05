import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Sparkles, Plus } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import GigCard from '@/components/gigs/GigCard';
import { useQuery } from '@tanstack/react-query';

const GIG_TAG_FAMILIES = ['capability', 'professional_role', 'client_experience', 'political_market', 'geography', 'constituency_expertise', 'issue_expertise', 'language_capability', 'creative_format', 'technology_function', 'technology_integration', 'engagement_model'];

export default function GigMarketplace() {
  const { user } = useAuth();
  const [gigs, setGigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('recommended');

  const { data: serviceCategories = [] } = useQuery({
    queryKey: ['gig-service-categories'],
    queryFn: () => base44.entities.ServiceCategory.filter({ status: 'active' }, 'sort_order', 500),
  });
  const categoryMap = useMemo(
    () => new Map(serviceCategories.map(item => [item.slug, item])),
    [serviceCategories]
  );
  const { data: marketplaceTags = [] } = useQuery({
    queryKey: ['gig-marketplace-tags'],
    queryFn: async () => {
      const groups = await Promise.all(GIG_TAG_FAMILIES.map(tag_family =>
        base44.entities.MarketplaceTag.filter({ status: 'active', tag_family }, 'name', 500)
      ));
      return groups.flat();
    },
  });
  const tagMap = useMemo(() => new Map(marketplaceTags.map(tag => [tag.slug, tag])), [marketplaceTags]);
  const topCategories = useMemo(
    () => serviceCategories.filter(item => item.level === 'marketplace_category' || !item.parent_slug),
    [serviceCategories]
  );

  useEffect(() => {
    (async () => {
      try {
        const data = await base44.entities.Gig.filter({ status: 'published' }, '-created_date', 100);
        setGigs(data);
      } catch (e) {}
      setLoading(false);
    })();
  }, []);

  const filtered = useMemo(() => {
    let result = [...gigs];
    if (category !== 'all') {
      result = result.filter(g => {
        const service = categoryMap.get(g.category);
        return (service?.parent_slug || g.category) === category;
      });
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(g =>
        g.title?.toLowerCase().includes(q) ||
        g.tags?.some(t => t.toLowerCase().includes(q) || tagMap.get(t)?.name?.toLowerCase().includes(q)) ||
        g.description?.toLowerCase().includes(q)
      );
    }
    const isBoosted = g => g.boosted_until && new Date(g.boosted_until) > new Date() ? 1 : 0;
    if (sort === 'newest') {
      result.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
    } else if (sort === 'price_low') {
      result.sort((a, b) => getMin(a) - getMin(b));
    } else if (sort === 'price_high') {
      result.sort((a, b) => getMin(b) - getMin(a));
    } else if (sort === 'rating') {
      result.sort((a, b) => (b.rating_avg || 0) - (a.rating_avg || 0));
    }
    result.sort((a, b) => isBoosted(b) - isBoosted(a));
    return result;
  }, [gigs, search, category, sort, categoryMap, tagMap]);

  const getMin = g => g.packages?.length ? Math.min(...g.packages.map(p => p.price || 0)) : 0;

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="relative bg-black text-white py-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#12ccf7]/20 via-[#144fd9]/10 to-[#eb00b0]/20" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <span className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-6 text-[10px] font-bold tracking-[0.3em] uppercase text-[#12ccf7]">
            <Sparkles className="w-3 h-3" /> Movement Freelancers
          </span>
          <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight leading-tight mb-4">
            Hire trusted pro-democracy freelancers
          </h1>
          <p className="text-white/60 text-lg mb-8 max-w-xl mx-auto">
            Design, copywriting, data, video, and more — from vetted members of our network.
          </p>
          <div className="relative max-w-xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search for services..."
              className="w-full bg-white text-black pl-11 pr-4 py-3.5 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-[#12ccf7]"
            />
          </div>
        </div>
      </section>

      {/* Filters + Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button
              onClick={() => setCategory('all')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors ${
                category === 'all' ? 'bg-black text-white' : 'bg-black/5 text-black/60 hover:bg-black/10'
              }`}
            >
              All
            </button>
            {topCategories.map(cat => (
              <button
                key={cat.slug}
                onClick={() => setCategory(cat.slug)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors ${
                  category === cat.slug ? 'bg-black text-white' : 'bg-black/5 text-black/60 hover:bg-black/10'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
          <select
            value={sort}
            onChange={e => setSort(e.target.value)}
            className="text-sm border border-black/10 rounded-full px-4 py-1.5 bg-white focus:outline-none"
          >
            <option value="recommended">Recommended</option>
            <option value="newest">Newest</option>
            <option value="price_low">Price: Low to High</option>
            <option value="price_high">Price: High to Low</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>

        {loading ? (
          <div className="flex items-center justify-center min-h-[40vh]">
            <div className="w-8 h-8 border-4 border-black/20 border-t-black rounded-full animate-spin" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-black/40 text-lg mb-4">No gigs found.</p>
            {user && (
              <Link to="/GigCreate" className="inline-flex items-center gap-2 bg-[#12ccf7] text-black px-6 py-3 rounded-full font-bold uppercase tracking-wider text-sm hover:bg-[#12ccf7]/90">
                <Plus className="w-4 h-4" /> Be the first — list a gig
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filtered.map(gig => (
              <GigCard key={gig.id} gig={gig} categoryLabel={categoryMap.get(gig.category)?.name} />
            ))}
          </div>
        )}
      </div>

      {/* Sell CTA */}
      {user && (
        <section className="bg-black text-white py-16">
          <div className="max-w-3xl mx-auto px-4 text-center">
            <h2 className="text-3xl font-black uppercase tracking-tight mb-4">Have a skill? Sell it here.</h2>
            <p className="text-white/60 mb-8">Join a marketplace of movement freelancers. Set your prices, keep 90% of every sale.</p>
            <Link to="/GigCreate" className="inline-flex items-center gap-2 bg-[#bffa30] text-black px-8 py-4 rounded-full font-bold uppercase tracking-wider text-sm hover:bg-[#bffa30]/90">
              <Plus className="w-4 h-4" /> Create a Gig
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}