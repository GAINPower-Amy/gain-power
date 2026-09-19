import React from "react";
import { Link } from "react-router-dom";
import { User, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function MemberProfileCard({ profile }) {
  if (!profile) return null;

  const slug = profile.slug || profile.id;
  const profileUrl = `/profile/${slug}`;

  return (
    <div className="border border-black/10 rounded-xl p-4 flex flex-col justify-between bg-white">
      <div className="flex items-start gap-3">
        {profile.headshot ? (
          <img src={profile.headshot} alt={profile.full_name} className="w-14 h-14 rounded-full object-cover shrink-0" />
        ) : (
          <div className="w-14 h-14 rounded-full bg-[#12ccf7]/10 flex items-center justify-center shrink-0">
            <User className="w-6 h-6 text-[#12ccf7]" />
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-bold truncate">{profile.full_name}</h4>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-[#12ccf7]/10 text-[#0d9bc4] px-2 py-0.5 rounded-full">Personal</span>
          </div>
          <p className="text-sm text-black/50 truncate">{profile.current_title || "Member"}</p>
          {profile.location && <p className="text-xs text-black/40 mt-0.5">{profile.location}</p>}
        </div>
      </div>
      <div className="mt-4 pt-3 border-t border-black/5 flex items-center justify-between">
        <Link to={profileUrl}>
          <Button size="sm" variant="outline" className="text-xs font-bold uppercase tracking-wider">
            View Page
          </Button>
        </Link>
        <Link to="/MemberProfileEdit">
          <Button size="sm" variant="ghost" className="text-xs font-bold uppercase tracking-wider text-[#144fd9]">
            Edit <ExternalLink className="w-3 h-3 ml-1" />
          </Button>
        </Link>
      </div>
    </div>
  );
}