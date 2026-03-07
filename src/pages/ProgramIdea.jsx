import React from "react";
import { Award, Calendar, ArrowRight } from "lucide-react";
import PageMeta from "../components/shared/PageMeta";
import { Button } from "@/components/ui/button";

export default function ProgramIdea() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <PageMeta title="Powerful IDEA Awards" description="Recognizing innovation, diversity, equity, and achievement in the progressive political technology and campaign space." />
      <div className="border border-black/8 rounded-2xl p-8 md:p-12 mb-8 bg-gradient-to-br from-[#bffa30]/5 to-transparent">
        <Award className="w-12 h-12 text-[#bffa30]" />
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight mt-4">Powerful IDEA Awards</h1>
        <p className="text-black/50 mt-3 max-w-2xl leading-relaxed">
          Recognizing innovation, diversity, equity, and achievement in the progressive political technology and campaign space. 
          The IDEA Awards celebrate the organizations and individuals who are transforming how we campaign and advocate.
        </p>
        <div className="flex items-center gap-4 mt-6">
          <Button className="bg-black text-white hover:bg-black/80 rounded-full px-6">
            Nominate <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
          <span className="text-sm text-black/40 flex items-center gap-1">
            <Calendar className="w-4 h-4" /> Nominations open annually
          </span>
        </div>
      </div>
      <div className="prose prose-sm max-w-none text-black/60">
        <h2>About the Awards</h2>
        <p>The Powerful IDEA Awards honor outstanding contributions to the Democratic and progressive ecosystem. Categories include Innovation in Technology, Diversity & Inclusion, Equity in Access, and Achievement in Impact.</p>
        <h2>Past Winners</h2>
        <p>Past winners and nominees will be showcased here. Check back for updates.</p>
      </div>
    </div>
  );
}