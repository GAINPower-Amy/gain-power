import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "../utils";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Search, ArrowRight, BookmarkIcon, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageMeta from "../components/shared/PageMeta";

const CATEGORIES = [
  { value: "organizing", label: "Organizing" },
  { value: "tech", label: "Tech & Data" },
  { value: "leadership", label: "Leadership" },
  { value: "fundraising", label: "Fundraising" },
  { value: "field", label: "Field" },
  { value: "strategy", label: "Strategy" },
  { value: "communications", label: "Communications" },
  { value: "general", label: "General" },
];

export default function ThoughtLeadership() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    (async () => {
      const isAuth = await base44.auth.isAuthenticated();
      if (isAuth) {
        const me = await base44.auth.me();
        setUser(me);
      }
    })();
  }, []);

  const { data: articles = [] } = useQuery({
    queryKey: ["thought-leadership"],
    queryFn: () => base44.entities.ThoughtLeadership.filter({ status: "published" }, "-published_at"),
  });

  const { data: bookmarks = [] } = useQuery({
    queryKey: ["thought-leadership-bookmarks", user?.email],
    queryFn: () =>
      user ? base44.entities.ThoughtLeadershipBookmark.filter({ user_email: user.email }) : Promise.resolve([]),
    enabled: !!user,
  });

  const filteredArticles = articles.filter((article) => {
    const matchesSearch =
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.excerpt?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.author_name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || article.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const bookmarkedIds = new Set(bookmarks.map((b) => b.article_id));

  const toggleBookmark = async (articleId) => {
    if (!user) {
      base44.auth.redirectToLogin();
      return;
    }

    if (bookmarkedIds.has(articleId)) {
      const bookmark = bookmarks.find((b) => b.article_id === articleId);
      await base44.entities.ThoughtLeadershipBookmark.delete(bookmark.id);
    } else {
      await base44.entities.ThoughtLeadershipBookmark.create({
        article_id: articleId,
        user_email: user.email,
      });
    }
  };

  return (
    <>
      <PageMeta
        title="Thought Leadership"
        description="Expert insights, case studies, and leadership perspectives from pro-democracy professionals"
      />
      <div className="min-h-screen bg-white">
        {/* ── HERO ── */}
        <section className="bg-gradient-to-b from-black to-black/95 text-white py-16 md:py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="mb-8">
              <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-4">
                Thought Leadership
              </h1>
              <p className="text-lg text-white/70 max-w-2xl">
                Expert insights, case studies, and leadership perspectives from pro-democracy professionals.
              </p>
            </div>

            {/* Search */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
              }}
              className="flex gap-2"
            >
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search articles..."
                  className="w-full pl-12 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#12ccf7]"
                />
              </div>
            </form>
          </div>
        </section>

        {/* ── CONTENT ── */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Sidebar - Categories */}
            <div className="lg:col-span-1">
              <div className="bg-black/5 rounded-lg p-6 sticky top-20">
                <h3 className="font-bold text-sm uppercase tracking-wider mb-4">Categories</h3>
                <div className="space-y-2">
                  <button
                    onClick={() => setSelectedCategory("all")}
                    className={`block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                      selectedCategory === "all" ? "bg-[#12ccf7] text-black font-semibold" : "text-black/60 hover:bg-black/10"
                    }`}
                  >
                    All Articles
                  </button>
                  {CATEGORIES.map((cat) => (
                    <button
                      key={cat.value}
                      onClick={() => setSelectedCategory(cat.value)}
                      className={`block w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                        selectedCategory === cat.value
                          ? "bg-[#12ccf7] text-black font-semibold"
                          : "text-black/60 hover:bg-black/10"
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="lg:col-span-3">
              {filteredArticles.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-black/50">No articles found.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {filteredArticles.map((article) => (
                    <article
                      key={article.id}
                      className="border border-black/10 rounded-lg overflow-hidden hover:border-[#12ccf7]/40 transition-colors group"
                    >
                      <div className="md:flex">
                        {article.featured_image && (
                          <div className="md:w-48 md:h-48 overflow-hidden bg-black/5">
                            <img
                              src={article.featured_image}
                              alt={article.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                        )}
                        <div className="flex-1 p-6 flex flex-col justify-between">
                          <div>
                            <div className="flex items-center gap-2 mb-3">
                              <span className="text-xs font-bold uppercase tracking-wider px-2 py-1 bg-[#12ccf7]/15 text-[#12ccf7] rounded-full">
                                {CATEGORIES.find((c) => c.value === article.category)?.label}
                              </span>
                              {article.read_time_minutes && (
                                <span className="text-xs text-black/50">{article.read_time_minutes} min read</span>
                              )}
                            </div>
                            <Link to={createPageUrl("ThoughtLeadershipDetail") + `?id=${article.id}`}>
                              <h2 className="text-xl font-bold text-black hover:text-[#12ccf7] transition-colors mb-2">
                                {article.title}
                              </h2>
                            </Link>
                            <p className="text-sm text-black/60 line-clamp-2 mb-4">{article.excerpt}</p>
                          </div>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              {article.author_headshot && (
                                <img
                                  src={article.author_headshot}
                                  alt={article.author_name}
                                  className="w-10 h-10 rounded-full object-cover"
                                />
                              )}
                              <div>
                                <p className="text-xs font-semibold text-black">{article.author_name}</p>
                                {article.author_title && (
                                  <p className="text-xs text-black/50">{article.author_title}</p>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => toggleBookmark(article.id)}
                                className={`p-2 rounded-lg transition-colors ${
                                  bookmarkedIds.has(article.id)
                                    ? "bg-[#12ccf7]/15 text-[#12ccf7]"
                                    : "hover:bg-black/5 text-black/50"
                                }`}
                              >
                                <BookmarkIcon className="w-4 h-4" fill={bookmarkedIds.has(article.id) ? "currentColor" : "none"} />
                              </button>
                              <Link to={createPageUrl("ThoughtLeadershipDetail") + `?id=${article.id}`}>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-xs gap-1 text-black/60 hover:text-black"
                                >
                                  Read <ArrowRight className="w-3 h-3" />
                                </Button>
                              </Link>
                            </div>
                          </div>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}