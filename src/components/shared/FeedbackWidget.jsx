import React, { useState, useEffect, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { MessageSquarePlus, X, Send, Star, ChevronRight, ThumbsUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

const STEPS = ["rate", "liked", "improve", "done"];

export default function FeedbackWidget() {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const [prompted, setPrompted] = useState(false);
  const [user, setUser] = useState(null);
  const [rating, setRating] = useState(0);
  const [liked, setLiked] = useState("");
  const [improve, setImprove] = useState("");
  const [saving, setSaving] = useState(false);
  const promptTimer = useRef(null);

  useEffect(() => {
    // Check if already submitted this session
    if (sessionStorage.getItem("gain_feedback_done")) return;

    base44.auth.isAuthenticated().then((auth) => {
      if (!auth) return;
      base44.auth.me().then((me) => {
        setUser(me);
        // Show prompt after 90 seconds on site
        promptTimer.current = setTimeout(() => setPrompted(true), 90000);
      });
    });

    return () => clearTimeout(promptTimer.current);
  }, []);

  const handleDismissPrompt = () => {
    setPrompted(false);
    setDismissed(true);
    sessionStorage.setItem("gain_feedback_done", "1");
  };

  const handleOpen = () => {
    setOpen(true);
    setPrompted(false);
    setStep(0);
  };

  const handleSubmit = async () => {
    setSaving(true);
    await base44.entities.SiteFeedback.create({
      user_email: user?.email || "anonymous",
      user_name: user?.full_name || "",
      overall_rating: rating,
      liked,
      improve,
      source: "widget",
    });
    setSaving(false);
    setStep(3); // done
    sessionStorage.setItem("gain_feedback_done", "1");
  };

  if (dismissed && !open) return null;

  return (
    <>
      {/* Passive prompt bubble */}
      {prompted && !open && (
        <div className="fixed bottom-24 right-6 z-50 max-w-xs animate-in slide-in-from-bottom-4 fade-in duration-300">
          <div className="bg-white border border-black/10 rounded-2xl shadow-xl p-4 relative">
            <button
              onClick={handleDismissPrompt}
              className="absolute top-2 right-2 p-1 hover:bg-black/5 rounded-full"
            >
              <X className="w-3.5 h-3.5 text-black/30" />
            </button>
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-[#bffa30] flex items-center justify-center shrink-0">
                <MessageSquarePlus className="w-4 h-4 text-black" />
              </div>
              <div>
                <p className="text-sm font-semibold">How's GAIN Power working for you?</p>
                <p className="text-xs text-black/50 mt-0.5">Takes 30 seconds. Your feedback shapes what we build.</p>
                <button
                  onClick={handleOpen}
                  className="mt-2 text-xs font-semibold text-[#144fd9] hover:underline flex items-center gap-1"
                >
                  Share feedback <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FAB button */}
      {!prompted && (
        <button
          onClick={handleOpen}
          className="fixed bottom-6 right-6 z-50 w-12 h-12 bg-[#bffa30] hover:bg-[#bffa30]/80 rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110 active:scale-95"
          title="Share feedback"
        >
          <MessageSquarePlus className="w-5 h-5 text-black" />
        </button>
      )}

      {/* Feedback panel */}
      {open && (
        <div className="fixed bottom-6 right-6 z-50 w-80 bg-white rounded-2xl shadow-2xl border border-black/10 overflow-hidden animate-in slide-in-from-bottom-4 fade-in duration-200">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-black text-white">
            <div className="flex items-center gap-2">
              <MessageSquarePlus className="w-4 h-4 text-[#bffa30]" />
              <span className="text-sm font-semibold">Quick Feedback</span>
            </div>
            <button onClick={() => setOpen(false)} className="p-1 hover:bg-white/10 rounded-full">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4">
            {step === 0 && (
              <div>
                <p className="text-sm font-semibold mb-1">How would you rate GAIN Power?</p>
                <p className="text-xs text-black/40 mb-4">Overall experience so far</p>
                <div className="flex gap-2 justify-center mb-4">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button
                      key={n}
                      onClick={() => setRating(n)}
                      className="transition-transform hover:scale-110"
                    >
                      <Star className={`w-8 h-8 ${n <= rating ? "fill-[#bffa30] text-[#bffa30]" : "text-black/15"}`} />
                    </button>
                  ))}
                </div>
                <Button
                  onClick={() => setStep(1)}
                  disabled={!rating}
                  className="w-full bg-black text-white hover:bg-black/80 rounded-full mb-3"
                >
                  Next <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
                
                <div className="mt-4 pt-4 border-t border-black/10 text-center">
                  <p className="text-xs font-semibold mb-2">Want to chat with us?</p>
                  <a href="https://join.slack.com/t/gainpower/shared_invite/zt-396iuhl3q-~UDj~tlXvA37duUm~0lZFQ" target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" className="w-full rounded-full border-[#144fd9] text-[#144fd9] hover:bg-[#144fd9]/10 text-xs h-8">
                      Join our Community Slack
                    </Button>
                  </a>
                </div>
              </div>
            )}

            {step === 1 && (
              <div>
                <p className="text-sm font-semibold mb-1">What do you like most?</p>
                <p className="text-xs text-black/40 mb-3">What's been most useful or valuable?</p>
                <Textarea
                  value={liked}
                  onChange={(e) => setLiked(e.target.value)}
                  placeholder="e.g. The directory, finding jobs, connecting with people..."
                  rows={3}
                  className="rounded-xl text-sm mb-3"
                />
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setStep(0)} className="rounded-full flex-1">Back</Button>
                  <Button onClick={() => setStep(2)} className="rounded-full flex-1 bg-black text-white hover:bg-black/80">
                    Next <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <p className="text-sm font-semibold mb-1">What would you add or change?</p>
                <p className="text-xs text-black/40 mb-3">Features, improvements, anything!</p>
                <Textarea
                  value={improve}
                  onChange={(e) => setImprove(e.target.value)}
                  placeholder="e.g. Better search filters, mobile app, more events..."
                  rows={3}
                  className="rounded-xl text-sm mb-3"
                />
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setStep(1)} className="rounded-full flex-1">Back</Button>
                  <Button
                    onClick={handleSubmit}
                    disabled={saving}
                    className="rounded-full flex-1 bg-[#144fd9] text-white hover:bg-[#144fd9]/90"
                  >
                    <Send className="w-3.5 h-3.5 mr-1.5" /> {saving ? "Saving..." : "Submit"}
                  </Button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="text-center py-4">
                <div className="w-12 h-12 bg-[#bffa30] rounded-full flex items-center justify-center mx-auto mb-3">
                  <ThumbsUp className="w-6 h-6 text-black" />
                </div>
                <p className="font-semibold text-sm">Thank you!</p>
                <p className="text-xs text-black/50 mt-1 leading-relaxed">Your feedback goes directly to the GAIN team and helps shape what we build next.</p>
                <Button onClick={() => setOpen(false)} variant="outline" className="mt-4 rounded-full w-full">
                  Close
                </Button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}