import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Search, X, Users, Building2, Briefcase, Calendar, FileText, BookOpen, Package, Compass, Loader2 } from 'lucide-react';
import { searchSitePages } from '@/lib/sitePagesIndex';

const TYPE_CONFIG = {
  pages: { label: 'Pages', icon: Compass, color: 'text-cyan-600 bg-cyan-50' },
  members: { label: 'People', icon: Users, color: 'text-blue-600 bg-blue-50' },
  orgs: { label: 'Organizations', icon: Building2, color: 'text-purple-600 bg-purple-50' },
  jobs: { label: 'Jobs', icon: Briefcase, color: 'text-green-600 bg-green-50' },
  events: { label: 'Events', icon: Calendar, color: 'text-black bg-black/5' },
  posts: { label: 'Posts', icon: FileText, color: 'text-amber-600 bg-amber-50' },
  trainings: { label: 'Trainings', icon: BookOpen, color: 'text-teal-600 bg-teal-50' },
  resources: { label: 'Resources', icon: Package, color: 'text-rose-600 bg-rose-50' },
};

export default function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({});
  const [totalHits, setTotalHits] = useState(0);
  const [loading, setLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef(null);
  const containerRef = useRef(null);
  const debounceRef = useRef(null);
  const navigate = useNavigate();

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (query.trim().length < 2) {
      setResults({});
      setTotalHits(0);
      setSelectedIndex(-1);
      return;
    }
    setLoading(true);
    debounceRef.current = setTimeout(async () => {
      // Static page matches are computed client-side and always shown first.
      const pageMatches = searchSitePages(query);
      try {
        const res = await base44.functions.invoke('searchEverything', { q: query });
        const merged = { ...(res.data.results || {}) };
        if (pageMatches.length) merged.pages = pageMatches;
        setResults(merged);
        setTotalHits((res.data.totalHits || 0) + pageMatches.length);
        setSelectedIndex(-1);
      } catch (e) {
        // Backend failed — still show static page matches if any.
        setResults(pageMatches.length ? { pages: pageMatches } : {});
        setTotalHits(pageMatches.length);
        setSelectedIndex(-1);
      }
      setLoading(false);
    }, 250);
    return () => clearTimeout(debounceRef.current);
  }, [query]);

  // Listen for external trigger (e.g. home page hero search)
  useEffect(() => {
    const handler = (e) => {
      const q = e.detail?.query || '';
      setOpen(true);
      setQuery(q);
      setTimeout(() => inputRef.current?.focus(), 50);
    };
    document.addEventListener('open-global-search', handler);
    return () => document.removeEventListener('open-global-search', handler);
  }, []);

  // Click outside to close
  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Keyboard navigation
  const allResults = Object.values(results).flat();
  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => Math.min(prev + 1, allResults.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => Math.max(prev - 1, -1));
    } else if (e.key === 'Enter' && selectedIndex >= 0 && allResults[selectedIndex]) {
      e.preventDefault();
      navigate(allResults[selectedIndex].url);
      setOpen(false);
      setQuery('');
    } else if (e.key === 'Escape') {
      setOpen(false);
      setQuery('');
    }
  };

  const handleSelect = (item) => {
    navigate(item.url);
    setOpen(false);
    setQuery('');
  };

  return (
    <div ref={containerRef} className="relative">
      {/* Search Input */}
      <button aria-label="Search"
        onClick={() => { setOpen(true); setTimeout(() => inputRef.current?.focus(), 50); }}
        className="p-2 rounded-full hover:bg-black/5 transition-colors"
      >
        <Search className="w-5 h-5" />
      </button>

      {/* Overlay */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh]">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => { setOpen(false); setQuery(''); }} />
          <div className="relative w-full max-w-xl mx-4 bg-white rounded-2xl shadow-2xl border border-black/10 overflow-hidden">
            {/* Input */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-black/5">
              {loading ? (
                <Loader2 className="w-5 h-5 text-black/40 animate-spin" />
              ) : (
                <Search className="w-5 h-5 text-black/40" />
              )}
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search people, orgs, jobs, events..."
                className="flex-1 bg-transparent text-base text-black placeholder:text-black/40 outline-none border-none focus:ring-0"
                autoFocus
              />
              {query && (
                <button onClick={() => setQuery('')} className="p-1 rounded-full hover:bg-black/5">
                  <X className="w-4 h-4 text-black/40" />
                </button>
              )}
            </div>

            {/* Results */}
            <div className="max-h-[60vh] overflow-y-auto">
              {totalHits === 0 && query.length >= 2 && !loading && (
                <div className="px-4 py-12 text-center">
                  <p className="text-black/40 font-medium">No results for "{query}"</p>
                  <p className="text-black/30 text-sm mt-1">Try a different search term</p>
                </div>
              )}

              {totalHits === 0 && query.length < 2 && (
                <div className="px-4 py-12 text-center">
                  <p className="text-black/30 text-sm">Type at least 2 characters to search</p>
                </div>
              )}

              {Object.entries(results).map(([type, items]) => {
                if (!items?.length) return null;
                const config = TYPE_CONFIG[type];
                if (!config) return null;
                const Icon = config.icon;

                return (
                  <div key={type}>
                    <div className="flex items-center gap-2 px-4 py-2 bg-black/[0.02]">
                      <Icon className="w-4 h-4 text-black/50" />
                      <span className="text-xs font-semibold uppercase tracking-wider text-black/40">{config.label}</span>
                      <span className="text-[10px] text-black/30 ml-auto">{items.length}</span>
                    </div>
                    {items.map((item) => {
                      const globalIndex = allResults.indexOf(item);
                      return (
                        <button
                          key={item.id}
                          onClick={() => handleSelect(item)}
                          className={`w-full flex items-center gap-3 px-4 py-3 hover:bg-black/[0.03] transition-colors text-left ${
                            globalIndex === selectedIndex ? 'bg-black/[0.06]' : ''
                          }`}
                        >
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 overflow-hidden ${!item.image ? config.color : ''}`}>
                            {item.image ? (
                              <img src={item.image} alt="" className="w-full h-full object-cover" />
                            ) : (
                              <Icon className="w-5 h-5" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-black truncate">{item.title}</p>
                            <p className="text-xs text-black/50 truncate">{item.subtitle}</p>
                          </div>
                          <span className="text-[10px] font-medium text-black/30 uppercase shrink-0">{config.label}</span>
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </div>

            {/* Footer */}
            {totalHits > 0 && (
              <div className="px-4 py-2.5 border-t border-black/5 flex items-center justify-between">
                <span className="text-xs text-black/40">{totalHits} result{totalHits !== 1 ? 's' : ''} across {Object.values(results).filter(a => a?.length).length} categories</span>
                <span className="text-[10px] text-black/30">↑↓ navigate · ↵ open · esc close</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}