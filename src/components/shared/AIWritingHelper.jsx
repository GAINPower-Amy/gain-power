import React, { useState } from "react";
import { Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { base44 } from "@/api/base44Client";
import { toast } from "sonner";

export default function AIWritingHelper({ label, context = {}, onInsert, promptHint }) {
  const [open, setOpen] = useState(false);
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");

  const handleGenerate = async () => {
    setLoading(true);
    setResult("");
    const contextStr = Object.entries(context)
      .filter(([, v]) => v)
      .map(([k, v]) => `${k}: ${v}`)
      .join("\n");

    const prompt = `You are a professional copywriter helping political/democracy organizations and professionals create compelling profiles for a networking platform called GAIN Power.

Write a ${label} for the following:
${contextStr}
${notes ? `\nAdditional notes from the user: ${notes}` : ""}
${promptHint ? `\nGuidance: ${promptHint}` : ""}

Requirements:
- Be authentic, professional, and compelling
- Use first person if it's a personal bio, third person if it's an org description
- Keep it concise and impactful
- Highlight impact and values
- Do NOT use generic filler phrases like "passionate about" or "dedicated to"
- Output only the final text, no preamble or explanation`;

    const aiRes = await base44.functions.invoke("generateCopy", { label, context, notes, promptHint });
    const text = aiRes?.data?.text;
    setResult(text);
    setLoading(false);
  };

  const handleInsert = () => {
    onInsert(result);
    setOpen(false);
    setNotes("");
    setResult("");
    toast.success("Text inserted!");
  };

  return (
    <div className="relative">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => setOpen(!open)}
        className="h-7 px-2 text-xs text-[#144fd9] hover:bg-[#144fd9]/5 gap-1"
      >
        <Sparkles className="w-3 h-3" />
        Write with AI
      </Button>

      {open && (
        <div className="absolute right-0 top-8 z-50 w-80 bg-white border border-black/10 rounded-2xl shadow-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#144fd9]" />
              <span className="text-sm font-semibold">AI Writing Assistant</span>
            </div>
            <button onClick={() => setOpen(false)} className="text-black/30 hover:text-black">
              <X className="w-4 h-4" />
            </button>
          </div>

          <p className="text-xs text-black/50 mb-3">
            Generating: <span className="font-medium text-black/70">{label}</span>
          </p>

          <Textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Any extra details you'd like included? (optional)"
            rows={2}
            className="text-xs rounded-lg mb-3 resize-none"
          />

          {result && (
            <div className="bg-black/[0.03] rounded-xl p-3 text-xs text-black/70 leading-relaxed mb-3 max-h-36 overflow-y-auto whitespace-pre-wrap">
              {result}
            </div>
          )}

          <div className="flex gap-2">
            <Button
              type="button"
              size="sm"
              onClick={handleGenerate}
              disabled={loading}
              className="bg-[#144fd9] text-white hover:bg-[#144fd9]/90 rounded-full text-xs flex-1"
            >
              {loading ? (
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Generating...
                </span>
              ) : result ? "Regenerate" : "Generate"}
            </Button>
            {result && (
              <Button
                type="button"
                size="sm"
                onClick={handleInsert}
                variant="outline"
                className="rounded-full text-xs"
              >
                Insert
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}