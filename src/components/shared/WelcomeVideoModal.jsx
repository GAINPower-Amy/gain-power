import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight } from 'lucide-react';
import { base44 } from '@/api/base44Client';

const STORAGE_KEY = 'gainpower_welcome_video_seen';

export default function WelcomeVideoModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Only show on the home page to first-time, unauthenticated visitors.
    // Logged-in members land on "/" as their dashboard — never interrupt them
    // with the welcome intro.
    if (window.location.pathname !== '/') return;
    if (localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY)) return;
    let cancelled = false;
    let t;
    base44.auth.isAuthenticated().then(authed => {
      if (cancelled || authed) return;
      t = setTimeout(() => setOpen(true), 1500);
    });
    return () => { cancelled = true; if (t) clearTimeout(t); };
  }, []);

  const close = () => {
    localStorage.setItem(STORAGE_KEY, 'true');
    sessionStorage.setItem(STORAGE_KEY, 'true');
    setOpen(false);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={close}
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 20 }}
            transition={{ type: 'spring', damping: 26, stiffness: 280 }}
            className="relative w-full max-w-3xl bg-black rounded-2xl overflow-hidden border border-white/10 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={close}
              aria-label="Close welcome video"
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full bg-black/70 text-white flex items-center justify-center hover:bg-black/90 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="px-6 sm:px-10 pt-10 pb-8 text-center">
              <h2 className="text-white text-2xl font-black uppercase tracking-tight">
                Welcome to GAIN Power
              </h2>
              <p className="text-white/60 text-sm mt-2 max-w-md mx-auto">
                The leadership network for the people who defend democracy. Organize. Mobilize. Win.
              </p>
              <div className="flex flex-wrap gap-3 justify-center mt-6">
                <Link
                  to="/our-story"
                  onClick={close}
                  className="bg-[#12ccf7] text-black px-6 py-3 rounded-full font-bold uppercase tracking-wider text-sm hover:bg-[#12ccf7]/90 flex items-center gap-2 transition-colors"
                >
                  Our Story <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  onClick={close}
                  className="bg-white/10 text-white border border-white/20 px-6 py-3 rounded-full font-bold uppercase tracking-wider text-sm hover:bg-white/20 transition-colors"
                >
                  Explore
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}