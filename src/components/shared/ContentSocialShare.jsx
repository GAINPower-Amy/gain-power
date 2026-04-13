import React, { useState, useRef } from "react";
import html2canvas from "html2canvas";
import { Share2, Download, X, Twitter, Linkedin, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import ContentShareCard from "./ContentShareCard";

export default function ContentSocialShare({ title, subtitle, image, badgeText, accentColor = "#144fd9", shareText, shareUrl, variant = "outline", size = "default", showText = true, className = "" }) {
  const [open, setOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);
  const [generating, setGenerating] = useState(false);
  const cardRef = useRef(null);

  const generateImage = async (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setGenerating(true);
    setOpen(true);
    await new Promise(r => setTimeout(r, 200));
    const canvas = await html2canvas(cardRef.current, {
      scale: 1,
      useCORS: true,
      backgroundColor: "#0a0a0a",
      width: 1200,
      height: 627,
    });
    setImageUrl(canvas.toDataURL("image/png"));
    setGenerating(false);
  };

  const handleDownload = (e) => {
    e.stopPropagation();
    const a = document.createElement("a");
    a.href = imageUrl;
    a.download = `share-${title?.replace(/\s+/g, "-").toLowerCase()}.png`;
    a.click();
  };

  const textToShare = shareText || title;
  const urlToShare = shareUrl || window.location.href;
  const shareTextEncoded = encodeURIComponent(textToShare);
  const urlEncoded = encodeURIComponent(urlToShare);

  return (
    <>
      <div style={{ position: "fixed", pointerEvents: "none", zIndex: -1 }}>
        <ContentShareCard title={title} subtitle={subtitle} image={image} badgeText={badgeText} accentColor={accentColor} cardRef={cardRef} />
      </div>

      <Button
        type="button"
        variant={variant}
        size={size}
        onClick={generateImage}
        className={`gap-2 ${className}`}
      >
        <Share2 className="w-4 h-4" /> {showText && <span className="hidden sm:inline">Share</span>}
      </Button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={(e) => { e.stopPropagation(); e.preventDefault(); setOpen(false); }}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 text-black cursor-default" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-black text-sm uppercase tracking-wide">🔗 Share to Social</h3>
              <button onClick={() => setOpen(false)} className="p-1 hover:bg-black/5 rounded-full transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-xl overflow-hidden border border-black/10 mb-5 bg-black/5 flex items-center justify-center" style={{ minHeight: 180 }}>
              {generating ? (
                <div className="text-center py-10">
                  <div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin mx-auto mb-2" />
                  <p className="text-xs text-black/40">Generating image...</p>
                </div>
              ) : imageUrl ? (
                <img src={imageUrl} alt="Share card" className="w-full h-auto rounded-xl shadow-sm" />
              ) : null}
            </div>

            {!generating && imageUrl && (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={handleDownload}
                    className="flex flex-col items-center gap-1.5 p-3 border border-black/10 rounded-xl hover:border-black/30 transition-colors text-center text-black"
                  >
                    <Download className="w-5 h-5" />
                    <span className="text-[10px] font-bold uppercase">Download</span>
                  </button>

                  <a
                    href={`https://twitter.com/intent/tweet?text=${shareTextEncoded}&url=${urlEncoded}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col items-center gap-1.5 p-3 border border-black/10 rounded-xl hover:border-black/30 transition-colors text-center text-black"
                  >
                    <Twitter className="w-5 h-5" />
                    <span className="text-[10px] font-bold uppercase">X / Twitter</span>
                  </a>

                  <a
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${urlEncoded}&summary=${shareTextEncoded}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col items-center gap-1.5 p-3 border border-black/10 rounded-xl hover:border-black/30 transition-colors text-center text-black"
                  >
                    <Linkedin className="w-5 h-5" />
                    <span className="text-[10px] font-bold uppercase">LinkedIn</span>
                  </a>
                </div>

                <div className="bg-black/5 rounded-xl p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-black/40 mb-1.5">Caption</p>
                  <p className="text-xs text-black/80 leading-relaxed">{textToShare}</p>
                  <button
                    onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(textToShare + " " + urlToShare); }}
                    className="mt-2 flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-[#144fd9] hover:text-[#144fd9]/80 transition-colors"
                  >
                    <Copy className="w-3 h-3" /> Copy Caption & Link
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}