import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";
import { ShieldCheck, Shield, Mail, Lock } from "lucide-react";

// Resolve a same-origin returnTo so each sign-in method lands the member back
// where they were heading (falls back to the home dashboard).
const rawReturn = new URLSearchParams(window.location.search).get("returnTo") || "/";
const returnTo = rawReturn.startsWith("/") && !rawReturn.startsWith("//") ? rawReturn : "/";

// Placeholder photo until the member-supplied real photo arrives.
const HERO_PHOTO = "https://media.base44.com/images/public/698df6f8e4033c78a98bc691/7fce87741_generated_45448805.jpg";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [providerLoading, setProviderLoading] = useState("");
  const [error, setError] = useState("");

  const handleEmailLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      // loginViaEmailPassword sets the token, then hard-redirects to the
      // post-login destination (the SDK resolves the returnTo query param).
      await base44.auth.loginViaEmailPassword(email, password);
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || "Could not sign in. Check your email and password.");
      setLoading(false);
    }
  };

  const handleProvider = (provider) => async () => {
    setError("");
    setProviderLoading(provider);
    try {
      await base44.auth.loginWithProvider(provider, returnTo);
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || `Could not start ${provider} sign-in.`);
      setProviderLoading("");
    }
  };

  return (
    <div className="gp-login min-h-screen bg-white text-black lg:flex">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        .gp-login { font-family: 'Poppins', 'Segoe UI', Helvetica, Arial, sans-serif; }
        @keyframes rise { from { opacity: 0; transform: translateY(40px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes fade { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes zoom { from { transform: scale(1); } to { transform: scale(1.12); } }
        .gp-login :is(button, input, a):focus-visible { outline: 3px solid #12ccf7; outline-offset: 3px; }
        .gp-login input:hover { border-color: #12ccf7; }
        .gp-login input:focus { border-color: #12ccf7; box-shadow: 0 0 0 3px rgba(18, 204, 247, 0.25); }
        @media (prefers-reduced-motion: reduce) { .gp-login * { animation: none !important; transition: none !important; } }
      `}</style>

      {/* Left panel — full-bleed photography + brand */}
      <aside className="relative bg-black overflow-hidden shrink-0 h-[36vh] min-h-[300px] lg:h-auto lg:min-h-screen lg:w-[55%]">
        <img
          src={HERO_PHOTO}
          alt="Pro-democracy rally"
          className="absolute inset-0 w-full h-full object-cover origin-[60%_40%] animate-[zoom_24s_ease-in-out_infinite_alternate]"
        />
        <div className="absolute inset-0 bg-[linear-gradient(160deg,rgba(0,0,0,0.88)_0%,rgba(0,20,28,0.55)_45%,rgba(18,204,247,0.45)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(0deg,rgba(0,0,0,0.85)_0%,rgba(0,0,0,0)_40%)]" />
        <div className="absolute left-0 top-0 bottom-0 w-[10px] bg-[#12ccf7] z-[2]" />
        <div className="relative z-[3] h-full flex flex-col justify-between p-8 lg:py-14 lg:px-16">
          <div className="flex items-center gap-3.5 text-white">
            <ShieldCheck className="w-10 h-10 text-[#12ccf7]" strokeWidth={2} />
            <span className="font-display uppercase leading-none tracking-[0.06em] text-[26px] lg:text-[34px]">
              GAIN <span className="text-[#12ccf7]">Power</span>
            </span>
          </div>
          <div className="max-w-[480px] border-l-[5px] border-[#bffa30] pl-6 animate-[fade_1s_ease-out_0.9s_both]">
            <p className="text-white text-lg font-semibold leading-[1.35] lg:text-[26px]">
              Approved members can log in to GAINPower.app.
            </p>
          </div>
        </div>
      </aside>

      {/* Right panel — auth column */}
      <main className="relative z-[4] flex-1 flex justify-center bg-white shadow-[-18px_0_40px_rgba(0,0,0,0.25)]">
        <div className="w-full max-w-[400px] px-6 py-16 lg:px-[52px] lg:pt-[200px] lg:pb-20">
          <div className="mb-[34px]">
            <ShieldCheck
              className="w-14 h-14 text-[#12ccf7] mb-[22px] animate-[rise_0.8s_cubic-bezier(0.2,0.8,0.2,1)_0.1s_both]"
              strokeWidth={2}
            />
            <h1 className="font-display font-normal uppercase text-black leading-none tracking-[0.01em] text-[clamp(56px,9.3vw,112px)] animate-[rise_0.9s_cubic-bezier(0.2,0.8,0.2,1)_0.25s_both]">
              Sign in
            </h1>
            <div className="w-16 h-[6px] bg-[#bffa30] mt-[22px] animate-[rise_0.9s_cubic-bezier(0.2,0.8,0.2,1)_0.55s_both]" />
          </div>

          {/* Primary: member single sign-on (GAIN ID) */}
          <button
            type="button"
            onClick={handleProvider("sso")}
            disabled={!!providerLoading || loading}
            className="w-full h-14 flex items-center justify-center gap-2.5 bg-[#12ccf7] text-black font-bold text-[15px] uppercase tracking-[0.04em] shadow-[6px_6px_0_#000] transition-[background,color,box-shadow,border-color] duration-[250ms] hover:bg-[#bffa30] active:shadow-[2px_2px_0_#000] disabled:opacity-50 disabled:pointer-events-none"
          >
            <Shield className="w-5 h-5" strokeWidth={2} />
            {providerLoading === "sso" ? "Redirecting…" : "Continue"}
          </button>

          <div className="flex items-center gap-3.5 my-7">
            <div className="h-px flex-1 bg-black/15" />
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-black/45">or</span>
            <div className="h-px flex-1 bg-black/15" />
          </div>

          {/* Email + password */}
          <form onSubmit={handleEmailLogin} className="flex flex-col gap-[18px]">
            <div>
              <label htmlFor="email" className="block text-[11px] font-bold uppercase tracking-[0.1em] text-black/65">
                Email
              </label>
              <div className="relative mt-[7px]">
                <Mail className="absolute left-[14px] top-1/2 -translate-y-1/2 w-[17px] h-[17px] text-black/35" strokeWidth={2} />
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full h-[50px] border-2 border-black bg-white pl-[42px] pr-3.5 text-[15px] placeholder:text-black/35 outline-none transition-[border-color,box-shadow] duration-200"
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="block text-[11px] font-bold uppercase tracking-[0.1em] text-black/65">
                  Password
                </label>
                <Link to="/forgot-password" className="text-xs font-semibold text-[#0a9cc0] hover:text-black hover:underline">
                  Forgot?
                </Link>
              </div>
              <div className="relative mt-[7px]">
                <Lock className="absolute left-[14px] top-1/2 -translate-y-1/2 w-[17px] h-[17px] text-black/35" strokeWidth={2} />
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full h-[50px] border-2 border-black bg-white pl-[42px] pr-3.5 text-[15px] placeholder:text-black/35 outline-none transition-[border-color,box-shadow] duration-200"
                />
              </div>
            </div>

            {error && (
              <p className="border-l-[5px] border-red-600 bg-red-50 px-4 py-2.5 text-sm font-semibold text-red-700">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading || !!providerLoading}
              className="w-full h-[54px] mt-[6px] flex items-center justify-center gap-2.5 bg-black text-white font-bold text-[15px] uppercase tracking-[0.04em] transition-[background,color,box-shadow,border-color] duration-[250ms] hover:bg-[#12ccf7] hover:text-black active:bg-[#bffa30] disabled:opacity-50 disabled:pointer-events-none"
            >
              {loading ? "Signing in…" : "Sign in with email"}
            </button>
          </form>

          <div className="flex items-center gap-3.5 my-7">
            <div className="h-px flex-1 bg-black/15" />
            <span className="text-xs font-semibold uppercase tracking-[0.12em] text-black/45">or</span>
            <div className="h-px flex-1 bg-black/15" />
          </div>

          {/* Google */}
          <button
            type="button"
            onClick={handleProvider("google")}
            disabled={!!providerLoading || loading}
            className="w-full h-[52px] flex items-center justify-center gap-2.5 bg-white text-black border-2 border-black font-bold text-[15px] uppercase tracking-[0.04em] transition-[background,color,box-shadow,border-color] duration-[250ms] hover:bg-[#bffa30] active:bg-[#12ccf7] disabled:opacity-50 disabled:pointer-events-none"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38z"/>
            </svg>
            {providerLoading === "google" ? "Redirecting…" : "Continue with Google"}
          </button>

          <p className="mt-[34px] text-sm text-black/60">
            Not a member yet?{" "}
            <Link
              to="/Apply"
              className="text-[#0a9cc0] font-bold no-underline border-b-[3px] border-[#bffa30] pb-[1px] transition-[background,color] duration-200 hover:bg-[#bffa30] hover:text-black"
            >
              Apply to join
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}