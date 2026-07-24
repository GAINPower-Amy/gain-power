import React from "react";
import { motion } from "framer-motion";
import { Quote } from "lucide-react";

const TESTIMONIALS = [
  { quote: "I've spent years bouncing between five different tools to find jobs, vendors, and community. GAIN Power puts it all in one place — finally.", name: "Jamie Chen", role: "Campaign Manager", initials: "JC", color: "#bffa30" },
  { quote: "As a vendor, the directory alone is worth it. But the community? That's where the real value is. I've already made three connections that turned into contracts.", name: "Marcus Johnson", role: "Digital Strategist", initials: "MJ", color: "#12ccf7" },
  { quote: "The waitlist was worth it. Getting early access let me build my network before the rush. If you're on the fence — get on the list now.", name: "Sarah Patel", role: "Organizing Director", initials: "SP", color: "#eb00b0" },
];

export default function WaitlistSocialProof() {
  return (
    <section className="bg-slate-950 py-24 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        {/* Stats banner */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mb-20">
          {[
            { value: "1,200+", label: "On the waitlist" },
            { value: "300+", label: "Organizations" },
            { value: "50+", label: "Job openings ready" },
            { value: "40+", label: "States represented" },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center"
            >
              <p className="text-3xl sm:text-4xl font-black text-white">{stat.value}</p>
              <p className="text-white/30 text-xs uppercase tracking-wider mt-1">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Testimonials */}
        <div className="text-center mb-12">
          <p className="text-[10px] font-black tracking-[0.3em] text-[#bffa30] mb-3">EARLY VOICES</p>
          <h2 className="text-3xl sm:text-4xl font-black text-white">What early members are saying</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-white/[0.03] border border-white/10 rounded-2xl p-6"
            >
              <Quote className="w-6 h-6 text-white/10 mb-4" />
              <p className="text-white/70 text-sm leading-relaxed mb-6">"{t.quote}"</p>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-black" style={{ backgroundColor: t.color }}>
                  {t.initials}
                </div>
                <div>
                  <p className="text-white text-sm font-semibold">{t.name}</p>
                  <p className="text-white/40 text-xs">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}