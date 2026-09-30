import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Quote, Play, ArrowRight, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import VideoPlayer from "@/components/shared/VideoPlayer";

export default function TestimonialsShowcase() {
  const [featured, setFeatured] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const all = await base44.entities.SiteTestimonial.filter(
          { status: "published" },
          { sort: "-sort_order,created_date", limit: 50 }
        );
        const rows = (all.items || []).filter((t) => t.quote && t.author_name);
        const featuredRow = rows.find((t) => t.featured_image || t.video_link || t.video_file_url) || rows[0] || null;
        setFeatured(featuredRow);
        setItems(featuredRow ? rows.filter((r) => r.id !== featuredRow.id) : rows);
      } catch (e) {
        // ignore
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <div className="bg-black text-white py-16 md:py-24 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: "radial-gradient(circle at 20% 30%, #12ccf7 0%, transparent 40%), radial-gradient(circle at 80% 70%, #eb00b0 0%, transparent 40%)" }} />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 relative text-center">
          <Quote className="w-12 h-12 text-[#12ccf7] mx-auto mb-6" />
          <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight mb-4">
            Stories from the GAIN Power Community
          </h1>
          <p className="text-white/70 text-lg md:text-xl leading-relaxed max-w-2xl mx-auto">
            Real experiences from organizers, campaigners, and progressive professionals who use GAIN Power to connect, hire, and grow.
          </p>
          <Link to="/testimonial">
            <Button className="mt-8 bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full px-8 py-6 font-bold uppercase tracking-wider">
              <Sparkles className="w-4 h-4 mr-2" /> Share Your Story
            </Button>
          </Link>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 md:py-16">
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <div className="w-8 h-8 border-4 border-black/20 border-t-black rounded-full animate-spin" />
          </div>
        ) : items.length === 0 && !featured ? (
          <div className="text-center py-24">
            <Quote className="w-12 h-12 text-black/20 mx-auto mb-4" />
            <h2 className="text-2xl font-bold mb-2">No testimonials yet</h2>
            <p className="text-black/60 mb-8">Be the first to share your story with the community.</p>
            <Link to="/testimonial">
              <Button className="bg-[#12ccf7] text-black hover:bg-[#12ccf7]/90 rounded-full px-8">
                Submit a Testimonial
              </Button>
            </Link>
          </div>
        ) : (
          <>
            {/* Featured testimonial */}
            {featured && (
              <div className="mb-16 grid md:grid-cols-2 gap-8 md:gap-12 items-center">
                {featured.featured_image && (
                  <div className="rounded-2xl overflow-hidden border border-black/10 shadow-md order-2 md:order-1">
                    <img src={featured.featured_image} alt={featured.author_name} className="w-full aspect-video object-cover" />
                  </div>
                )}
                {featured.video_link && !featured.featured_image && (
                  <div className="rounded-2xl overflow-hidden border border-black/10 shadow-md order-2 md:order-1">
                    <VideoPlayer url={featured.video_link} />
                  </div>
                )}
                {featured.video_file_url && !featured.featured_image && !featured.video_link && (
                  <div className="rounded-2xl overflow-hidden border border-black/10 shadow-md order-2 md:order-1">
                    <video src={featured.video_file_url} controls className="w-full aspect-video object-cover" />
                  </div>
                )}
                {!featured.featured_image && !featured.video_link && !featured.video_file_url && (
                  <div className="hidden md:block order-2 md:order-1" />
                )}
                <div className={featured.featured_image || featured.video_link || featured.video_file_url ? "order-1 md:order-2" : "md:col-span-2"}>
                  <Quote className="w-10 h-10 text-[#12ccf7] mb-4" />
                  <blockquote className="text-2xl md:text-3xl font-bold leading-snug text-black mb-6">
                    "{featured.quote}"
                  </blockquote>
                  <AuthorRow t={featured} />
                </div>
              </div>
            )}

            {/* Grid of testimonials */}
            {items.length > 0 && (
              <>
                <h2 className="text-2xl font-black uppercase tracking-tight mb-8 flex items-center gap-2">
                  More Stories
                </h2>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {items.map((t) => (
                    <TestimonialCard key={t.id} t={t} />
                  ))}
                </div>
              </>
            )}

            {/* CTA */}
            <div className="mt-16 bg-gradient-to-r from-[#12ccf7]/10 to-[#eb00b0]/10 border border-black/10 rounded-2xl p-8 md:p-12 text-center">
              <h3 className="text-2xl md:text-3xl font-black uppercase tracking-tight mb-3">Your Story Matters</h3>
              <p className="text-black/60 mb-6 max-w-xl mx-auto">
                Every testimonial helps another organizer discover how GAIN Power can support their work.
              </p>
              <Link to="/testimonial">
                <Button className="bg-black text-white hover:bg-black/80 rounded-full px-8 py-6 font-bold uppercase tracking-wider">
                  Share Your Story <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function AuthorRow({ t }) {
  return (
    <div className="flex items-center gap-4">
      {t.author_headshot ? (
        <img src={t.author_headshot} alt={t.author_name} className="w-14 h-14 rounded-full object-cover border border-black/10" />
      ) : (
        <div className="w-14 h-14 rounded-full bg-[#12ccf7]/20 text-[#12ccf7] font-bold flex items-center justify-center border border-[#12ccf7]/30">
          {t.author_name.charAt(0).toUpperCase()}
        </div>
      )}
      <div>
        <div className="font-bold text-black">{t.author_name}</div>
        {(t.author_title || t.author_org) && (
          <div className="text-sm text-black/60">
            {t.author_title}{t.author_title && t.author_org ? ", " : ""}{t.author_org}
          </div>
        )}
      </div>
    </div>
  );
}

function TestimonialCard({ t }) {
  const hasVideo = t.video_link || t.video_file_url;
  return (
    <div className="bg-white border border-black/10 rounded-2xl p-6 hover:shadow-md transition-shadow flex flex-col">
      <Quote className="w-7 h-7 text-[#12ccf7] mb-3 shrink-0" />
      <p className="text-black/80 leading-relaxed mb-6 flex-1 line-clamp-5">"{t.quote}"</p>
      {hasVideo && (
        <div className="mb-4">
          {t.video_link ? (
            <VideoPlayer url={t.video_link} />
          ) : (
            <video src={t.video_file_url} controls className="w-full rounded-lg" />
          )}
        </div>
      )}
      <div className="pt-4 border-t border-black/5 mt-auto">
        <AuthorRow t={t} />
      </div>
    </div>
  );
}