import React from "react";

// Shared heading block for the career fairs program page: small eyebrow,
// Anton headline, optional intro, then the section content.
export default function FairSection({ eyebrow, title, intro, children, className = "" }) {
  return (
    <section className={`max-w-6xl mx-auto px-4 sm:px-6 py-12 ${className}`}>
      <p className="text-[10px] font-black uppercase tracking-[0.3em] text-[#144fd9]">{eyebrow}</p>
      <h2 className="font-display uppercase text-3xl sm:text-4xl leading-none mt-2">{title}</h2>
      {intro && <p className="text-black/60 max-w-3xl mt-3 leading-relaxed">{intro}</p>}
      <div className="mt-7">{children}</div>
    </section>
  );
}