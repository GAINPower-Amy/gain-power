import React from "react";

// One booth format: a colored top bar, a tag, the format name, and what it is.
export default function FairFormatCard({ title, tag, body, color }) {
  return (
    <article className="flex flex-col border-2 border-black rounded-2xl overflow-hidden bg-white shadow-[4px_4px_0_#000]">
      <div className="h-2" style={{ backgroundColor: color }} aria-hidden="true" />
      <div className="p-5 flex flex-col gap-2 flex-1">
        <span className="self-start text-[10px] font-black uppercase tracking-[0.15em] px-2 py-1 rounded-full bg-black/5 text-black/60">
          {tag}
        </span>
        <h3 className="font-display uppercase text-xl leading-none mt-1">{title}</h3>
        <p className="text-sm text-black/60 leading-relaxed">{body}</p>
      </div>
    </article>
  );
}