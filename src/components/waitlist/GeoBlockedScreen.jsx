import React, { useState } from "react";
import { Globe, KeyRound } from "lucide-react";

export default function GeoBlockedScreen({ countryCode, onBypass }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const handleBypass = (e) => {
    e.preventDefault();
    const trimmed = code.trim();
    if (!trimmed) {
      setError("Enter your access code to continue.");
      return;
    }
    // Store locally so the waitlist geo gate lets this visitor through;
    // the signup backend validates the code against issued AccessCodes on submit.
    localStorage.setItem("gainpower_bypass_code", trimmed.toUpperCase());
    onBypass?.();
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="max-w-md text-center">
        <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-6">
          <Globe className="w-8 h-8 text-white/40" />
        </div>
        <h1 className="text-3xl font-black text-white mb-4">Not available in your region</h1>
        <p className="text-white/50 text-sm leading-relaxed">
          GAIN Power is currently available in the United States{countryCode && <> (we detected {countryCode})</>}.
        </p>
        <p className="text-white/40 text-xs mt-4 mb-8">
          If you have a private access code, enter it below to continue.
        </p>
        <form onSubmit={handleBypass} className="flex flex-col gap-3 max-w-xs mx-auto">
          <div className="relative">
            <KeyRound className="w-4 h-4 text-white/30 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={code}
              onChange={(e) => { setCode(e.target.value); setError(""); }}
              placeholder="Access code"
              className="w-full pl-9 pr-3 py-2.5 rounded-full bg-white/5 border border-white/15 text-white text-sm placeholder:text-white/30 focus:outline-none focus:border-[#bffa30]"
            />
          </div>
          {error && <p className="text-red-400 text-xs">{error}</p>}
          <button
            type="submit"
            className="px-6 py-2.5 rounded-full bg-[#bffa30] text-black font-bold text-sm hover:bg-[#bffa30]/90 transition-colors"
          >
            Continue
          </button>
        </form>
      </div>
    </div>
  );
}