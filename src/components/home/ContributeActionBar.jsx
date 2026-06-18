import React from "react";
import { Link } from "react-router-dom";
import { MessageSquarePlus, Upload, Award } from "lucide-react";

export default function ContributeActionBar() {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 -mt-6 mb-4 relative z-10">
      <div className="bg-white rounded-2xl border-2 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] p-5 sm:p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-2 h-2 rounded-full bg-[#eb00b0] animate-pulse" />
          <h2 className="text-sm font-black uppercase tracking-widest text-black/50">Contribute to our Democracy Professionals Community</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Link
            to="/ActivityFeed"
            className="flex items-center gap-3 p-4 rounded-xl bg-[#12ccf7]/10 border border-[#12ccf7]/20 hover:bg-[#12ccf7]/20 hover:border-[#12ccf7]/40 transition-all group"
          >
            <div className="w-10 h-10 rounded-lg bg-[#12ccf7] flex items-center justify-center shrink-0">
              <MessageSquarePlus className="w-5 h-5 text-black" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-black group-hover:text-black/80">Share an Update</h3>
              <p className="text-[11px] text-black/40 leading-tight mt-0.5">Post a win, ask a question, start a discussion</p>
            </div>
          </Link>
          <Link
            to="/SubmitDigitalResource"
            className="flex items-center gap-3 p-4 rounded-xl bg-[#bffa30]/10 border border-[#bffa30]/20 hover:bg-[#bffa30]/20 hover:border-[#bffa30]/40 transition-all group"
          >
            <div className="w-10 h-10 rounded-lg bg-[#bffa30] flex items-center justify-center shrink-0">
              <Upload className="w-5 h-5 text-black" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-black group-hover:text-black/80">Submit a Resource</h3>
              <p className="text-[11px] text-black/40 leading-tight mt-0.5">Share a tool, template, or guide with the community</p>
            </div>
          </Link>
          <Link
            to="/AwardNominate"
            className="flex items-center gap-3 p-4 rounded-xl bg-[#eb00b0]/10 border border-[#eb00b0]/20 hover:bg-[#eb00b0]/20 hover:border-[#eb00b0]/40 transition-all group"
          >
            <div className="w-10 h-10 rounded-lg bg-[#eb00b0] flex items-center justify-center shrink-0">
              <Award className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-black group-hover:text-black/80">Nominate a Peer</h3>
              <p className="text-[11px] text-black/40 leading-tight mt-0.5">Recognize someone doing great work in the movement</p>
            </div>
          </Link>
        </div>
      </div>
    </section>
  );
}