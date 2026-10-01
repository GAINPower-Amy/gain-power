import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, ArrowRight, BookOpen, Clock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { createPageUrl } from "../utils";
import { useAuth } from "@/lib/AuthContext";
import QuickAccessBar from "@/components/shared/QuickAccessBar";
import { HELP_GROUPS, HELP_TOPICS, GETTING_STARTED_STEPS } from "@/data/helpContent";
import { getHelpIcon } from "@/components/help/helpIcons";

function HelpGuideCard({ guide }) {
  return (
    <Link
      to={createPageUrl("GuideDetail") + `?id=${guide.id}`}
      className="group flex flex-col rounded-xl border border-black/8 bg-white hover:border-black/20 overflow-hidden transition-all duration-200 hover:shadow-md"
    >
      <div className="relative h-40 bg-black/5 overflow-hidden shrink-0">
        {guide.featured_image ? (
          <img
            src={guide.featured_image}
            alt=""
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="w-full h-full bg-black/5 flex items-center justify-center">
            <BookOpen className="w-8 h-8 text-black/20" aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="flex flex-col flex-1 p-5">
        <h3 className="font-bold text-base leading-snug group-hover:text-[#144fd9] transition-colors line-clamp-2">{guide.title}</h3>
        <p className="text-sm text-black/50 mt-2 line-clamp-2 flex-1 leading-relaxed">{guide.summary}</p>
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-black/5">
          <div className="flex items-center gap-1 text-[10px] text-black/30">
            {guide.read_time_minutes && (
              <>
                <Clock className="w-3 h-3" aria-hidden="true" />
                {guide.read_time_minutes} min read
              </>
            )}
          </div>
          <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#144fd9] group-hover:gap-2 transition-all">
            Read <ArrowRight className="w-3 h-3" aria-hidden="true" />
          </span>
        </div>
      </div>
    </Link>
  );
}

function TopicCard({ topic }) {
  const Icon = getHelpIcon(topic.icon);
  const popular = topic.questions.slice(0, 3);
  return (
    <div className="border border-black/8 rounded-2xl p-6 hover:shadow-lg transition-shadow flex flex-col">
      <div className="flex items-start gap-3">
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: topic.color }}
        >
          <Icon className="w-5 h-5" style={{ color: topic.textColor || "#fff" }} aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <h3 className="text-lg font-semibold leading-snug">
            <Link to={`/Help/${topic.slug}`} className="hover:text-[#144fd9] transition-colors">
              {topic.label}
            </Link>
          </h3>
          <p className="text-sm text-black/60 mt-1 leading-relaxed">{topic.summary}</p>
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-black/5 flex-1">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-2">Popular questions</p>
        <ul className="space-y-1.5">
          {popular.map((item) => (
            <li key={item.id}>
              <Link
                to={`/Help/${topic.slug}#${item.id}`}
                className="text-sm text-black/70 hover:text-[#144fd9] hover:underline leading-snug"
              >
                {item.q}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <Link
        to={`/Help/${topic.slug}`}
        className="mt-4 inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#144fd9] hover:gap-2 transition-all"
      >
        All {topic.questions.length} questions <ArrowRight className="w-3 h-3" aria-hidden="true" />
      </Link>
    </div>
  );
}

export default function Help() {
  const [search, setSearch] = useState("");
  const { user } = useAuth();
  const term = search.trim().toLowerCase();

  const { data: helpGuides = [] } = useQuery({
    queryKey: ["help-guides"],
    queryFn: () => base44.entities.Guide.filter({ status: "published", category: "help" }, "-published_at", 20),
  });

  const filteredGuides = helpGuides.filter(
    (g) =>
      !term ||
      g.title?.toLowerCase().includes(term) ||
      g.summary?.toLowerCase().includes(term)
  );

  const results = useMemo(() => {
    if (!term) return [];
    return HELP_TOPICS.flatMap((topic) =>
      topic.questions
        .filter((item) => item.q.toLowerCase().includes(term) || item.a.toLowerCase().includes(term))
        .map((item) => ({ topic, item }))
    );
  }, [term]);

  const totalResults = results.length + filteredGuides.length;

  return (
    <div className="min-h-screen bg-white">
      {/* Hero + search */}
      <div className="bg-black text-white py-16 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/40 mb-3">Help Center</p>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">How can we help?</h1>
          <p className="text-white/60 text-lg mb-8">Answers about profiles, jobs, organizations, and the marketplace.</p>
          <div className="relative max-w-xl mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/30" aria-hidden="true" />
            <label htmlFor="help-search" className="sr-only">Search the Help Center</label>
            <input
              id="help-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for help..."
              className="w-full pl-12 pr-4 py-4 bg-white/10 border border-white/20 rounded-2xl text-white placeholder-white/40 focus:outline-none focus:border-white/60 text-sm"
            />
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        {/* Search results */}
        {term ? (
          <div>
            <p className="text-sm text-black/50 mb-6" role="status" aria-live="polite">
              {totalResults} result{totalResults !== 1 ? "s" : ""} for "<span className="font-medium text-black">{search.trim()}</span>"
            </p>

            {results.length > 0 && (
              <ul className="border border-black/8 rounded-2xl divide-y divide-black/5 mb-10">
                {results.map(({ topic, item }) => (
                  <li key={`${topic.slug}-${item.id}`}>
                    <Link
                      to={`/Help/${topic.slug}#${item.id}`}
                      className="block px-6 py-4 hover:bg-black/[0.02] transition-colors"
                    >
                      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-1">{topic.label}</p>
                      <p className="font-medium text-sm text-black">{item.q}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            {filteredGuides.length > 0 && (
              <div className="mb-10">
                <h2 className="text-2xl font-bold mb-6">Help guides & tutorials</h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredGuides.map((g) => <HelpGuideCard key={g.id} guide={g} />)}
                </div>
              </div>
            )}

            {totalResults === 0 && (
              <div className="text-center py-16">
                <Search className="w-10 h-10 text-black/10 mx-auto mb-3" aria-hidden="true" />
                <p className="text-black/40">No results found for "{search.trim()}"</p>
                <button onClick={() => setSearch("")} className="mt-3 text-sm text-[#144fd9] hover:underline">
                  Clear search
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Getting started */}
            <section aria-labelledby="getting-started-heading" className="mb-14">
              <div className="flex items-end justify-between border-b-2 border-black pb-4 mb-6">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-1">New here?</p>
                  <h2 id="getting-started-heading" className="text-2xl font-bold uppercase tracking-tight">Getting started</h2>
                </div>
                <Link to="/Help/getting-started" className="text-xs font-bold uppercase tracking-wider text-[#144fd9] hover:underline">
                  View all →
                </Link>
              </div>
              <ol className="grid md:grid-cols-3 gap-4">
                {GETTING_STARTED_STEPS.map((step) => {
                  const body = (
                    <>
                      <span className="w-8 h-8 rounded-full bg-black text-white text-sm font-bold flex items-center justify-center mb-4">
                        {step.n}
                      </span>
                      <h3 className="text-lg font-semibold group-hover:text-[#144fd9] transition-colors">{step.title}</h3>
                      <p className="text-sm text-black/60 mt-1 leading-relaxed">{step.desc}</p>
                    </>
                  );
                  const cls = "group block h-full border border-black/8 rounded-2xl p-6 hover:shadow-lg transition-shadow";
                  return (
                    <li key={step.n}>
                      {step.isAnchor ? (
                        <a href={step.to} className={cls}>{body}</a>
                      ) : (
                        <Link to={step.to} className={cls}>{body}</Link>
                      )}
                    </li>
                  );
                })}
              </ol>
              {user && (
                <p className="mt-4 text-sm text-black/60">
                  Already a member?{" "}
                  <Link to="/GettingStarted" className="font-semibold text-[#144fd9] hover:underline">
                    Open your Getting Started checklist
                  </Link>
                </p>
              )}
            </section>

            {/* Topics by user path */}
            <div id="topics" className="space-y-14 scroll-mt-24">
              {HELP_GROUPS.map((group) => {
                const topics = HELP_TOPICS.filter((t) => t.group === group.id);
                if (topics.length === 0) return null;
                return (
                  <section key={group.id} aria-labelledby={`group-${group.id}`}>
                    <div className="border-b-2 border-black pb-4 mb-6">
                      <h2 id={`group-${group.id}`} className="text-2xl font-bold uppercase tracking-tight">{group.label}</h2>
                      <p className="text-sm text-black/50 mt-1">{group.blurb}</p>
                    </div>
                    <div className="grid md:grid-cols-2 gap-6">
                      {topics.map((topic) => <TopicCard key={topic.slug} topic={topic} />)}
                    </div>
                  </section>
                );
              })}
            </div>

            {/* Help guides (admin-published, category "help") */}
            {filteredGuides.length > 0 && (
              <section className="mt-14" aria-labelledby="guides-heading">
                <div className="border-b-2 border-black pb-4 mb-6">
                  <h2 id="guides-heading" className="text-2xl font-bold uppercase tracking-tight">Help guides & tutorials</h2>
                </div>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredGuides.map((g) => <HelpGuideCard key={g.id} guide={g} />)}
                </div>
              </section>
            )}
          </>
        )}

        {/* Contact CTA */}
        <div className="mt-14 bg-black text-white rounded-3xl px-8 py-10 text-center">
          <h3 className="text-xl font-bold mb-2">Still have questions?</h3>
          <p className="text-white/60 mb-6 text-sm">Our team is happy to help. Reach out and we'll get back to you promptly.</p>
          <Link
            to="/Contact"
            className="inline-flex items-center gap-2 bg-white text-black font-semibold px-6 py-3 rounded-full text-sm hover:bg-white/90 transition-colors"
          >
            Contact Us
          </Link>
        </div>
      </div>
      <QuickAccessBar />
    </div>
  );
}
