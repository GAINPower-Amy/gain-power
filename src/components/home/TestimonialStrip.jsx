import React from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Quote } from "lucide-react";

const getYouTubeEmbedUrl = (url) => {
  if (!url) return null;
  const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
  const match = url.match(regExp);
  if (match && match[2].length === 11) {
    return `https://www.youtube.com/embed/${match[2]}`;
  }
  return null;
};

const getVimeoEmbedUrl = (url) => {
  if (!url) return null;
  const match = url.match(/vimeo\.com\/(?:.*#|.*\/videos\/)?([0-9]+)/);
  if (match && match[1]) {
    return `https://player.vimeo.com/video/${match[1]}`;
  }
  return null;
};

export default function TestimonialStrip() {
  const { data: testimonials = [] } = useQuery({
    queryKey: ["home-site-testimonials"],
    queryFn: () => base44.entities.SiteTestimonial.filter({ status: "published" }, "-created_date"),
  });

  if (testimonials.length === 0) return null;

  return (
    <section className="bg-slate-50 border-t border-b border-black/5 py-20 mt-20 overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center mb-12">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-2">What They're Saying</p>
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">Community Voices</h2>
        </div>

        <div className="flex gap-6 overflow-x-auto pb-8 snap-x snap-mandatory scrollbar-hide -mx-4 px-4 sm:mx-0 sm:px-0">
          {testimonials.map((t) => {
            const ytEmbed = getYouTubeEmbedUrl(t.video_link);
            const vimeoEmbed = getVimeoEmbedUrl(t.video_link);
            const hasVideo = t.video_file_url || ytEmbed || vimeoEmbed || t.video_link;
            const hasLargeMedia = hasVideo || t.featured_image;

            return (
              <div 
                key={t.id} 
                className="snap-center shrink-0 w-[85vw] sm:w-[400px] border border-black/10 rounded-2xl bg-white flex flex-col overflow-hidden shadow-sm hover:shadow-md transition-shadow"
              >
                {hasLargeMedia && (
                  <div className="w-full bg-black aspect-video flex-shrink-0">
                    {t.video_file_url ? (
                      <video src={t.video_file_url} controls className="w-full h-full object-cover" />
                    ) : ytEmbed ? (
                      <iframe src={ytEmbed} className="w-full h-full" frameBorder="0" allowFullScreen></iframe>
                    ) : vimeoEmbed ? (
                      <iframe src={vimeoEmbed} className="w-full h-full" frameBorder="0" allowFullScreen></iframe>
                    ) : t.video_link?.includes('loom.com') ? (
                      <iframe src={t.video_link.replace('/share/', '/embed/')} className="w-full h-full" frameBorder="0" allowFullScreen></iframe>
                    ) : t.video_link ? (
                      <a href={t.video_link} target="_blank" rel="noreferrer" className="w-full h-full flex items-center justify-center text-white underline bg-slate-900">Watch Video</a>
                    ) : t.featured_image ? (
                      <img src={t.featured_image} alt="" className="w-full h-full object-cover" />
                    ) : null}
                  </div>
                )}
                
                <div className="p-6 md:p-8 flex flex-col flex-1">
                  {!hasLargeMedia && <Quote className="w-8 h-8 text-[#12ccf7] opacity-60 shrink-0 mb-4" />}
                  <p className="text-sm md:text-base text-black/80 leading-relaxed italic flex-1 mb-6">"{t.quote}"</p>
                  
                  <div className="flex items-center gap-3 pt-4 border-t border-black/5 mt-auto">
                    {t.author_headshot ? (
                      <img src={t.author_headshot} alt={t.author_name} className="w-10 h-10 rounded-full object-cover shrink-0" />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center shrink-0 text-sm font-bold text-black/30">
                        {t.author_name?.[0]}
                      </div>
                    )}
                    <div>
                      <p className="font-bold text-sm leading-none">{t.author_name}</p>
                      {(t.author_title || t.author_org) && (
                        <p className="text-xs text-black/40 mt-1">{[t.author_title, t.author_org].filter(Boolean).join(", ")}</p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
      <style>{`
        .scrollbar-hide::-webkit-scrollbar {
            display: none;
        }
        .scrollbar-hide {
            -ms-overflow-style: none;
            scrollbar-width: none;
        }
      `}</style>
    </section>
  );
}