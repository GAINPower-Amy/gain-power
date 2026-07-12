import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Search, Sparkles, Plus, Building2, SlidersHorizontal, X } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import GigCard, { CATEGORIES } from '@/components/gigs/GigCard';
import OrgCard from '@/components/shared/OrgCard';
import ConsultantCategoryGrid from '@/components/directory/ConsultantCategoryGrid';

const VENDOR_ORG_TYPES = [
  'political_consulting', 'tech_data_vendor', 'creative_media_vendor',
  'legal_compliance_accounting', 'fundraising_vendor', 'field_organizing_vendor',
  'training_coaching', 'other'
];

export default function ServicesHub() {
  const { user } = useAuth();
  const [mode, setMode] = useState('agencies');
  const [search, setSearch] = useState('');
  const [gigCategory, setGigCategory] = useState('all');
  const [orgCategory, setOrgCategory] = useState(null);
  const [gigSort, setGigSort] = useState('recommended');

  const { data: orgs = [], isLoading: orgsLoading } = useQuery({
    queryKey: ['services-orgs'],
    queryFn: () => base44.entities.Organization.filter({
      status: 'approved',
      org_type: { $in: VENDOR_ORG_TYPES }
    }, '-created_date', 200),
  });

  const { data: gigs = [], isLoading: gigsLoading } = useQuery({
    queryKey: ['services-gigs'],
    queryFn: () => base44.entities.Gig.filter({ status: 'published' }, '-created_date', 100),
  });

  const filteredOrgs = useMemo(() => {
    let result = [...orgs];
    if (orgCategory) result = result.filter(o => o.org_type === orgCategory);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(o =>
        o.org_name?.toLowerCase().includes(q) ||
        o.tagline?.toLowerCase().includes(q) ||
        (Array.isArray(o.tags) && o.tags.some(t => t.toLowerCase().includes(q)))
      );
    }
    const membershipOrder = { large: 4, medium: 3, small: 2, none: 1 };
    result.sort((a, b) => {
      const aTier = membershipOrder[a.membership_plan] || 0;
      const bTier = membershipOrder[b.membership_plan] || 0;
      if (aTier !== bTier) return bTier - aTier;
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    });
    return result;
  }, [orgs, orgCategory, search]);

  const getMin = g => g.packages?.length ? Math.min(...g.packages.map(p => p.price || 0)) : 0;

  const filteredGigs = useMemo(() => {
    let result = [...gigs];
    if (gigCategory !== 'all') result = result.filter(g => g.category === gigCategory);
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(g =>
        g.title?.toLowerCase().includes(q) ||
        g.tags?.some(t => t.toLowerCase().includes(q)) ||
        g.description?.toLowerCase().includes(q)
      );
    }
    const isBoosted = g => g.boosted_until && new Date(g.boosted_until) > new Date() ? 1 : 0;
    if (gigSort === 'newest') {
      result.sort((a, b) => new Date(b.created_date) - new Date(a.created_date));
    } else if (gigSort === 'price_low') {
      result.sort((a, b) => getMin(a) - getMin(b));
    } else if (gigSort === 'price_high') {
      result.sort((a, b) => getMin(b) - getMin(a));
    } else if (gigSort === 'rating') {
      result.sort((a, b) => (b.rating_avg || 0) - (a.rating_avg || 0));
    }
    result.sort((a, b) => isBoosted(b) - isBoosted(a));
    return result;
  }, [gigs, gigCategory, search, gigSort]);

  const handleSelectOrgCategory = (cat) => {
    setOrgCategory(cat || null);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="relative bg-black text-white py-14 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#12ccf7]/20 via-[#144fd9]/10 to-[#eb00b0]/20" />
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <span className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-6 text-[10px] font-bold tracking-[0.3em] uppercase text-[#12ccf7]">
            <Sparkles className="w-3 h-3" /> Services Marketplace
          </span>
          <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight leading-tight mb-4">
            Find the right services for your campaign
          </h1>
          <p className="text-white/60 text-lg mb-8 max-w-xl mx-auto">
            Browse vetted agencies &amp; firms, or buy a quick gig from a movement freelancer.
          </p>

          {/* Search */}
          <div className="relative max-w-xl mx-auto mb-6">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={mode === 'agencies' ? "Search firms, services, tools..." : "Search gigs, skills..."}
              className="w-full bg-white text-black pl-11 pr-10 py-3.5 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-[#12ccf7]"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                <X className="w-4 h-4 text-black/30" />
              </button>
            )}
          </div>

          {/* Mode Toggle */}
          <div className="inline-flex bg-white/10 rounded-full p-1 border border-white/10">
            <button
              onClick={() => setMode('agencies')}
              className={`px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                mode === 'agencies' ? 'bg-white text-black shadow' : 'text-white/60 hover:text-white'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" /> Agencies &amp; Firms
            </button>
            <button
              onClick={() => setMode('gigs')}
              className={`px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 ${
                mode === 'gigs' ? 'bg-white text-black shadow' : 'text-white/60 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" /> Quick Gigs
            </button>
          </div>

          <p className="text-white/40 text-xs mt-4">
            {mode === 'agencies'
              ? 'Browse firms & agencies for ongoing partnerships, RFPs, and custom projects.'
              : 'Buy packaged services with set prices and delivery timelines — done in days.'}
          </p>
        </div>
      </section>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {mode === 'agencies' ? (
          /* Agencies & Firms Mode */
          <div>
            <ConsultantCategoryGrid onSelectCategory={handleSelectOrgCategory} />

            <div className="flex items-center justify-between mb-6 mt-8">
              <p className="text-xs text-black/40">
                {orgsLoading ? 'Loading...' : `${filteredOrgs.length} firm${filteredOrgs.length !== 1 ? 's' : ''}`}
                {orgCategory && <span> in this category</span>}
              </p>
              <Link to="/DirectoryConsultants">
                <Button variant="outline" size="sm" className="rounded-full text-xs gap-1.5">
                  <SlidersHorizontal className="w-3.5 h-3.5" /> Advanced Filters
                </Button>
              </Link>
            </div>

            {orgsLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {Array(6).fill(0).map((_, i) => (
                  <div key={i} className="h-52 bg-black/5 rounded-2xl animate-pulse" />
                ))}
              </div>
            ) : filteredOrgs.length === 0 ? (
              <div className="text-center py-20">
                <Building2 className="w-12 h-12 text-black/10 mx-auto" />
                <p className="mt-4 text-black/40">No firms found matching your search.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredOrgs.map(org => <OrgCard key={org.id} org={org} />)}
              </div>
            )}
          </div>
        ) : (
          /* Quick Gigs Mode */
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div className="flex gap-2 overflow-x-auto pb-1">
                <button
                  onClick={() => setGigCategory('all')}
                  className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors ${
                    gigCategory === 'all' ? 'bg-black text-white' : 'bg-black/5 text-black/60 hover:bg-black/10'
                  }`}
                >
                  All
                </button>
                {CATEGORIES.map(cat => (
                  <button
                    key={cat.value}
                    onClick={() => setGigCategory(cat.value)}
                    className={`px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors ${
                      gigCategory === cat.value ? 'bg-black text-white' : 'bg-black/5 text-black/60 hover:bg-black/10'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
              <select
                value={gigSort}
                onChange={e => setGigSort(e.target.value)}
                className="text-sm border border-black/10 rounded-full px-4 py-1.5 bg-white focus:outline-none shrink-0"
              >
                <option value="recommended">Recommended</option>
                <option value="newest">Newest</option>
                <option value="price_low">Price: Low to High</option>
                <option value="price_high">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>

            <p className="text-xs text-black/40 mb-4">
              {gigsLoading ? 'Loading...' : `${filteredGigs.length} gig${filteredGigs.length !== 1 ? 's' : ''}`}
            </p>

            {gigsLoading ? (
              <div className="flex items-center justify-center min-h-[40vh]">
                <div className="w-8 h-8 border-4 border-black/20 border-t-black rounded-full animate-spin" />
              </div>
            ) : filteredGigs.length === 0 ? (
              <div className="text-center py-20">
                <Sparkles className="w-12 h-12 text-black/10 mx-auto" />
                <p className="mt-4 text-black/40">No gigs found.</p>
                {user && (
                  <Link to="/GigCreate" className="inline-flex items-center gap-2 mt-4 bg-[#12ccf7] text-black px-6 py-3 rounded-full font-bold uppercase tracking-wider text-sm hover:bg-[#12ccf7]/90">
                    <Plus className="w-4 h-4" /> Be the first — list a gig
                  </Link>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                {filteredGigs.map(gig => <GigCard key={gig.id} gig={gig} />)}
              </div>
            )}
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