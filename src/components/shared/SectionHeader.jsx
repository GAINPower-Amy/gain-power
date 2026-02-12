import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { ArrowRight } from "lucide-react";

export default function SectionHeader({ title, subtitle, linkPage, linkLabel }) {
  return (
    <div className="flex items-end justify-between mb-8">
      <div>
        <h2 className="text-2xl md:text-3xl font-bold tracking-tight">{title}</h2>
        {subtitle && <p className="text-sm text-black/50 mt-1">{subtitle}</p>}
      </div>
      {linkPage && (
        <Link
          to={createPageUrl(linkPage)}
          className="flex items-center gap-1.5 text-sm font-medium text-black/50 hover:text-black transition-colors shrink-0"
        >
          {linkLabel || "View All"}
          <ArrowRight className="w-4 h-4" />
        </Link>
      )}
    </div>
  );
}