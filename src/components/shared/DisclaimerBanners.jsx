import React from "react";

export default function DisclaimerBanners() {
  return (
    <div className="disclaimer-banners">
      <a
        href="https://careercenter.gainpower.org/"
        target="_blank"
        rel="noopener noreferrer"
        className="block w-full bg-[#12ccf7] text-black text-center px-4 py-2 text-xs font-semibold tracking-wide hover:bg-[#12ccf7]/90 transition-colors"
      >
        We're building something new here. In the meantime, our{" "}
        <span className="underline font-bold">Career Center is live and fully functioning</span> →
      </a>
    </div>
  );
}