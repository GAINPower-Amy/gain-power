import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createPageUrl } from "../utils";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, BookmarkIcon, Share2, ArrowRight, CheckCircle2, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageMeta from "../components/shared/PageMeta";
import ShareButton from "../components/shared/ShareButton";
import AdBanner from "../components/shared/AdBanner";
import ReactMarkdown from "react-markdown";
import VideoPlayer from "../components/shared/VideoPlayer";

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

export default function ThoughtLeadershipDetail() {
  const [user, setUser] = useState(null);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const navigate = useNavigate();
  const { id: paramId } = useParams();

  const urlParams = new URLSearchParams(window.location.search);
  const urlId = urlParams.get("id");
  const articleIdParam = paramId || urlId;

  useEffect(() => {
    (async () => {
      const isAuth = await base44.auth.isAuthenticated();
      if (isAuth) {
        const me = await base44.auth.me();
        setUser(me);
      }
    })();
  }, []);

  const { data: article, isLoading } = useQuery({
    queryKey: ["thought-leadership-detail", articleIdParam],
    queryFn: async () => {
      if (!articleIdParam) return null;
      const res = await base44.entities.ThoughtLeadership.filter({ slug: articleIdParam });
      if (res.length) return res[0];
      return await base44.entities.ThoughtLeadership.read(articleIdParam);
    },
    enabled: !!articleIdParam,
  });
  
  const articleId = article?.id || articleIdParam;

  const { data: bookmarks = [] } = useQuery({
    queryKey: ["bookmarks", user?.email, articleId],
    queryFn: () =>
      user && articleId
        ? base44.entities.ThoughtLeadershipBookmark.filter({ user_email: user.email, article_id: articleId })
        : Promise.resolve([]),
    enabled: !!user && !!articleId,
  });

  const { data: relatedArticles = [] } = useQuery({
    queryKey: ["related-articles", article?.category],
    queryFn: () =>
      article
        ? base44.entities.ThoughtLeadership.filter({ status: "published", category: article.category }, "-published_at", 3)
        : Promise.resolve([]),
    enabled: !!article,
  });

  const { data: progressRecords = [], refetch: refetchProgress } = useQuery({
    queryKey: ["learning-progress", articleId, user?.email],
    queryFn: () => base44.entities.LearningProgress.filter({ 
      content_id: articleId, 
      user_email: user?.email,
      content_type: "thought_leadership"
    }),
    enabled: !!articleId && !!user
  });

  const isCompleted = progressRecords.length > 0;

  const toggleProgress = async () => {
    if (!user) {
      base44.auth.redirectToLogin(window.location.href);
      return;
    }
    if (isCompleted) {
      await base44.entities.LearningProgress.delete(progressRecords[0].id);
    } else {
      await base44.entities.LearningProgress.create({
        user_email: user.email,
        content_type: "thought_leadership",
        content_id: article.id,
        content_title: article.title,
        completed_at: new Date().toISOString()
      });
    }
    refetchProgress();
  };

  useEffect(() => {
    setIsBookmarked(bookmarks.length > 0);
  }, [bookmarks]);

  const toggleBookmark = async () => {
    if (!user) {
      base44.auth.redirectToLogin();
      return;
    }

    if (isBookmarked) {
      const bookmark = bookmarks[0];
      await base44.entities.ThoughtLeadershipBookmark.delete(bookmark.id);
      setIsBookmarked(false);
    } else {
      await base44.entities.ThoughtLeadershipBookmark.create({
        article_id: articleId,
        user_email: user.email,
      });
      setIsBookmarked(true);
    }
  };

  if (isLoading) {
    return <div className="min-h-screen bg-white flex items-center justify-center">Loading...</div>;
  }

  if (!article) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center">
        <p className="text-black/50 mb-4">Article not found</p>
        <Button onClick={() => navigate(createPageUrl("ThoughtLeadership"))}>Back to Articles</Button>
      </div>
    );
  }

  const category = CATEGORIES.find((c) => c.value === article.category);

  return (
    <>
      <PageMeta 
        title={article.title} 
        description={article.excerpt} 
        image={article.share_image || article.featured_image} 
        imageAlt={article.share_image_alt || article.title} 
      />
      <div className="min-h-screen bg-white">
        {/* ── HEADER ── */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
          <button onClick={() => navigate(createPageUrl("ThoughtLeadership"))} className="flex items-center gap-2 text-[#12ccf7] hover:text-[#12ccf7]/80 mb-6 font-semibold text-sm">
            <ArrowLeft className="w-4 h-4" /> Back to Articles
          </button>

          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 bg-[#12ccf7]/15 text-[#12ccf7] rounded-full">
                {category?.label}
              </span>
              {article.read_time_minutes && (
                <span className="text-xs text-black/50">{article.read_time_minutes} min read</span>
              )}
            </div>
            <h1 className="text-4xl md:text-5xl font-black text-black mb-6 tracking-tight">{article.title}</h1>

            <div className="flex items-center justify-between pb-8 border-b border-black/10">
              <div className="flex items-center gap-4">
                {article.author_headshot && (
                  <img
                    src={article.author_headshot}
                    alt={article.author_name}
                    className="w-14 h-14 rounded-full object-cover"
                  />
                )}
                <div>
                  <p className="font-semibold text-black">{article.author_name}</p>
                  {article.author_title && <p className="text-sm text-black/50">{article.author_title}</p>}
                  {article.published_at && (
                    <p className="text-xs text-black/40 mt-1">{new Date(article.published_at).toLocaleDateString()}</p>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Button onClick={toggleProgress} variant="outline" size="sm" className="gap-2 mr-2">
                  {isCompleted ? <CheckCircle2 className="w-4 h-4 text-green-500" /> : <Circle className="w-4 h-4 text-black/40" />}
                  <span className="hidden sm:inline">{isCompleted ? "Completed" : "Mark as Completed"}</span>
                </Button>
                <button
                  onClick={toggleBookmark}
                  className={`p-2 rounded-lg transition-colors ${
                    isBookmarked ? "bg-[#12ccf7]/15 text-[#12ccf7]" : "hover:bg-black/5 text-black/50"
                  }`}
                  title={isBookmarked ? "Remove bookmark" : "Add bookmark"}
                >
                  <BookmarkIcon className="w-5 h-5" fill={isBookmarked ? "currentColor" : "none"} />
                </button>
                <ShareButton title={article.title} url={`${window.location.origin}/functions/socialShare?type=article&id=${article.id}`} />
              </div>
            </div>
          </div>
        </div>

        {/* ── VIDEO / FEATURED IMAGE ── */}
        {article.video_url ? (
          <div className="max-w-4xl mx-auto px-4 sm:px-6 mb-12">
            <VideoPlayer url={article.video_url} />
          </div>
        ) : article.featured_image ? (
          <div className="w-full h-96 bg-black/5 overflow-hidden mb-8">
            <img src={article.featured_image} alt={article.title} className="w-full h-full object-cover" />
          </div>
        ) : (
          <div className="w-full h-96 bg-black/5 overflow-hidden mb-8 relative bg-black">
            <video src="https://media.base44.com/videos/public/698df6f8e4033c78a98bc691/9556bc680_generated_video.mp4" autoPlay loop muted playsInline className="w-full h-full object-cover opacity-60" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent flex items-end p-8">
              <h2 className="text-3xl font-black text-white uppercase tracking-wider">Thought Leadership</h2>
            </div>
          </div>
        )}

        {/* ── BODY ── */}
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
          <AdBanner placement="article_inline" className="w-full h-32 mb-10" />
          <div className="prose prose-lg max-w-none">
            <ReactMarkdown
              components={{
                h2: ({ children }) => <h2 className="text-3xl font-bold text-black mt-8 mb-4">{children}</h2>,
                h3: ({ children }) => <h3 className="text-2xl font-bold text-black mt-6 mb-3">{children}</h3>,
                p: ({ children }) => <p className="text-black/70 leading-relaxed mb-4">{children}</p>,
                ul: ({ children }) => <ul className="list-disc list-inside text-black/70 space-y-2 mb-4">{children}</ul>,
                ol: ({ children }) => <ol className="list-decimal list-inside text-black/70 space-y-2 mb-4">{children}</ol>,
                blockquote: ({ children }) => (
                  <blockquote className="border-l-4 border-[#12ccf7] pl-4 py-2 my-4 text-black/60 italic">{children}</blockquote>
                ),
              }}
            >
              {article.body}
            </ReactMarkdown>
          </div>

          {/* Tags */}
          {article.tags && article.tags.length > 0 && (
            <div className="mt-12 pt-8 border-t border-black/10">
              <div className="flex flex-wrap gap-2">
                {article.tags.map((tag) => (
                  <span key={tag} className="text-xs bg-black/5 text-black/60 px-3 py-1 rounded-full">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── RELATED ARTICLES ── */}
        {relatedArticles.length > 1 && (
          <section className="bg-black/5 mt-16 py-12">
            <div className="max-w-6xl mx-auto px-4 sm:px-6">
              <h2 className="text-2xl font-bold text-black mb-8">Related Articles</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {relatedArticles
                  .filter((a) => a.id !== article.id)
                  .slice(0, 3)
                  .map((item) => (
                    <a
                      key={item.id}
                      href={createPageUrl("ThoughtLeadershipDetail") + `?id=${item.id}`}
                      className="group bg-white rounded-lg overflow-hidden border border-black/10 hover:border-[#12ccf7] transition-all"
                    >
                      {item.featured_image && (
                        <div className="h-40 overflow-hidden bg-black/5">
                          <img
                            src={item.featured_image}
                            alt={item.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                          />
                        </div>
                      )}
                      <div className="p-4">
                        <p className="text-xs text-[#12ccf7] font-bold uppercase tracking-wider mb-2">
                          {CATEGORIES.find((c) => c.value === item.category)?.label}
                        </p>
                        <h3 className="font-bold text-black text-sm line-clamp-2 group-hover:text-[#12ccf7] transition-colors">
                          {item.title}
                        </h3>
                      </div>
                    </a>
                  ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </>
  );
}