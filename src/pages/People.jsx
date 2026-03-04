import React, { useState, useEffect, useMemo } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "../utils";
import { Search, MapPin, UserPlus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function People() {
  const [user, setUser] = useState(null);
  const [myProfile, setMyProfile] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    (async () => {
      const auth = await base44.auth.isAuthenticated();
      if (!auth) return base44.auth.redirectToLogin();
      const me = await base44.auth.me();
      setUser(me);
      const mp = await base44.entities.MemberProfile.filter({ user_email: me.email, status: "approved" });
      setMyProfile(mp[0] || null);
    })();
  }, []);

  const { data: members = [], isLoading } = useQuery({
    queryKey: ["approved-members"],
    queryFn: () => base44.entities.MemberProfile.filter({ status: "approved" }, "-created_date", 200),
    enabled: !!user,
  });

  const filtered = useMemo(() => {
    if (!search.trim()) return members;
    const q = search.toLowerCase();
    return members.filter((m) =>
      m.full_name?.toLowerCase().includes(q) ||
      m.current_title?.toLowerCase().includes(q) ||
      m.current_employer?.toLowerCase().includes(q) ||
      m.location?.toLowerCase().includes(q) ||
      m.skills?.some((s) => s.toLowerCase().includes(q))
    );
  }, [members, search]);

  // Gate unapproved members
  if (user && myProfile === undefined) {
    return <div className="flex items-center justify-center min-h-[50vh]"><div className="w-6 h-6 border-2 border-black/20 border-t-black rounded-full animate-spin" /></div>;
  }

  if (user && !myProfile) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <h2 className="text-xl font-bold mb-2">Members Only</h2>
        <p className="text-black/50 mb-6">You need an approved member profile to browse the community directory.</p>
        <Link to={createPageUrl("MemberProfileEdit")}>
          <Button className="bg-black text-white rounded-full">Create Your Profile</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
      <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">People</h1>
          <p className="text-black/50 text-sm mt-1">{members.length} approved members in the community</p>
        </div>
        <Link to={createPageUrl("MemberProfileEdit")}>
          <Button variant="outline" size="sm" className="rounded-full">Edit My Profile</Button>
        </Link>
      </div>

      <div className="relative mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, title, skills, or location..."
          className="pl-11 rounded-full bg-black/[0.02] border-black/10 focus:border-black/30"
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="border border-black/8 rounded-xl p-5 animate-pulse">
              <div className="flex gap-3"><div className="w-12 h-12 rounded-full bg-black/5" /><div className="flex-1 space-y-2"><div className="h-4 bg-black/5 rounded w-2/3" /><div className="h-3 bg-black/5 rounded w-1/2" /></div></div>
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-black/30">No members found.</div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((member) => (
            <Link key={member.id} to={createPageUrl("MemberProfileView") + `?id=${member.id}`}>
              <div className="border border-black/8 rounded-xl p-5 hover:border-black/20 hover:shadow-sm transition-all cursor-pointer h-full">
                <div className="flex gap-3 items-start">
                  <div className="w-12 h-12 rounded-full bg-black/5 shrink-0 overflow-hidden flex items-center justify-center">
                    {member.headshot
                      ? <img src={member.headshot} alt={member.full_name} className="w-full h-full object-cover" />
                      : <span className="text-lg font-bold text-black/15">{member.full_name?.[0]}</span>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate">{member.full_name}</p>
                    {member.pronouns && <span className="text-[10px] text-black/30">{member.pronouns}</span>}
                    {member.current_title && (
                      <p className="text-xs text-black/50 truncate mt-0.5">
                        {member.current_title}{member.current_employer ? ` · ${member.current_employer}` : ""}
                      </p>
                    )}
                    {member.location && (
                      <p className="flex items-center gap-1 text-[10px] text-black/30 mt-1">
                        <MapPin className="w-2.5 h-2.5" /> {member.location}
                      </p>
                    )}
                  </div>
                </div>
                {member.skills?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-3">
                    {member.skills.slice(0, 3).map((s) => (
                      <span key={s} className="text-[10px] bg-black/5 px-2 py-0.5 rounded-full">{s}</span>
                    ))}
                    {member.skills.length > 3 && <span className="text-[10px] text-black/30">+{member.skills.length - 3}</span>}
                  </div>
                )}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}