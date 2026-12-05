import React from "react";
import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import OrgLogo from "@/components/shared/OrgLogo";

// Compact organization card used across the Democracy Directory landing page.
export default function DirectoryOrgCard({ org }) {
  return (
    <Link
      to={`/org/${org.slug || org.id}`}
      className="group block p-5 bg-white border border-black/10 rounded-2xl hover:border-black hover:shadow-md transition-all"
    >
      <div className="flex items-start gap-3 mb-3">
        <OrgLogo
          org={org}
          className="w-12 h-12 rounded-xl overflow-hidden shrink-0 flex items-center justify-center"
          initialClassName="text-base font-black text-black/40 uppercase"
        />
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
          <span className="px-2 py-0.5 bg-[#22b370]/10 text-[#22b370] rounded-full font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />Verified
          </span>
        )}
      </div>
    </Link>
  );
}