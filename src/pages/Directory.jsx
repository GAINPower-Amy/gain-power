import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { publicList } from '@/lib/publicContent';
import PageMeta from '@/components/shared/PageMeta';
import DirectoryHero from '@/components/directory/DirectoryHero';
import DirectorySectorGrid from '@/components/directory/DirectorySectorGrid';
import DirectoryOrgCard from '@/components/directory/DirectoryOrgCard';
import { Button } from '@/components/ui/button';
import { ArrowRight, Plus, Search } from 'lucide-react';

function matchesQuery(org, q) {
  const haystack = [
    org.org_name,
    org.tagline,
    org.org_type,
    org.primary_location,
    ...(Array.isArray(org.categories) ? org.categories : []),
    ...(Array.isArray(org.tags) ? org.tags : []),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return haystack.includes(q);
}

// Democracy Directory microsite landing — the destination for democracydirectory.org.
export default function Directory() {
  const [searchParams, setSearchParams] = useSearchParams();
  const q = (searchParams.get('q') || '').trim().toLowerCase();

  const { data: featuredOrgs = [], isLoading } = useQuery({
    queryKey: ['directoryFeatured'],
    queryFn: () => publicList('Organization', { featured: true }, '-created_date', 6),
  });

  // The public content service caps each fetch at 100 records, so page
  // through the directory alphabetically until the search covers it all.
  const { data: allOrgs = [], isLoading: isSearching } = useQuery({
    queryKey: ['directoryHubOrgs'],
    queryFn: async () => {
      const PAGE_SIZE = 100;
      const MAX_ORGS = 1000;
      const all = [];
      for (let skip = 0; skip < MAX_ORGS; skip += PAGE_SIZE) {
        const page = await publicList('Organization', {}, 'org_name', PAGE_SIZE, skip);
        all.push(...page);
        if (page.length < PAGE_SIZE) break;
      }
      return all;
    },
    enabled: !!q,
  });

  const results = q ? allOrgs.filter((org) => matchesQuery(org, q)).slice(0, 24) : [];

  return (
    <div className="min-h-screen bg-white text-black">
      <PageMeta
        title="Democracy Directory"
        description="The Democracy Directory from GAIN Power — browse government offices, campaigns, nonprofits, consultants, and media across the pro-democracy ecosystem."
      />

      <DirectoryHero
        initialQuery={q}
        onSearch={(query) => setSearchParams(query ? { q: query } : {})}
      />

      {/* Search results — shown when the URL carries ?q= */}
      {q && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-14 border-b border-black/10">
          <h2 className="font-display text-3xl sm:text-4xl uppercase text-black">
            Results for “{q}”
          </h2>
          <p className="text-sm text-black/50 mt-2">
            {isSearching ? 'Searching…' : `${results.length} organization${results.length === 1 ? '' : 's'} found`}
          </p>
          {isSearching ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-36 bg-black/5 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : results.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
              {results.map((org) => (
                <DirectoryOrgCard key={org.id} org={org} />
              ))}
            </div>
          ) : (
            <div className="text-center py-14 text-black/40">
              <Search className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>
                No organizations matched “{q}”. Try a different term or{' '}
                <Link to="/democracydirectory/marketplace" className="text-black font-semibold underline">
                  browse the full directory
                </Link>
                .
              </p>
            </div>
          )}
        </section>
      )}

      <DirectorySectorGrid />

      {/* Featured Organizations */}
      <section className="bg-black/[0.03] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-10">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span className="w-2.5 h-2.5 bg-[#12ccf7]" aria-hidden="true" />
                <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-black/50">Featured</p>
              </div>
              <h2 className="font-display text-4xl sm:text-5xl uppercase text-black leading-none">
                Featured Organizations
              </h2>
            </div>
            <Link to="/democracydirectory/nonprofits">
              <Button variant="outline" className="!rounded-full">
                View All <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-48 bg-black/5 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : featuredOrgs.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {featuredOrgs.map((org) => (
                <DirectoryOrgCard key={org.id} org={org} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-black/40">
              <p>
                No featured organizations right now.{' '}
                <Link to="/democracydirectory/nonprofits" className="text-black font-semibold underline">
                  Browse all →
                </Link>
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Create / Claim CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="relative overflow-hidden bg-black rounded-3xl p-8 sm:p-12 text-white">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl" aria-hidden="true" />
          <div className="relative max-w-xl">
            <Plus className="w-10 h-10 text-[#bffa30] mb-4" />
            <h2 className="font-display text-3xl sm:text-5xl uppercase mb-4 leading-none">
              List Your Organization
            </h2>
            <p className="text-white/70 mb-6">
              Get discovered by thousands of progressive professionals, recruits, and partners. Claim your
              existing profile or create a new one — it's free.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/Apply?intent=org">
                <Button className="bg-[#bffa30] text-black hover:bg-[#bffa30]/90 rounded-full px-8">
                  Create Organization Page
                </Button>
              </Link>
              <Link to="/WhyListYourOrg">
                <Button variant="outline" className="bg-transparent text-white border-white/30 hover:bg-white/10 rounded-full px-8">
                  Learn More
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Microsite closing strip */}
      <section className="bg-black text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-white/60">
            The Democracy Directory is a{' '}
            <Link to="/about" className="text-[#12ccf7] hover:underline">GAIN Power</Link> project.
          </p>
          <div className="flex flex-wrap justify-center gap-6 text-sm">
            <Link to="/WhyListYourOrg" className="text-white/60 hover:text-white transition-colors">Why list your org</Link>
            <Link to="/Help" className="text-white/60 hover:text-white transition-colors">Help</Link>
            <Link to="/Apply?intent=org" className="text-white/60 hover:text-white transition-colors">Submit an organization</Link>
          </div>
        </div>
      </section>
    </div>
  );
}