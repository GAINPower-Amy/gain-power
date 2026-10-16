import React from "react";
import { Link } from "react-router-dom";

export default function DisclaimerBanners() {
  return (
    <div className="disclaimer-banners">
      <a
        href="https://careercenter.gainpower.org/"
        target="_blank"
        rel="noopener noreferrer"
        className="block w-full bg-[#12ccf7] text-black text-center px-4 py-2 text-xs font-semibold tracking-wide hover:bg-[#12ccf7]/90 transition-colors"
      >
        🛠️ We're building something new here. In the meantime, our{" "}
        <span className="underline font-bold">Career Center is live and fully functioning</span> →
      </a>
      <div className="bg-yellow-400 text-black px-4 py-2 text-center text-xs font-semibold tracking-wide">
        ⚠️ Beta site: GAINPower.app is testing a new site and contains bugs and test data. Some posts are synthetic and should not be treated as real.
        <Link to="/SubmitFeedback" className="ml-2 underline hover:text-black/70">Report a bug or share feedback →</Link>
      </div>
    </div>
  );
}