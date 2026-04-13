import React from "react";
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

export default function TestimonialsTab({ testimonials }) {
  if (testimonials.length === 0) {
    return (
      <div className="text-center py-12 text-black/30">
        <Quote className="w-10 h-10 mx-auto mb-3 opacity-30" />
        <p className="font-semibold">No testimonials yet</p>
      </div>
    );
  }

  return (
    <div className="grid md:grid-cols-2 gap-6">
      {testimonials.map((t) => {
        const ytEmbed = getYouTubeEmbedUrl(t.video_link);
        const vimeoEmbed = getVimeoEmbedUrl(t.video_link);
        const hasVideo = t.video_file_url || ytEmbed || vimeoEmbed || t.video_link;

        return (
        <div key={t.id} className="border border-black/8 rounded-2xl p-6 bg-white flex flex-col gap-4">
          <Quote className="w-8 h-8 text-[#12ccf7] opacity-60 shrink-0" />
          
          {hasVideo && (
            <div className="rounded-xl overflow-hidden bg-black aspect-video flex-shrink-0">
              {t.video_file_url ? (
                <video src={t.video_file_url} controls className="w-full h-full object-cover" />
              ) : ytEmbed ? (
                <iframe src={ytEmbed} className="w-full h-full" frameBorder="0" allowFullScreen></iframe>
              ) : vimeoEmbed ? (
                <iframe src={vimeoEmbed} className="w-full h-full" frameBorder="0" allowFullScreen></iframe>
              ) : t.video_link?.includes('loom.com') ? (
                <iframe src={t.video_link.replace('/share/', '/embed/')} className="w-full h-full" frameBorder="0" allowFullScreen></iframe>
              ) : (
                <a href={t.video_link} target="_blank" rel="noreferrer" className="w-full h-full flex items-center justify-center text-white underline">Watch Video</a>
              )}
            </div>
          )}
          
          {t.quote && <p className="text-sm text-black/80 leading-relaxed italic flex-1">"{t.quote}"</p>}
          <div className="flex items-center gap-3 pt-2 border-t border-black/5">
            {t.author_headshot ? (
              <img src={t.author_headshot} alt={t.author_name} className="w-10 h-10 rounded-full object-cover shrink-0" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-black/10 flex items-center justify-center shrink-0 text-sm font-bold text-black/30">
                {t.author_name?.[0]}
              </div>
            )}
            <div>
              <p className="font-bold text-sm">{t.author_name}</p>
              {(t.author_title || t.author_org) && (
                <p className="text-xs text-black/40">{[t.author_title, t.author_org].filter(Boolean).join(", ")}</p>
              )}
            </div>
          </div>
        </div>
      )})}
    </div>
  );
}