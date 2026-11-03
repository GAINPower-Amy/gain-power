import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { X, ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

// Once-per-session dismissal so the takeover never nags a visitor.
const SEEN_KEY = "tt_register_takeover_seen";
// Sign-up runs on the platform host; the returnTo sends people back to the
// Campaign Professionals microsite once they finish.
const MICROSITE_URL = "https://campaignprofessionals.org";
const REGISTER_URL = "https://gainpower.org/register?returnTo=" + encodeURIComponent(MICROSITE_URL);

// Full-screen invitation to create a GAIN Power account, shown to signed-out
// visitors on the Campaign Professionals microsite after a short pause.
export default function RegisterTakeover() {
  const { isAuthenticated, isLoadingAuth } = useAuth();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (isLoadingAuth || isAuthenticated) return;
    if (sessionStorage.getItem(SEEN_KEY)) return;
    const timer = setTimeout(() => setOpen(true), 5000);
    return () => clearTimeout(timer);
  }, [isAuthenticated, isLoadingAuth]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === "Escape") dismiss(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  const dismiss = () => {
    sessionStorage.setItem(SEEN_KEY, "1");
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div className="tt-takeover" role="dialog" aria-modal="true" aria-labelledby="tt-takeover-title">
      <div className="tt-takeover-card">
        <button type="button" className="tt-takeover-close" onClick={dismiss} aria-label="Close">
          <X size={20} />
        </button>
        <p className="tt-eyebrow">Free to join</p>
        <h2 id="tt-takeover-title">Register and join GAIN Power</h2>
        <p>Create your free account to connect with the people, jobs, programs, and training that keep campaign talent in democracy work.</p>
        <div className="tt-takeover-actions">
          <a className="tt-button" href={REGISTER_URL}>Create my account<ArrowRight size={16} /></a>
          <Link className="tt-button tt-button-secondary" to="/login">I already have an account</Link>
        </div>
        <button type="button" className="tt-takeover-skip" onClick={dismiss}>
          No thanks, keep browsing
        </button>
      </div>
    </div>
  );
}