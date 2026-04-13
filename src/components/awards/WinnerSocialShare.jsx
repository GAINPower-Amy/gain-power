import React, { useState, useRef } from "react";
import html2canvas from "html2canvas";
import { Share2, Download, X, Twitter, Linkedin } from "lucide-react";
import { Button } from "@/components/ui/button";
import WinnerShareCard from "./WinnerShareCard";

export default function WinnerSocialShare({ winner }) {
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
    // Give the DOM time to render the off-screen card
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

  const handleDownload = () => {
    const a = document.createElement("a");
    a.href = imageUrl;
    a.download = `gain-award-${winner.nominee_name?.replace(/\s+/g, "-").toLowerCase()}.png`;
    a.click();
  };

  const shareText = `🏆 Congratulations to ${winner.nominee_name} — ${winner.placement === "winner" ? "winner" : winner.placement === "runner_up" ? "runner-up" : "honorable mention"} of the GAIN Power ${winner.category_name} award for ${winner.cycle_label}! #GAINPower #IDEAAwards`;
  const shareUrl = encodeURIComponent(window.location.origin + "/AwardWinners");
  const shareTextEncoded = encodeURIComponent(shareText);

  return (
    <>
      {/* Off-screen card for capture */}
      <div style={{ position: "fixed", pointerEvents: "none", zIndex: -1 }}>
        <WinnerShareCard winner={winner} cardRef={cardRef} />
      </div>

      {/* Share trigger button */}
      <button
        onClick={generateImage}
        className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider opacity-60 hover:opacity-100 transition-opacity mt-2"
      >
        <Share2 className="w-3 h-3" />
        Share
      </button>

      {/* Modal */}
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setOpen(false)}>
          <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full p-6 text-black" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-black text-sm uppercase tracking-wide">🏆 Share the Win</h3>
              <button onClick={() => setOpen(false)} className="p-1 hover:bg-black/5 rounded-full transition-colors">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Preview */}
            <div className="rounded-xl overflow-hidden border border-black/10 mb-5 bg-black/5 flex items-center justify-center" style={{ minHeight: 180 }}>
              {generating ? (
                <div className="text-center py-10">
                  <div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin mx-auto mb-2" />
                  <p className="text-xs text-black/40">Generating image...</p>
                </div>
              ) : imageUrl ? (
                <img src={imageUrl} alt="Award share card" className="w-full h-auto rounded-xl" />
              ) : null}
            </div>

            {/* Share buttons */}
            {!generating && imageUrl && (
              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  {/* Download */}
                  <button
                    onClick={handleDownload}
                    className="flex flex-col items-center gap-1.5 p-3 border border-black/10 rounded-xl hover:border-black/30 transition-colors text-center"
                  >
                    <Download className="w-5 h-5" />
                    <span className="text-[10px] font-bold uppercase">Download</span>
                  </button>

                  {/* X / Twitter */}
                  <a
                    href={`https://twitter.com/intent/tweet?text=${shareTextEncoded}&url=${shareUrl}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col items-center gap-1.5 p-3 border border-black/10 rounded-xl hover:border-black/30 transition-colors text-center"
                  >
                    <Twitter className="w-5 h-5" />
                    <span className="text-[10px] font-bold uppercase">X / Twitter</span>
                  </a>

                  {/* LinkedIn */}
                  <a
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}&summary=${shareTextEncoded}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex flex-col items-center gap-1.5 p-3 border border-black/10 rounded-xl hover:border-black/30 transition-colors text-center"
                  >
                    <Linkedin className="w-5 h-5" />
                    <span className="text-[10px] font-bold uppercase">LinkedIn</span>
                  </a>
                </div>

                {/* Copy text */}
                <div className="bg-black/3 rounded-xl p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-black/30 mb-1.5">Caption</p>
                  <p className="text-xs text-black/60 leading-relaxed">{shareText}</p>
                  <button
                    onClick={() => { navigator.clipboard.writeText(shareText); }}
                    className="mt-2 text-[10px] font-bold uppercase tracking-wider text-black/40 hover:text-black transition-colors"
                  >
                    Copy Caption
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