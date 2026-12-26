import React from "react";
import { cn } from "@/lib/utils";

/**
 * One consistent card for every profile section: a labelled region with a
 * single heading level, so screen-reader users can jump between sections and
 * the visual rhythm stays even. Presentation only — it renders whatever the
 * caller decides is populated.
 */
export default function ProfileSection({ id, title, icon: Icon, action, children, className }) {
  const headingId = `${id}-heading`;
  return (
    <section
      aria-labelledby={headingId}
      className={cn("bg-white rounded-2xl border border-slate-200 p-5 sm:p-6", className)}
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2
          id={headingId}
          className="flex items-center gap-2 text-base font-bold tracking-tight text-slate-900"
        >
          {Icon ? <Icon aria-hidden="true" className="h-4 w-4 shrink-0 text-[#144fd9]" /> : null}
          {title}
        </h2>
        {action}
      </div>
      {children}
    </section>
  );
}