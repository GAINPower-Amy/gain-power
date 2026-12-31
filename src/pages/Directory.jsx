import React, { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { publicList } from '@/lib/publicContent';
import PageMeta from '@/components/shared/PageMeta';
import DirectoryHero from '@/components/directory/DirectoryHero';
import DirectorySectorGrid from '@/components/directory/DirectorySectorGrid';
import ZoomOrgCard from '@/components/directory/ZoomOrgCard';
import OrgZoomPanel from '@/components/directory/OrgZoomPanel';
import { Button } from '@/components/ui/button';
import { ArrowRight, Plus, Search } from 'lucide-react';
import { ORG_TYPE_LABELS } from '@/lib/organizationTaxonomy';

const BROWSE_PAGE_SIZE = 24;
const BROWSE_MAX_PAGE = Math.floor(100000 / BROWSE_PAGE_SIZE) + 1;

// The camera move. Change ZOOM_MS to retime the whole transition; every fade
// below is a share of it.
const ZOOM_MS = 1100;
const ZOOM_EASE = [0.49, 0, 0.51, 1];
const PANEL_WIDTH_RATIO = 0.92;
const PANEL_MAX_WIDTH = 960;
const PANEL_HEIGHT_RATIO = 0.86;
const MOBILE_BREAKPOINT = 640;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const lockPageScroll = () => {
  const scrollbar = window.innerWidth - document.documentElement.clientWidth;
  if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;
  document.body.style.overflow = 'hidden';
};

const unlockPageScroll = () => {
  document.body.style.overflow = '';
  document.body.style.paddingRight = '';
};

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

  // "We're Hiring" shows only when the organization has a published job. One
  // lookup covers every card currently on screen.
  const visibleOrgIds = Array.from(new Set([...results, ...featuredOrgs].map((org) => org.id).filter(Boolean)));
  const { data: hiringOrgIds } = useQuery({
    queryKey: ['directoryHiringOrgs', visibleOrgIds.join(',')],
    queryFn: async () => {
      if (visibleOrgIds.length === 0) return new Set();
      try {
        const jobs = await publicList('Job', { org_id: { $in: visibleOrgIds } }, '-published_at', 500);
        return new Set(jobs.map((job) => job.org_id).filter(Boolean));
      } catch {
        // A failed lookup only costs the badge; the directory still renders.
        return new Set();
      }
    },
    enabled: visibleOrgIds.length > 0,
  });

  // ---- Zoom into the card -------------------------------------------------
  const [zoom, setZoom] = useState(null);
  const [isOpen, setIsOpen] = useState(false);
  const [tabsReady, setTabsReady] = useState(false);
  const ignoreNextPop = useRef(false);

  const openZoom = ({ org, cardEl, gridEl, cardId, gridId }) => {
    const cardRect = cardEl.getBoundingClientRect();
    const gridRect = gridEl.getBoundingClientRect();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const compact = vw < MOBILE_BREAKPOINT;
    const instant = prefersReducedMotion();
    const panelW = compact ? vw : Math.min(vw * PANEL_WIDTH_RATIO, PANEL_MAX_WIDTH);
    const panelH = compact ? vh : vh * PANEL_HEIGHT_RATIO;
    // The panel is as wide as the card is scaled up, so the card's box and the
    // panel's box are the same size at the start and end of the move.
    const scale = compact ? 1 : Math.max(panelW / cardRect.width, 1);
    const cardCenterX = cardRect.left + cardRect.width / 2;
    const cardCenterY = cardRect.top + cardRect.height / 2;
    const slug = org.slug || org.id;

    setZoom({
      org,
      slug,
      cardEl,
      cardId,
      gridId,
      compact,
      instant,
      scale,
      panelW,
      panelH,
      panelDx: compact ? 0 : cardCenterX - vw / 2,
      panelDy: compact ? 0 : cardCenterY - vh / 2,
      // Move the whole grid so the clicked card's centre lands on the panel's centre.
      gridX: compact ? 0 : (vw / 2 - gridRect.left) - scale * (cardCenterX - gridRect.left),
      gridY: compact ? 0 : (vh / 2 - gridRect.top) - scale * (cardCenterY - gridRect.top),
    });
    setIsOpen(true);
    setTabsReady(false);
    lockPageScroll();
    window.history.pushState({ orgZoom: slug }, '', `/org/${slug}`);
  };

  const finishClose = (current) => {
    // Only the move that started this close may clear it: a card opened in the
    // meantime keeps its own panel.
    setZoom((active) => (active === current ? null : active));
    setTabsReady(false);
    unlockPageScroll();
    window.setTimeout(() => current.cardEl?.focus?.(), 0);
  };

  const closeZoom = ({ fromHistory = false } = {}) => {
    if (!zoom || !isOpen) return;
    const current = zoom;
    const settle = current.instant ? 0 : ZOOM_MS;
    setIsOpen(false);
    setTabsReady(false);
    window.setTimeout(() => finishClose(current), settle + 20);
    if (!fromHistory && window.history.state?.orgZoom) {
      ignoreNextPop.current = true;
      window.history.back();
    }
  };

  // The browser Back button closes the panel instead of leaving the page.
  useEffect(() => {
    const onPopState = () => {
      if (ignoreNextPop.current) {
        ignoreNextPop.current = false;
        return;
      }
      if (window.history.state?.orgZoom || !zoom) return;
      const current = zoom;
      setIsOpen(false);
      setTabsReady(false);
      window.setTimeout(() => finishClose(current), (current.instant ? 0 : ZOOM_MS) + 20);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [zoom]);

  // The heavier profile tabs mount once the camera has landed.
  useEffect(() => {
    if (!zoom || !isOpen) return undefined;
    const timer = window.setTimeout(() => setTabsReady(true), zoom.instant ? 0 : ZOOM_MS);
    return () => window.clearTimeout(timer);
  }, [zoom, isOpen]);

  // Page header, filters and footer step aside while the panel is open.
  useEffect(() => {
    document.documentElement.classList.toggle('org-zoom-open', isOpen);
    return () => document.documentElement.classList.remove('org-zoom-open');
  }, [isOpen]);

  useEffect(() => () => unlockPageScroll(), []);

  const share = (from, to) => ({
    delay: zoom?.instant ? 0 : (ZOOM_MS * from) / 1000,
    duration: zoom?.instant ? 0 : (ZOOM_MS * (to - from)) / 1000,
    ease: ZOOM_EASE,
  });

  const transitions = {
    move: zoom?.instant
      ? { duration: 0 }
      : zoom?.compact
        ? { duration: 0.25, ease: 'easeOut' }
        : { duration: ZOOM_MS / 1000, ease: ZOOM_EASE },
    shade: zoom?.instant
      ? { duration: 0 }
      : zoom?.compact
        ? { duration: 0.25, ease: 'easeOut' }
        : { duration: ZOOM_MS / 1000, ease: ZOOM_EASE },
    panelOpacity: zoom?.instant
      ? { duration: 0 }
      : zoom?.compact
        ? { duration: 0.25, ease: 'easeOut' }
        : (isOpen ? share(0.39, 0.88) : share(0.12, 0.61)),
    cardOpacity: zoom?.instant
      ? { duration: 0 }
      : (isOpen ? share(0.5, 0.88) : share(0.12, 0.5)),
    grid: zoom?.instant || zoom?.compact ? { duration: 0 } : { duration: ZOOM_MS / 1000, ease: ZOOM_EASE },
  };

  const gridAnimate = (id) => (zoom && zoom.gridId === id && isOpen && !zoom.compact
    ? { x: zoom.gridX, y: zoom.gridY, scale: zoom.scale }
    : { x: 0, y: 0, scale: 1 });

  const gridProps = (id) => ({
    'data-zoom-grid': id,
    // While the panel is open the grid is scenery: neighbouring cards must not
    // take a second click.
    style: { transformOrigin: '0 0', pointerEvents: isOpen ? 'none' : undefined },
    animate: gridAnimate(id),
    transition: transitions.grid,
  });

  return (
    <div className="min-h-screen bg-white text-black">
      {/* Re-keyed when the panel closes so the directory's own title and share
          metadata come back after the profile's. */}
      <PageMeta
        key={zoom ? 'zoomed' : 'directory'}
        title="Democracy Directory"
        description="Explore employers across the pro-democracy community, including nonprofits, political organizations, companies, and service providers."
      />

      <div className="zoom-fade">
        <DirectoryHero
          key={q}
          initialQuery={q}
          onSearch={(query) => setSearchParams(query ? { q: query } : {})}
        />
      </div>

      {(q || browseAll) && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 border-b border-black/10" aria-labelledby="directory-results">
          <div className="zoom-fade">
            <h2 id="directory-results" ref={resultsHeading} tabIndex={-1} className="font-heading text-2xl sm:text-3xl text-black">
              {browseAll ? 'All organizations' : `Results for “${q}”`}
            </h2>
            <p role="status" className="text-sm text-black/60 mt-2">
              {loadingResults ? 'Loading organizations…' : resultsFailed ? 'Could not load organizations.' :
                browseAll ? `Page ${page}` : `Showing ${results.length} of ${matches.length} matches`}
            </p>
          </div>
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
            <motion.div {...gridProps('results')} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
              {results.map((org) => (
                <ZoomOrgCard
                  key={org.id}
                  org={org}
                  cardId={`results-${org.id}`}
                  faded={!!zoom && zoom.cardId === `results-${org.id}` && isOpen}
                  hiring={!!hiringOrgIds?.has(org.id)}
                  onOpen={openZoom}
                  transition={transitions.cardOpacity}
                />
              ))}
            </motion.div>
          ) : (
            <div className="text-black/60 py-8">
              <Search className="w-8 h-8 mb-3 opacity-40" aria-hidden="true" />
              <p>{browseAll || page > 1 ? 'No organizations on this page.' : 'No matching organizations.'}</p>
              {!browseAll && <Link to="/democracydirectory?browse=all" className="text-black font-semibold underline">Browse all organizations</Link>}
            </div>
          )}
          {!loadingResults && !resultsFailed && (page > 1 || hasNextPage) && (
            <nav className="zoom-fade flex gap-4 mt-8 text-sm font-semibold" aria-label="Organization pages">
              {page > 1 && <Link to={resultsLink(page - 1)} className="underline">Previous page</Link>}
              {hasNextPage && (
                <Link to={resultsLink(page + 1)} className="underline">Next page</Link>
              )}
            </nav>
          )}
        </section>
      )}

      <div className="zoom-fade">
        <DirectorySectorGrid />
      </div>

      {/* Featured Organizations */}
      <section className="bg-black/[0.03] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="zoom-fade flex flex-wrap items-center justify-between gap-4 mb-10">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-2 h-2 bg-[#144FD9]" aria-hidden="true" />
                <p className="text-xs font-semibold text-black/50">Featured</p>
              </div>
              <h2 className="font-heading text-3xl sm:text-4xl text-black leading-tight">
                Featured organizations
              </h2>
            </div>
            <Link to="/democracydirectory?browse=all">
              <Button variant="outline" className="!rounded-full">
                Browse all organizations <ArrowRight className="w-4 h-4" />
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
            <motion.div {...gridProps('featured')} className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {featuredOrgs.map((org) => (
                <ZoomOrgCard
                  key={org.id}
                  org={org}
                  cardId={`featured-${org.id}`}
                  faded={!!zoom && zoom.cardId === `featured-${org.id}` && isOpen}
                  hiring={!!hiringOrgIds?.has(org.id)}
                  onOpen={openZoom}
                  transition={transitions.cardOpacity}
                />
              ))}
            </motion.div>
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
      <section className="zoom-fade max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="relative overflow-hidden bg-black rounded-3xl p-8 sm:p-12 text-white">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl" aria-hidden="true" />
          <div className="relative max-w-xl">
            <Plus className="w-10 h-10 text-[#bffa30] mb-4" />
            <h2 className="font-heading text-3xl sm:text-4xl mb-4 leading-tight">
              List your organization
            </h2>
            <p className="text-white/70 mb-6">
              Get discovered by thousands of progressive professionals, recruits, and partners. Claim your
              existing profile or create a new one — it's free.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/Apply?intent=org">
                <Button className="bg-[#bffa30] text-black hover:bg-[#bffa30]/90 rounded-full px-8">
                  Create organization page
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
      <section className="zoom-fade bg-black text-white">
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

      {zoom && (
        <OrgZoomPanel
          zoom={zoom}
          open={isOpen}
          ready={tabsReady}
          onClose={() => closeZoom()}
          transitions={transitions}
        />
      )}
    </div>
  );
}