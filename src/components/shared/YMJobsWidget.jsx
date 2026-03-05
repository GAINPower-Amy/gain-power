import React from "react";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function YMJobsWidget() {
  return (
    <div className="mt-10 border-t border-black/10 pt-8">
      <div className="mb-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/30 mb-1">GAIN Career Center</p>
        <p className="text-sm text-black/50">Browse all opportunities on the GAIN Career Center powered by JobTarget.</p>
      </div>
      <iframe
        src="https://careercenter.gainpower.org"
        style={{ width: "100%", height: "700px", border: "none", borderRadius: "12px" }}
        title="GAIN Career Center"
        allow="same-origin"
      />
      <div className="mt-3 text-center">
        <a href="https://careercenter.gainpower.org" target="_blank" rel="noopener noreferrer">
          <Button variant="outline" className="rounded-full border-black/10 gap-2">
            <ExternalLink className="w-4 h-4" />
            Open Full Career Center
          </Button>
        </a>
      </div>
    </div>
  );
}