import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowRight, Heart, MessageCircle, BadgeCheck } from "lucide-react";

const POSTS = [
  {
    avatar: "O",
    avatarBg: "#7c3aed",
    name: "Organizer Memes",
    handle: "@OrganizerMemes",
    time: "Sep 1",
    content:
      "Anon: any advice for a 20 year old graduating in 2028 & applying for campaign jobs? I'm interning at a fundraising firm but scared to apply directly to campaigns when I graduate due to instability/$.",
    comments: 14,
    hearts: 59,
  },
  {
    avatar: "D",
    avatarBg: "#2563eb",
    name: "Daniel Deriso",
    handle: "@DanielDeriso",
    time: "18h",
    content:
      "Gain Power Jobs That Are Left jobs board. FO gigs for 2028 will pay pretty well and provide benefits. A great way to get your licks in and get experience that makes future jobs easier to find.",
    comments: 0,
    hearts: 12,
  },
];

export default function RootsCampEmbed() {
  return (
    <section
      className="relative overflow-hidden py-20 px-4"
      style={{
        background: "linear-gradient(135deg, #0d050d 0%, #240a1d 100%)",
      }}
    >
      {/* Ambient glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/3 left-1/4 w-80 h-80 rounded-full blur-[140px] bg-[#ff00d4]/10" />
        <div className="absolute bottom-0 right-1/4 w-72 h-72 rounded-full blur-[120px] bg-[#12ccf7]/10" />
      </div>

      <div className="relative max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        {/* Narrative — left */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
        >
          <div className="flex items-center gap-2 mb-5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#ff00d4]" />
            <span className="text-white text-[11px] font-black tracking-[0.25em] uppercase">
              Our Talent Crisis
            </span>
          </div>

          <h2 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-[1.05] mb-6">
            Our movement has a talent crisis — <span className="text-[#ff00d4]">all year long.</span>
          </h2>

          <p className="text-white/60 text-base md:text-lg leading-relaxed mb-8 max-w-xl">
            Campaigns hire in bursts, burn people out, and let them go. Organizations can't find
            staff when they need them. Talented operatives leave the movement because there's no
            stable path — no permanent home where their skills, experience, and networks compound
            year over year.
          </p>

          <div className="border-l-2 border-[#12ccf7] pl-5 mb-8">
            <p className="text-white/80 text-base md:text-lg leading-relaxed font-medium">
              Democracy depends on people — but those doing the work are recruited, trained, and
              supported through a fragmented system.
            </p>
          </div>

          <p className="text-white/70 text-base md:text-lg leading-relaxed mb-10 max-w-xl">
            GAIN Power connects that system — linking talent, organizations, training, standards,
            recognition, and community into one permanent infrastructure for the people who power
            democracy.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/waitlist"
              className="group inline-flex items-center gap-2 bg-[#bffa30] text-black px-6 py-3 rounded-full font-black uppercase tracking-wider text-xs hover:bg-[#bffa30]/90 transition-all hover:scale-105"
            >
              Join the waitlist
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              to="/rootscamp"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-white/5 border border-white/15 text-white/80 text-xs font-semibold hover:bg-white/10 hover:text-white transition-colors"
            >
              Explore RootsCamp →
            </Link>
          </div>
        </motion.div>

        {/* Social feed embed — right */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="bg-[#161616] rounded-2xl border border-white/10 shadow-2xl overflow-hidden"
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-[#ff00d4]" />
              <span className="text-white/90 text-sm font-bold">RootsCamp Feed</span>
            </div>
            <a
              href="https://rootscamp.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-white/40 text-xs font-semibold hover:text-white/70 transition-colors"
            >
              rootscamp.app ↗
            </a>
          </div>

          <div className="divide-y divide-white/5">
            {POSTS.map((post, i) => (
              <article key={i} className="px-5 py-4 hover:bg-white/[0.02] transition-colors">
                <div className="flex items-start gap-3">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm shrink-0"
                    style={{ backgroundColor: post.avatarBg }}
                  >
                    {post.avatar}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-white font-bold text-[15px]">{post.name}</span>
                      <BadgeCheck className="w-4 h-4 text-[#12ccf7]" fill="#12ccf7" />
                      <span className="text-white/40 text-sm font-medium">{post.handle}</span>
                      <span className="text-white/30 text-sm">· {post.time}</span>
                    </div>
                    <p className="text-white/85 text-[15px] leading-relaxed mt-1.5">
                      {post.content}
                    </p>
                    <div className="flex items-center gap-5 mt-3">
                      {post.comments > 0 && (
                        <span className="inline-flex items-center gap-1.5 text-white/40 text-xs font-medium">
                          <MessageCircle className="w-4 h-4" />
                          {post.comments}
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1.5 text-white/40 text-xs font-medium">
                        <Heart className="w-4 h-4" />
                        {post.hearts}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="px-5 py-3 border-t border-white/5 bg-black/40">
            <a
              href="https://rootscamp.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="block text-center text-white/50 text-xs font-semibold hover:text-white/80 transition-colors"
            >
              See more on RootsCamp →
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}