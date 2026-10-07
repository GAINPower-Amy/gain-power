import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { BadgeCheck, FileText, ClipboardList, ArrowRight } from "lucide-react";

export default function StandardRFP() {
  return (
    <div className="min-h-screen bg-[#f7f7f4]">
      <section className="bg-black text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wider mb-6">
            <BadgeCheck className="w-4 h-4" /> GAIN Standards
          </div>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tight leading-none max-w-3xl">
            Standard RFPs.
          </h1>
          <p className="mt-6 max-w-3xl text-lg text-white/70 leading-relaxed">
            GAIN Standard RFPs start from a shared scope, question set, and scoring rubric that
            organizations can adjust for their own posting. Because every standard shares one common
            set of questions, a vendor's standing answers carry across them, so you're never starting
            from scratch.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="grid md:grid-cols-3 gap-5">
          <div className="bg-white rounded-3xl border-2 border-black p-7 sm:p-8 shadow-[5px_5px_0_#000]">
            <FileText className="w-7 h-7 text-[#12ccf7] mb-4" />
            <h3 className="font-black text-lg">Browse open RFPs</h3>
            <p className="text-black/60 text-sm mt-2">See every solicitation posted from a GAIN standard, with its published rubric and deadline.</p>
            <Link to="/standard-solicitations" className="mt-5 inline-flex items-center gap-2 font-bold text-sm">
              View open RFPs <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="bg-white rounded-3xl border-2 border-black p-7 sm:p-8 shadow-[5px_5px_0_#000]">
            <ClipboardList className="w-7 h-7 text-[#144fd9] mb-4" />
            <h3 className="font-black text-lg">Keep your answers current</h3>
            <p className="text-black/60 text-sm mt-2">Maintain one standing answer library. Your answers pre-fill on every standard RFP you respond to.</p>
            <Link to="/VendorAnswers" className="mt-5 inline-flex items-center gap-2 font-bold text-sm">
              Manage answers <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="bg-white rounded-3xl border-2 border-black p-7 sm:p-8 shadow-[5px_5px_0_#000]">
            <BadgeCheck className="w-7 h-7 text-[#eb00b0] mb-4" />
            <h3 className="font-black text-lg">Post a standard RFP</h3>
            <p className="text-black/60 text-sm mt-2">Start a solicitation from a GAIN standard and tailor its scope, questions, and rubric to your project.</p>
            <Link to="/RFPCreate" className="mt-5 inline-flex items-center gap-2 font-bold text-sm">
              Post an RFP <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        <div className="mt-8 rounded-3xl bg-[#bffa30] border-2 border-black p-7 sm:p-8">
          <h2 className="text-2xl font-black tracking-tight">New to standard RFPs?</h2>
          <p className="mt-3 max-w-3xl text-black/70 leading-relaxed">
            A standard keeps comparison fair: the same questions, the same scoring criteria, the same
            expectations. Organizations adopt a standard, adjust the scope to their project, and invite
            vendors to respond. Vendors answer once and reuse those answers everywhere the standard appears.
          </p>
        </div>
      </section>
    </div>
  );
}