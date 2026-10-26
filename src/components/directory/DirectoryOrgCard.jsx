import React from "react";
import { Link } from "react-router-dom";
import { Building2, CheckCircle2 } from "lucide-react";

// Compact organization card used across the Democracy Directory landing page.
export default function DirectoryOrgCard({ org }) {
  return (
    <Link
      to={`/org/${org.slug || org.id}`}
      className="group block p-5 bg-white border border-black/10 rounded-2xl hover:border-black hover:shadow-md transition-all"
    >
      <div className="flex items-start gap-3 mb-3">
        {org.logo ? (
          <img src={org.logo} alt="" className="w-12 h-12 rounded-xl object-contain" />
        ) : (
          <div className="w-12 h-12 rounded-xl bg-black/5 flex items-center justify-center shrink-0">
            <Building2 className="w-6 h-6 text-black" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <h3 className="font-bold text-sm text-black line-clamp-1">{org.org_name}</h3>
          {org.tagline && <p className="text-xs text-black/50 line-clamp-2 mt-0.5">{org.tagline}</p>}
        </div>
      </div>
      <div className="flex flex-wrap gap-2 text-xs text-black/50">
        {org.primary_location && (
          <span className="px-2 py-0.5 bg-black/5 rounded-full">{org.primary_location}</span>
        )}
        {org.is_verified && (
          <span className="px-2 py-0.5 bg-[#00bf63]/10 text-[#00bf63] rounded-full font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />Verified
          </span>
        )}
      </div>
    </Link>
  );
}