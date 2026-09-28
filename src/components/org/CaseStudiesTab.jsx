import React from "react";
import { BookOpen, FileImage, Video, FileAudio, FileText, ExternalLink } from "lucide-react";
import { safeUrl } from "@/lib/safeUrl";

export default function CaseStudiesTab({ caseStudies }) {
  if (caseStudies.length === 0) {
    return (
      <div className="text-center py-12 text-black/30">
        <BookOpen className="w-10 h-10 mx-auto mb-3 opacity-30" />
        <p className="font-semibold">No portfolio items yet</p>
      </div>
    );
  }

  const getMediaIcon = (type) => {
    switch (type) {
      case "video": return Video;
      case "audio": return FileAudio;
      case "pdf": return FileText;
      default: return FileImage;
    }
  };

  return (
    <div className="space-y-8">
      {caseStudies.map((cs) => (
        <div key={cs.id} className="border border-black/8 rounded-2xl overflow-hidden">
          {cs.featured_image && (
            <img src={cs.featured_image} alt={cs.title} className="w-full h-48 object-cover" />
          )}
          <div className="p-6 md:p-8">
            <div className="flex items-start justify-between gap-4 flex-wrap mb-4">
              <div>
                <h3 className="font-bold text-lg">{cs.title}</h3>
                {cs.client_name && (
                  <p className="text-sm text-black/40 mt-0.5">Client: {cs.client_name}</p>
                )}
              </div>
              {cs.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {cs.tags.map((t) => (
                    <span key={t} className="text-[10px] bg-black/5 px-2.5 py-1 rounded-full font-medium">{t}</span>
                  ))}
                </div>
              )}
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {cs.challenge && (
                <div className="bg-red-50/50 rounded-xl p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-red-600 mb-2">Challenge</p>
                  <p className="text-sm text-black/70 leading-relaxed">{cs.challenge}</p>
                </div>
              )}
              {cs.solution && (
                <div className="bg-[#12ccf7]/5 rounded-xl p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#0a8fb0] mb-2">Solution</p>
                  <p className="text-sm text-black/70 leading-relaxed">{cs.solution}</p>
                </div>
              )}
              {cs.result && (
                <div className="bg-green-50/50 rounded-xl p-4">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-green-700 mb-2">Result</p>
                  <p className="text-sm text-black/70 leading-relaxed">{cs.result}</p>
                </div>
              )}
            </div>

            {cs.media_files?.length > 0 && (
              <div className="mt-6 pt-6 border-t border-black/5">
                <p className="text-xs font-semibold text-black/50 uppercase tracking-wide mb-3">Portfolio Media</p>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {cs.media_files.map((media, idx) => {
                    const Icon = getMediaIcon(media.type);
                    
                    if (media.type === "image") {
                      return (
                        <a key={idx} href={safeUrl(media.url) || "#"} target="_blank" rel="noopener noreferrer" className="group relative aspect-video rounded-lg overflow-hidden border border-black/10 hover:border-black/30 transition-all">
                          <img src={safeUrl(media.url) || ""} alt={media.caption || "Portfolio image"} className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                          {media.caption && (
                            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                              <p className="text-[10px] text-white font-medium">{media.caption}</p>
                            </div>
                          )}
                        </a>
                      );
                    }
                    
                    if (media.type === "video") {
                      return (
                        <div key={idx} className="aspect-video rounded-lg overflow-hidden border border-black/10">
                          <video src={media.url} controls className="w-full h-full object-cover" />
                          {media.caption && <p className="text-xs text-black/50 mt-1.5">{media.caption}</p>}
                        </div>
                      );
                    }
                    
                    if (media.type === "audio") {
                      return (
                        <div key={idx} className="border border-black/10 rounded-lg p-4 flex flex-col justify-center">
                          <FileAudio className="w-8 h-8 text-black/20 mb-2" />
                          <audio src={media.url} controls className="w-full" />
                          {media.caption && <p className="text-xs text-black/50 mt-2">{media.caption}</p>}
                        </div>
                      );
                    }
                    
                    if (media.type === "pdf") {
                      return (
                        <a key={idx} href={media.url} target="_blank" rel="noopener noreferrer" className="border border-black/10 rounded-lg p-4 hover:bg-black/5 transition-colors flex flex-col items-center justify-center text-center group">
                          <FileText className="w-8 h-8 text-black/20 mb-2 group-hover:text-black/40 transition-colors" />
                          <p className="text-xs font-medium text-black/60 mb-1">{media.caption || "View PDF"}</p>
                          <ExternalLink className="w-3 h-3 text-black/30" />
                        </a>
                      );
                    }
                    
                    return null;
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}