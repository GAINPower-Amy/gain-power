import React, { useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { publicList } from '@/lib/publicContent';
import PageMeta from '@/components/shared/PageMeta';
import DirectoryHero from '@/components/directory/DirectoryHero';
import DirectorySectorGrid from '@/components/directory/DirectorySectorGrid';
import DirectoryOrgCard from '@/components/directory/DirectoryOrgCard';
import { Button } from '@/components/ui/button';
import { ArrowRight, Plus, Search } from 'lucide-react';
import { ORG_TYPE_LABELS } from '@/lib/organizationTaxonomy';

const BROWSE_PAGE_SIZE = 24;
const BROWSE_MAX_PAGE = Math.floor(100000 / BROWSE_PAGE_SIZE) + 1;

function matchesQuery(org, q) {
  const haystack = [
    org.org_name,
    org.tagline,
    org.org_type,
    ORG_TYPE_LABELS[org.org_type],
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
  const q = (searchParams.get('q') || '').trim();
  const browseAll = !q && searchParams.get('browse') === 'all';
  const requestedPage = Number(searchParams.get('page'));
  const page = Number.isInteger(requestedPage) && requestedPage > 0
    ? Math.min(requestedPage, BROWSE_MAX_PAGE)
    : 1;

  const { data: browsePage = [], isLoading: isBrowsing, isError: browseFailed, refetch: retryBrowse } = useQuery({
    queryKey: ['directoryBrowsePage', page],
    queryFn: () => publicList('Organization', {}, 'id', BROWSE_PAGE_SIZE + 1, (page - 1) * BROWSE_PAGE_SIZE),
    enabled: browseAll,
  });

  const resultsHeading = useRef(null);
  useEffect(() => {
    if (q || browseAll) resultsHeading.current?.focus();
  }, [q, browseAll, page]);

  const resultsLink = (nextPage) => {
    const params = new URLSearchParams(browseAll ? { browse: 'all' } : { q });
    params.set('page', String(nextPage));
    return `/democracydirectory?${params}`;
  };

  const { data: featuredOrgs = [], isLoading } = useQuery({
    queryKey: ['directoryFeatured'],
    queryFn: () => publicList('Organization', { featured: true }, '-created_date', 6),
  });

  // The public content service caps each fetch at 100 records, so page
  // through the directory alphabetically until the search covers it all.
  const { data: allOrgs = [], isLoading: isSearching, isError: searchFailed, refetch: retrySearch } = useQuery({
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

  const matches = q ? allOrgs.filter((org) => matchesQuery(org, q.toLowerCase())) : [];
  const results = browseAll
    ? browsePage.slice(0, BROWSE_PAGE_SIZE)
    : matches.slice((page - 1) * BROWSE_PAGE_SIZE, page * BROWSE_PAGE_SIZE);
  const hasNextPage = browseAll
    ? page < BROWSE_MAX_PAGE && browsePage.length > BROWSE_PAGE_SIZE
    : page * BROWSE_PAGE_SIZE < matches.length;
  const loadingResults = browseAll ? isBrowsing : isSearching;
  const resultsFailed = browseAll ? browseFailed : searchFailed;

  return (
    <div className="min-h-screen bg-white text-black">
      <PageMeta
        title="Democracy Directory"
        description="Explore employers across the pro-democracy community, including nonprofits, political organizations, companies, and service providers."
      />

      <DirectoryHero
        key={q}
        initialQuery={q}
        onSearch={(query) => setSearchParams(query ? { q: query } : {})}
      />

      {(q || browseAll) && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 border-b border-black/10" aria-labelledby="directory-results">
          <h2 id="directory-results" ref={resultsHeading} tabIndex={-1} className="font-display text-3xl sm:text-4xl uppercase text-black">
            {browseAll ? 'All Organizations' : `Results for “${q}”`}
          </h2>
          <p role="status" className="text-sm text-black/60 mt-2">
            {loadingResults ? 'Loading organizations…' : resultsFailed ? 'Could not load organizations.' :
              browseAll ? `Page ${page}` : `Showing ${results.length} of ${matches.length} matches`}
          </p>
          {loadingResults ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8" aria-hidden="true">
              {Array.from({ length: 6 }, (_, index) => (
                <div key={index} className="h-36 bg-black/5 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : resultsFailed ? (
            <Button variant="outline" className="mt-5" onClick={() => browseAll ? retryBrowse() : retrySearch()}>
              Try again
            </Button>
          ) : results.length > 0 ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
              {results.map((org) => <DirectoryOrgCard key={org.id} org={org} />)}
            </div>
          ) : (
            <div className="text-black/60 py-8">
              <Search className="w-8 h-8 mb-3 opacity-40" aria-hidden="true" />
              <p>{browseAll || page > 1 ? 'No organizations on this page.' : 'No matching organizations.'}</p>
              {!browseAll && <Link to="/democracydirectory?browse=all" className="text-black font-semibold underline">Browse all organizations</Link>}
            </div>
          )}
          {!loadingResults && !resultsFailed && (page > 1 || hasNextPage) && (
            <nav className="flex gap-4 mt-8 text-sm font-semibold" aria-label="Organization pages">
              {page > 1 && <Link to={resultsLink(page - 1)} className="underline">Previous page</Link>}
              {hasNextPage && (
                <Link to={resultsLink(page + 1)} className="underline">Next page</Link>
              )}
            </nav>
          )}
        </section>
      )}

      <DirectorySectorGrid />

      {/* Featured Organizations */}
      <section className="bg-black/[0.03] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span className="w-2.5 h-2.5 bg-[#12ccf7]" aria-hidden="true" />
                <p className="text-[11px] font-bold uppercase tracking-[0.3em] text-black/50">Featured</p>
              </div>
              <h2 className="font-display text-4xl sm:text-5xl uppercase text-black leading-none">
                Featured Organizations
              </h2>
            </div>
            <Link to="/democracydirectory?browse=all">
              <Button variant="outline" className="!rounded-full">
                Browse All Organizations <ArrowRight className="w-4 h-4" />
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
                <Link to="/democracydirectory?browse=all" className="text-black font-semibold underline">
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