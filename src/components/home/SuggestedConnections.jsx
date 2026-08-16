import React, { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Users, ArrowRight, MapPin } from "lucide-react";
import ConnectionButton from "../members/ConnectionButton";
import { createPageUrl } from "../../utils";
import { getMemberUrl } from "../../utils/profileUrls";

export default function SuggestedConnections() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: profileData } = useQuery({
    queryKey: ["my-profile", user?.id],
    queryFn: async () => {
      const r = await base44.functions.invoke('getMyMemberProfile', {});
      return r?.data || r;
    },
    enabled: !!user?.id
  });

  const currentUserProfile = profileData?.profile;

  const { data: allMembers = [] } = useQuery({
    queryKey: ["all-members"],
    queryFn: () => base44.entities.MemberProfile.filter({ status: "approved" }, "-created_date", 100),
    enabled: !!currentUserProfile
  });

  const recommendedConnections = useMemo(() => {
    if (!currentUserProfile) return [];

    const mySkills = [...(currentUserProfile.skills || []), ...(currentUserProfile.political_skills || [])].map(s => s.toLowerCase());
    const myLocation = currentUserProfile.location?.toLowerCase() || "";
    const myGoals = currentUserProfile.here_to || [];
    const myEmployer = currentUserProfile.current_employer?.toLowerCase() || "";

    const scoreMember = (member) => {
      if (member.user_email === currentUserProfile.user_email) return -1; // exclude self
      let score = 0;
      
      const memberSkills = [...(member.skills || []), ...(member.political_skills || [])].map(s => s.toLowerCase());
      const commonSkills = mySkills.filter(s => memberSkills.includes(s));
      score += commonSkills.length * 2;

      if (myLocation && member.location?.toLowerCase().includes(myLocation)) score += 3;
      
      if (myEmployer && member.current_employer?.toLowerCase() === myEmployer) score += 4; // Same org

      const commonGoals = myGoals.filter(g => (member.here_to || []).includes(g));
      score += commonGoals.length;

      return score;
    };

    const scored = allMembers
      .map(m => ({ ...m, score: scoreMember(m) }))
      .filter(m => m.score >= 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);

    return scored.length > 0 ? scored : allMembers.filter(m => m.user_email !== currentUserProfile.user_email).slice(0, 4);
  }, [currentUserProfile, allMembers]);

  if (!user || !currentUserProfile || recommendedConnections.length === 0) return null;

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-20">
      <div className="flex items-end justify-between mb-8 border-b-2 border-black pb-4">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#144fd9] mb-1 flex items-center gap-1">
            <Users className="w-3 h-3" /> Expand Your Network
          </p>
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight">Suggested Connections</h2>
        </div>
        <Link to={createPageUrl("People")} className="group flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-black/50 hover:text-black transition-colors mb-1">
          View Directory <ArrowRight className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {recommendedConnections.map(member => (
          <div key={member.id} className="bg-white border border-black/10 rounded-2xl p-5 hover:border-black/20 transition-colors flex flex-col items-center text-center">
            <Link to={getMemberUrl(member)}>
              <div className="w-20 h-20 rounded-full border border-black/10 overflow-hidden mb-4 bg-black/5 flex items-center justify-center">
                {member.headshot ? (
                  <img src={member.headshot} alt={member.full_name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-xl font-bold text-black/40">
                    {member.full_name?.split(" ").map(n => n[0]).join("")?.substring(0, 2)}
                  </span>
                )}
              </div>
            </Link>
            
            <Link to={getMemberUrl(member)} className="font-bold text-base hover:underline line-clamp-1">
              {member.full_name}
            </Link>
            
            <p className="text-xs text-black/60 mt-1 line-clamp-2 min-h-[32px]">
              {member.current_title} {member.current_employer ? `at ${member.current_employer}` : ""}
            </p>
            
            <div className="flex items-center gap-1 mt-2 text-[10px] text-black/40 mb-4">
              <MapPin className="w-3 h-3" /> {member.location || "Remote"}
            </div>
            
            <div className="mt-auto w-full flex justify-center">
              <ConnectionButton 
                currentUser={user} 
                currentUserProfile={currentUserProfile} 
                targetProfile={member} 
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}