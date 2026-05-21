import React from "react";
import { Star, Briefcase } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Link } from "react-router-dom";

function MemberCard({ name, title, subtitle, headshot, email }) {
  return (
    <Link to={`/profile/${encodeURIComponent(email)}`} className="flex flex-col items-center text-center border border-black/8 rounded-2xl p-6 hover:border-[#12ccf7]/40 transition-colors bg-white">
      <div className="w-20 h-20 rounded-full bg-black/5 flex items-center justify-center mb-4 shrink-0 overflow-hidden">
        {headshot ? (
          <img src={headshot} alt={name} className="w-full h-full object-cover" />
        ) : (
          <span className="text-2xl font-black text-black/15">{name?.[0]}</span>
        )}
      </div>
      <p className="font-bold text-sm text-black">{name}</p>
      <p className="text-xs text-black/50 mt-1">{title}</p>
      {subtitle && <p className="text-xs text-[#12ccf7] font-medium mt-0.5">{subtitle}</p>}
    </Link>
  );
}

export default function HonoraryCouncil() {
  const { data: members = [] } = useQuery({
    queryKey: ["council-members"],
    queryFn: () => base44.entities.MemberProfile.list(),
  });

  const honoraryLeadership = members.filter(m => m.is_honorary_leadership);
  const advisoryCouncil = members.filter(m => m.is_advisory_council);

  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="bg-black text-white py-20 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#12ccf7] mb-4">GAINPower</p>
          <h1 className="text-4xl md:text-6xl font-black uppercase tracking-tight leading-tight">
            Honorary Leadership<br />
            <span className="text-[#12ccf7]">&amp; Advisory Council</span>
          </h1>
          <p className="mt-6 text-white/50 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
            GAINPower is honored to be supported by distinguished elected officials and senior operatives who share our commitment to building progressive power across America.
          </p>
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 space-y-20">

        {/* Elected Officials */}
        <section>
          <div className="flex items-center gap-3 mb-2">
            <Star className="w-5 h-5 text-[#12ccf7]" />
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/40">Honorary Leadership</p>
          </div>
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight mb-2">Elected Officials</h2>
          <p className="text-sm text-black/50 mb-8 max-w-2xl">
            Current and former elected officials who champion progressive infrastructure and the communities we serve.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {honoraryLeadership.map((m, i) => (
              <MemberCard
                key={i}
                name={m.full_name}
                title={m.current_title}
                subtitle={m.current_employer}
                headshot={m.headshot}
                email={m.user_email}
              />
            ))}
            {honoraryLeadership.length === 0 && (
              <p className="text-sm text-black/40 italic col-span-full">No members have been tagged for Honorary Leadership yet.</p>
            )}
          </div>
        </section>

        {/* Senior Operatives */}
        <section>
          <div className="flex items-center gap-3 mb-2">
            <Briefcase className="w-5 h-5 text-[#12ccf7]" />
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/40">Advisory Council</p>
          </div>
          <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight mb-2">Senior Operatives</h2>
          <p className="text-sm text-black/50 mb-8 max-w-2xl">
            Veteran strategists, campaign managers, and movement leaders who guide our mission and amplify our impact.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {advisoryCouncil.map((m, i) => (
              <MemberCard
                key={i}
                name={m.full_name}
                title={m.current_title}
                subtitle={m.current_employer}
                headshot={m.headshot}
                email={m.user_email}
              />
            ))}
            {advisoryCouncil.length === 0 && (
              <p className="text-sm text-black/40 italic col-span-full">No members have been tagged for the Advisory Council yet.</p>
            )}
          </div>
        </section>

      </div>
    </div>
  );
}