import React from "react";
import { Award, Calendar, ArrowRight } from "lucide-react";
import PageMeta from "../components/shared/PageMeta";
import { Button } from "@/components/ui/button";

export default function ProgramIdea() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
      <PageMeta title="Powerful IDEA Awards" description="Recognizing innovation, diversity, equity, and achievement in the progressive political technology and campaign space." />
      <div className="border border-[#eb00b0]/20 rounded-2xl p-8 md:p-12 mb-8 bg-gradient-to-br from-[#eb00b0]/10 via-[#48f1d0]/10 to-transparent shadow-sm">
        <div className="w-16 h-16 rounded-2xl bg-[#48f1d0]/20 flex items-center justify-center mb-6">
          <Award className="w-8 h-8 text-[#eb00b0]" />
        </div>
        <h1 className="text-3xl md:text-4xl font-black tracking-tight mt-4 text-[#eb00b0]">Powerful IDEA Awards</h1>
        <p className="text-black/70 mt-3 max-w-2xl leading-relaxed text-lg">
          Recognizing innovation, diversity, equity, and achievement in the progressive political technology and campaign space. 
          The IDEA Awards celebrate the organizations and individuals who are transforming how we campaign and advocate.
        </p>
        <div className="flex items-center gap-4 mt-8">
          <Button className="bg-[#eb00b0] text-white hover:bg-[#eb00b0]/90 rounded-full px-8 py-6 text-base font-bold shadow-lg shadow-[#eb00b0]/20">
            Nominate <ArrowRight className="w-5 h-5 ml-2" />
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