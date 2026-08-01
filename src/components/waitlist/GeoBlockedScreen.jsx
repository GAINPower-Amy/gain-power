import React from "react";
import { Globe } from "lucide-react";

export default function GeoBlockedScreen({ countryCode }) {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="max-w-md text-center">
        <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-6">
          <Globe className="w-8 h-8 text-white/40" />
        </div>
        <h1 className="text-3xl font-black text-white mb-4">Not available in your region</h1>
        <p className="text-white/50 text-sm leading-relaxed">
          GAIN Power is currently only available to users in the United States.
          {countryCode && <> We detected your location as {countryCode}.</>}
        </p>
        <p className="text-white/30 text-xs mt-6">
          If you believe this is an error, please reach out to the GAIN Power team.
        </p>
      </div>
    </div>
  );
}