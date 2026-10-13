import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import PageMeta from '@/components/shared/PageMeta';

const HERO_VIDEO = "https://media.base44.com/videos/public/698df6f8e4033c78a98bc691/6a6b13fcd_NoKingsBostonclip.mov";

const CHAPTERS = [
  {
    type: 'photo',
    image: 'https://images.unsplash.com/photo-1531973576160-7125cd663d86?q=80&w=2940&auto=format&fit=crop',
    eyebrow: 'Why we exist',
    title: 'Democracy is not a spectator sport.',
    body: "It's built by people who show up — organizers, strategists, communicators, and volunteers who refuse to sit this out."
  },
  {
    type: 'gradient',
    eyebrow: 'The work',
    title: 'Every door knocked. Every call dialed. Every vote counted.',
    body: 'Behind every win, there are people. Thousands of them. Working late, giving their all, believing that tomorrow can be better than today.'
  },
  {
    type: 'photo',
    image: 'https://images.unsplash.com/photo-1529390079861-591de354faf5?q=80&w=2940&auto=format&fit=crop',
    eyebrow: 'The problem',
    title: 'But the people who power this movement are scattered.',
    body: 'Across orgs. Across campaigns. Across siloed Slack channels and forgotten Google Docs. Reinventing wheels. Burning out. Starting over.'
  },
  {
    type: 'gradient',
    eyebrow: 'The idea',
    title: 'We believed there had to be a better way.',
    body: "So we built one. A home base for everyone who defends democracy — where talent, training, and opportunity meet in one place."
  },
  {
    type: 'photo',
    image: 'https://images.unsplash.com/photo-1540317580384-e5d43616b9aa?q=80&w=2940&auto=format&fit=crop',
    eyebrow: 'The network',
    title: 'GAIN Power is where we find each other.',
    body: 'Jobs. Mentorship. Training. Connections. The people, organizations, and opportunities that move our movement forward — all in one network.'
  },
  {
    type: 'gradient',
    eyebrow: 'The promise',
    title: 'When we organize together, we mobilize together.',
    body: 'And when we mobilize together — we win together.'
  }
];

const ACCENTS = ['#12ccf7', '#bffa30', '#eb00b0', '#144fd9', '#48f1d0', '#ffaffc'];

function Chapter({ chapter, index }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], ['0%', '25%']);
  const isPhoto = chapter.type === 'photo';
  const accent = ACCENTS[index % ACCENTS.length];

  return (
    <section ref={ref} className="relative min-h-screen flex items-center overflow-hidden">
      {isPhoto ? (
        <motion.div style={{ y }} className="absolute inset-0 scale-110">
          <img src={chapter.image} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/70" />
        </motion.div>
      ) : (
        <div
          className="absolute inset-0"
          style={{
            background: `radial-gradient(circle at 30% 40%, ${accent}22, transparent 60%), radial-gradient(circle at 70% 60%, ${accent}11, transparent 50%), #000`
          }}
        />
      )}
      <div className="relative max-w-4xl mx-auto px-6 py-32 text-center">
        <motion.span
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6 }}
          className="inline-block text-xs font-bold tracking-[0.3em] uppercase mb-6"
          style={{ color: accent }}
        >
          {chapter.eyebrow}
        </motion.span>
        <motion.h2
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.8, delay: 0.1 }}
          className="text-4xl md:text-6xl lg:text-7xl font-black uppercase tracking-tight leading-[0.95] text-white"
        >
          {chapter.title}
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="text-lg md:text-xl text-white/70 mt-8 max-w-2xl mx-auto leading-relaxed"
        >
          {chapter.body}
        </motion.p>
      </div>
    </section>
  );
}

export default function OurStory() {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '40%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 1.1]);

  return (
    <div className="bg-black text-white">
      <PageMeta
        title="Our Story | GAIN Power"
        description="Why GAIN Power exists — the story behind the movement to defend democracy."
      />

      {/* HERO */}
      <section ref={heroRef} className="relative h-screen flex items-center justify-center overflow-hidden">
        <motion.div style={{ y: heroY, scale: heroScale }} className="absolute inset-0">
          <video
            src={HERO_VIDEO}
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/40" />
        </motion.div>
        <motion.div style={{ opacity: heroOpacity }} className="relative text-center px-4 max-w-4xl">
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 mb-8 text-[10px] font-bold tracking-[0.3em] uppercase text-[#12ccf7]"
          >
            <Sparkles className="w-3 h-3" /> Our Story
          </motion.span>
          <motion.h1
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="text-5xl md:text-7xl lg:text-8xl font-black uppercase tracking-tight leading-[0.9]"
          >
            We power the <span className="text-[#12ccf7]">people</span> who power democracy.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.7 }}
            className="text-white/60 text-lg md:text-xl mt-8 max-w-xl mx-auto"
          >
            Scroll to learn why we exist.
          </motion.p>
        </motion.div>
      </section>

      {/* CHAPTERS */}
      {CHAPTERS.map((chapter, i) => (
        <Chapter key={i} chapter={chapter} index={i} />
      ))}

      {/* CLOSING CTA */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-[#12ccf7] via-[#144fd9] to-[#eb00b0] opacity-20" />
        <div className="absolute inset-0 bg-black/40" />
        <div className="relative text-center px-4 max-w-3xl">
          <motion.h2
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.8 }}
            className="text-4xl md:text-6xl font-black uppercase tracking-tight leading-[0.95]"
          >
            This is our movement.<br />You belong in it.
          </motion.h2>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mt-12 flex flex-wrap gap-4 justify-center"
          >
            <Link
              to="/Apply"
              className="bg-[#12ccf7] text-black px-8 py-4 rounded-full font-bold uppercase tracking-wider text-sm hover:bg-[#12ccf7]/90 transition-colors flex items-center gap-2"
            >
              Join the Network <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/"
              className="bg-white/10 text-white border border-white/20 px-8 py-4 rounded-full font-bold uppercase tracking-wider text-sm hover:bg-white/20 transition-colors"
            >
              Back to Home
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}