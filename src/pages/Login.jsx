import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "react-router-dom";
import { ShieldCheck, Mail, Lock } from "lucide-react";

// Resolve a same-origin returnTo so each sign-in method lands the member back
// where they were heading (falls back to the home dashboard).
const rawReturn = new URLSearchParams(window.location.search).get("returnTo") || "/";
const returnTo = rawReturn.startsWith("/") && !rawReturn.startsWith("//") ? rawReturn : "/";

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
    <div className="min-h-screen flex items-center justify-center bg-white px-6 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-7">
          <ShieldCheck className="w-12 h-12 mx-auto mb-5 text-[#144fd9]" />
          <h1 className="text-3xl font-black tracking-tight text-black">Sign in</h1>
          <p className="text-black/60 mt-3">Approved members can log in to GAINPower.app.</p>
        </div>

        {/* Primary: member single sign-on (GAIN ID) */}
        <Button
          className="w-full h-12 font-bold bg-[#144fd9] text-white hover:bg-[#144fd9]/90"
          onClick={handleProvider("sso")}
          disabled={!!providerLoading || loading}
        >
          <ShieldCheck className="w-5 h-5 mr-2" />
          {providerLoading === "sso" ? "Redirecting…" : "Continue"}
        </Button>

        <div className="flex items-center gap-3 my-6">
          <div className="h-px flex-1 bg-black/10" />
          <span className="text-xs text-black/40 font-medium uppercase">or</span>
          <div className="h-px flex-1 bg-black/10" />
        </div>

        {/* Email + password */}
        <form onSubmit={handleEmailLogin} className="space-y-3">
          <div>
            <Label htmlFor="email" className="text-xs font-semibold text-black/60">Email</Label>
            <div className="relative mt-1">
              <Mail className="w-4 h-4 text-black/30 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="pl-9 h-11"
                required
              />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="text-xs font-semibold text-black/60">Password</Label>
              <Link to="/forgot-password" className="text-xs text-[#144fd9] hover:underline">Forgot?</Link>
            </div>
            <div className="relative mt-1">
              <Lock className="w-4 h-4 text-black/30 absolute left-3 top-1/2 -translate-y-1/2" />
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="pl-9 h-11"
                required
              />
            </div>
          </div>

          {error && <p className="text-sm text-red-600 bg-red-50 border border-red-100 rounded-lg px-3 py-2">{error}</p>}

          <Button type="submit" className="w-full h-11 font-bold bg-black text-white hover:bg-black/85" disabled={loading || !!providerLoading}>
            {loading ? "Signing in…" : "Sign in with email"}
          </Button>
        </form>

        <div className="flex items-center gap-3 my-6">
          <div className="h-px flex-1 bg-black/10" />
          <span className="text-xs text-black/40 font-medium uppercase">or</span>
          <div className="h-px flex-1 bg-black/10" />
        </div>

        {/* Google */}
        <Button
          variant="outline"
          className="w-full h-11 font-semibold bg-white text-black border-black/20 hover:bg-black/5"
          onClick={handleProvider("google")}
          disabled={!!providerLoading || loading}
        >
          <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" aria-hidden="true">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84C6.71 7.3 9.14 5.38 12 5.38z"/>
          </svg>
          {providerLoading === "google" ? "Redirecting…" : "Continue with Google"}
        </Button>

        <p className="text-center text-sm text-black/50 mt-8">
          Not a member yet? <Link to="/Apply" className="text-[#144fd9] font-semibold hover:underline">Apply to join</Link>
        </p>
      </div>
    </div>
  );
}