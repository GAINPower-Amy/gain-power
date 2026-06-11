import React, { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Search, PlayCircle } from "lucide-react";
import PageMeta from "../components/shared/PageMeta";
import { createPageUrl } from "../utils";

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

export default function VideoHub() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const { data: videos = [] } = useQuery({
    queryKey: ["thought-leadership-videos"],
    queryFn: async () => {
      const allArticles = await base44.entities.ThoughtLeadership.filter({ status: "published" }, "-published_at");
      return allArticles.filter(a => !!a.video_url);
    },
  });

  const filteredVideos = videos.filter((article) => {
    const matchesSearch =
      article.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.excerpt?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      article.author_name?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || article.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <>
      <PageMeta
        title="Video Hub & Masterclasses"
        description="Watch expert insights, case studies, and leadership perspectives from pro-democracy professionals."
      />
      <div className="min-h-screen bg-white">
        <section className="bg-gradient-to-b from-black to-black/95 text-white py-16 md:py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="mb-8">
              <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-4 flex items-center gap-3">
                <PlayCircle className="w-10 h-10 text-[#12ccf7]" />
                Video Hub
              </h1>
              <p className="text-lg text-white/70 max-w-2xl">
                Masterclasses, webinars, and insights to build your progressive career.
              </p>
            </div>

            {/* Search */}
            <form onSubmit={(e) => e.preventDefault()} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search videos..."
                  className="w-full pl-12 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-sm text-white placeholder:text-white/30 focus:outline-none focus:border-[#12ccf7]"
                />
              </div>
            </form>
          </div>
        </section>

        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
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
                    All Videos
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

            <div className="lg:col-span-3">
              {filteredVideos.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-black/50">No videos found.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {filteredVideos.map((video) => (
                    <div key={video.id} className="border border-black/10 rounded-2xl overflow-hidden hover:border-[#12ccf7]/40 transition-colors group flex flex-col">
                      <Link to={createPageUrl("ThoughtLeadershipDetail") + `?id=${video.id}`} className="block relative aspect-video bg-black/5">
                        {video.featured_image ? (
                          <>
                            <img src={video.featured_image} alt={video.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                            <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                              <PlayCircle className="w-12 h-12 text-white opacity-80 group-hover:scale-110 group-hover:opacity-100 transition-all drop-shadow-md" />
                            </div>
                          </>
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-black/10">
                             <PlayCircle className="w-12 h-12 text-black/40 group-hover:scale-110 group-hover:text-black/60 transition-all" />
                          </div>
                        )}
                      </Link>
                      <div className="p-5 flex-1 flex flex-col">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs font-bold uppercase tracking-wider px-2 py-1 bg-[#12ccf7]/15 text-[#12ccf7] rounded-full">
                            {CATEGORIES.find((c) => c.value === video.category)?.label}
                          </span>
                        </div>
                        <Link to={createPageUrl("ThoughtLeadershipDetail") + `?id=${video.id}`}>
                          <h2 className="text-lg font-bold text-black hover:text-[#12ccf7] transition-colors line-clamp-2">
                            {video.title}
                          </h2>
                        </Link>
                        <p className="text-sm text-black/50 mt-2 flex-1">{video.author_name}</p>
                      </div>
                    </div>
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