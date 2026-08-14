import React from "react";
import { motion } from "framer-motion";
import { MapPin, Briefcase, Star, Building2, Heart, MessageCircle } from "lucide-react";

function BrowserFrame({ children, label }) {
  return (
    <div className="rounded-xl overflow-hidden border border-white/10 bg-white/[0.02] shadow-2xl">
      <div className="flex items-center gap-2 px-4 py-2.5 bg-white/[0.04] border-b border-white/5">
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-white/15" />
          <div className="w-2.5 h-2.5 rounded-full bg-white/15" />
          <div className="w-2.5 h-2.5 rounded-full bg-white/15" />
        </div>
        <div className="flex-1 text-center">
          <span className="text-[10px] text-white/30 font-mono">{label}</span>
        </div>
      </div>
      {children}
    </div>
  );
}

export default function WaitlistPreview() {
  return (
    <section className="bg-gradient-to-b from-black to-slate-950 py-24 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <p className="text-[10px] font-black tracking-[0.3em] text-[#12ccf7] mb-3">SEE WHAT'S INSIDE</p>
          <h2 className="text-3xl sm:text-4xl font-black text-white">A platform built for the work.</h2>
        </div>

        <div className="space-y-12">
          {/* Job Board Mockup */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <BrowserFrame label="gainpower.org / jobs">
              <div className="p-5 space-y-3 bg-slate-950">
                {[
                  { org: "Senate Campaign", logo: "#12ccf7", title: "Digital Director", loc: "Remote", salary: "$85k–$110k", type: "Full-Time" },
                  { org: "Voting Rights Org", logo: "#12ccf7", title: "Field Organizer", loc: "Atlanta, GA", salary: "$48k–$55k", type: "Full-Time" },
                  { org: "State Party", logo: "#eb00b0", title: "Data & Analytics Lead", loc: "Phoenix, AZ", salary: "$70k–$90k", type: "Contract" },
                ].map((job, i) => (
                  <div key={i} className="flex items-center gap-4 p-3 rounded-lg bg-white/[0.03] border border-white/5">
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0" style={{ backgroundColor: `${job.logo}20` }}>
                      <Briefcase className="w-4 h-4" style={{ color: job.logo }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-white text-sm font-semibold">{job.title}</p>
                      <p className="text-white/40 text-xs">{job.org}</p>
                    </div>
                    <div className="hidden sm:flex items-center gap-3 text-xs text-white/40">
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.loc}</span>
                      <span>{job.salary}</span>
                      <span className="px-2 py-0.5 rounded-full bg-white/5">{job.type}</span>
                    </div>
                  </div>
                ))}
              </div>
            </BrowserFrame>
          </motion.div>

          {/* Directory Mockup */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <BrowserFrame label="gainpower.org / directory">
              <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-950">
                {[
                  { name: "Blue Wave Strategies", type: "Political Consulting", rating: "4.9", verified: true },
                  { name: "Grassroots Data Co.", type: "Data & Analytics", rating: "4.8", verified: true },
                ].map((org, i) => (
                  <div key={i} className="p-4 rounded-xl bg-white/[0.03] border border-white/5">
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#12ccf7]/20 to-[#12ccf7]/20 flex items-center justify-center shrink-0">
                        <Building2 className="w-4 h-4 text-white/60" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="text-white text-sm font-semibold">{org.name}</p>
                          {org.verified && <span className="text-[#12ccf7] text-[10px]">✓</span>}
                        </div>
                        <p className="text-white/40 text-xs">{org.type}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex">{[...Array(5)].map((_, s) => <Star key={s} className="w-3 h-3 text-[#12ccf7]" fill="currentColor" />)}</div>
                      <span className="text-white/40 text-xs">{org.rating}</span>
                    </div>
                  </div>
                ))}
              </div>
            </BrowserFrame>
          </motion.div>

          {/* Community Feed Mockup */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
          >
            <BrowserFrame label="gainpower.org / community">
              <div className="p-5 bg-slate-950">
                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#eb00b0] to-[#12ccf7]" />
                    <div>
                      <p className="text-white text-sm font-semibold">Maria Rodriguez <span className="text-white/30 font-normal">· 2h</span></p>
                      <p className="text-white/40 text-xs">Field Director · Texas Democratic Party</p>
                    </div>
                  </div>
                  <p className="text-white/70 text-sm leading-relaxed mb-4">
                    Just wrapped a 40-county voter registration drive. The data tools on this platform saved us 20+ hours a week. If you're organizing in the Southwest, let's connect. 🤝
                  </p>
                  <div className="flex items-center gap-5 text-white/30 text-xs">
                    <span className="flex items-center gap-1.5"><Heart className="w-3.5 h-3.5" /> 47</span>
                    <span className="flex items-center gap-1.5"><MessageCircle className="w-3.5 h-3.5" /> 12</span>
                  </div>
                </div>
              </div>
            </BrowserFrame>
          </motion.div>
        </div>
      </div>
    </section>
  );
}