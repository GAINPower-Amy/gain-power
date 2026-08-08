import React, { useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Mail, Lock, Loader2, Sparkles, Users, Zap, ShieldCheck } from "lucide-react";
import GoogleIcon from "@/components/GoogleIcon";

const LOGO_ICON_BLACK = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/71164d9b0_BlackSquarebackgroundFisticonforbase55.png";
const LOGO_WIDE_WHITE = "https://qtrypzzcjebvfcihiynt.supabase.co/storage/v1/object/public/base44-prod/public/698df6f8e4033c78a98bc691/c0540f4fb_WhiteOfficial2023GAINPowerLogowide2500x500px.png";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await base44.auth.loginViaEmailPassword(email, password);
      window.location.href = "/";
    } catch (err) {
      setError(err.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  const handleGAINID = () => {
    base44.auth.loginWithProvider("sso", "/");
  };

  const handleGoogle = () => {
    base44.auth.loginWithProvider("google", "/");
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white">
      {/* Full-bleed branded hero */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 overflow-hidden bg-slate-950">
        {/* Screened-back photo background */}
        <img
          src="https://media.base44.com/images/public/698df6f8e4033c78a98bc691/d58dbd3f0_Bluechuckamyjasminereynapowerfulidea.png"
          alt=""
          className="absolute inset-0 w-full h-full object-cover"
        />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <img src={LOGO_ICON_BLACK} alt="GAIN Power" className="w-11 h-11 rounded-xl object-cover ring-2 ring-white/20" />
          <img src={LOGO_WIDE_WHITE} alt="GAIN Power" className="h-7 w-auto" />
        </div>

        {/* Hero copy */}
        <div className="relative z-10 max-w-md">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 mb-6">
            <Sparkles className="w-3.5 h-3.5 text-[#bffa30]" />
            <span className="text-xs font-semibold text-white/90 uppercase tracking-wider">Pro-Democracy Network</span>
          </div>
          <h1 className="text-4xl xl:text-5xl font-black text-white leading-[1.1] tracking-tight">
            Build power.<br />
            <span className="bg-gradient-to-r from-[#12ccf7] to-[#bffa30] bg-clip-text text-transparent">Together.</span>
          </h1>
          <p className="text-white/70 text-lg mt-5 leading-relaxed">
            Build Community, Protect and Promote Democracy
          </p>

          {/* Feature bullets */}
          <div className="mt-10 space-y-4">
            {[
              { icon: Users, color: "#12ccf7", text: "Connect with 10,000+ pro-democracy professionals" },
              { icon: Zap, color: "#bffa30", text: "Find jobs, marketing, and networking opportunities" },
              { icon: Sparkles, color: "#eb00b0", text: "Access professional training, events, and resources" },
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center shrink-0 border border-white/10">
                  <f.icon className="w-4 h-4" style={{ color: f.color }} />
                </div>
                <p className="text-sm text-white/80 font-medium">{f.text}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-10 flex items-center justify-between text-xs text-white/40">
          <span>© 2026 GAINPower</span>
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#bffa30] animate-pulse" />
            Building progressive power
          </span>
        </div>
      </div>

      {/* Form side */}
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16">
        {/* Mobile logo */}
        <div className="lg:hidden flex items-center justify-center gap-2 mb-10">
          <img src={LOGO_ICON_BLACK} alt="GAIN Power" className="w-10 h-10 rounded-lg object-cover" />
          <img src={LOGO_WIDE_WHITE} alt="GAIN Power" className="h-6 w-auto" style={{ filter: "brightness(0)" }} />
        </div>

        <div className="w-full max-w-sm mx-auto">
          <div className="mb-8">
            <h2 className="text-3xl font-black tracking-tight text-black">Welcome back</h2>
            <p className="text-black/50 mt-2">Log in to your account</p>
          </div>

          <Button
            className="w-full h-12 text-sm font-bold mb-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-white"
            onClick={handleGAINID}
          >
            <ShieldCheck className="w-5 h-5 mr-2 text-[#bffa30]" />
            Continue with GAIN ID
          </Button>

          <Button
            variant="outline"
            className="w-full h-12 text-sm font-medium mb-5 border-black/15 hover:bg-black/5"
            onClick={handleGoogle}
          >
            <GoogleIcon className="w-5 h-5 mr-2" />
            Continue with Google
          </Button>

          <div className="relative mb-5">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-black/10" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-white px-3 text-black/40 font-medium">or</span>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-[#eb00b0]/10 text-[#eb00b0] text-sm font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-sm font-semibold text-black">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/40" aria-hidden="true" />
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  autoFocus
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 h-12 border-black/15 focus:border-[#144fd9] focus:ring-[#144fd9]/20"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-sm font-semibold text-black">Password</Label>
                <Link to="/forgot-password" className="text-xs text-[#144fd9] font-medium hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/40" aria-hidden="true" />
                <Input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 h-12 border-black/15 focus:border-[#144fd9] focus:ring-[#144fd9]/20"
                  required
                />
              </div>
            </div>
            <Button
              type="submit"
              className="w-full h-12 font-bold text-sm rounded-xl bg-gradient-to-r from-[#144fd9] to-[#12ccf7] hover:from-[#144fd9]/90 hover:to-[#12ccf7]/90 text-white shadow-lg shadow-[#144fd9]/20"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Logging in...
                </>
              ) : (
                "Log in"
              )}
            </Button>
          </form>

          <p className="text-center text-sm text-black/50 mt-8">
            Don't have an account?{" "}
            <Link to="/register" className="text-[#144fd9] font-semibold hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}