import React from "react";
import { motion } from "framer-motion";
import { Briefcase, Users, Building2, MessageCircle, GraduationCap, Newspaper, ArrowRight } from "lucide-react";

const FEATURES = [
  { icon: Briefcase, color: "#12ccf7", title: "Find Jobs", desc: "Progressive jobs from campaigns, nonprofits, PACs, and party committees — filtered by values alignment." },
  { icon: Building2, color: "#12ccf7", title: "Organizational Directories", desc: "Browse directories of campaigns, nonprofits, PACs, party committees, and consultants — all in one place." },
  { icon: Users, color: "#eb00b0", title: "Consultant Marketplace", desc: "Hire vetted vendors and service providers across every discipline — with real reviews." },
  { icon: MessageCircle, color: "#48f1d0", title: "Build Community", desc: "Connect with peers, mentors, and collaborators. Direct messaging, groups, and events." },
  { icon: GraduationCap, color: "#144fd9", title: "Learn & Grow", desc: "Trainings, certifications, thought leadership, and masterclasses from movement leaders." },
  { icon: Newspaper, color: "#ffaffc", title: "Stay Informed", desc: "Curated newsletters, daily briefs, and the stories that matter to the progressive ecosystem." },
];

export default function WaitlistFeatures() {
  return (
    <section className="bg-black py-24 px-4 sm:px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-[10px] font-black tracking-[0.3em] text-[#12ccf7] mb-3">WHAT'S INSIDE</p>
          <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">Everything the movement needs.<br /><span className="text-white/40">One platform.</span></h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="group bg-white/[0.03] border border-white/10 rounded-2xl p-6 hover:bg-white/[0.06] hover:border-white/20 transition-all"
            >
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-4" style={{ backgroundColor: `${f.color}15` }}>
                <f.icon className="w-5 h-5" style={{ color: f.color }} />
              </div>
              <h3 className="text-white font-bold text-lg mb-2">{f.title}</h3>
              <p className="text-white/40 text-sm leading-relaxed">{f.desc}</p>
            </motion.div>
          ))}
        </div>

        <div className="mt-16 text-center">
          <div className="inline-flex items-center gap-2 text-white/30 text-sm">
            <span>And much more — AI career agents, salary benchmarking, procurement tools, awards, and an ecosystem map</span>
            <ArrowRight className="w-4 h-4 text-[#12ccf7]" />
          </div>
        </div>
      </div>
    </section>
  );
}