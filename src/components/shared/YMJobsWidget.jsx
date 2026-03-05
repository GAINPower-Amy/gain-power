import React from "react";
import { ExternalLink, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function YMJobsWidget() {
  return (
    <div className="mt-10 border border-black/10 rounded-2xl p-8 bg-black/[0.02] text-center">
      <div className="w-12 h-12 bg-black rounded-xl flex items-center justify-center mx-auto mb-4">
        <Briefcase className="w-6 h-6 text-white" />
      </div>
      <h3 className="text-lg font-bold mb-2">GAIN Career Center</h3>
      <p className="text-sm text-black/50 mb-6 max-w-md mx-auto">
        Browse hundreds of progressive job opportunities on the GAIN Career Center — powered by JobTarget.
      </p>
      <a href="https://careercenter.gainpower.org" target="_blank" rel="noopener noreferrer">
        <Button className="bg-black text-white hover:bg-black/80 rounded-full px-6 gap-2">
          <ExternalLink className="w-4 h-4" />
          Browse GAIN Career Center
        </Button>
      </a>
    </div>
  );
}