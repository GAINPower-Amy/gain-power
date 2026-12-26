import React from "react";
import { Heart, Target, Zap } from "lucide-react";
import ProfileSection from "./ProfileSection";

/**
 * The GAIN Exchange: what the member is seeking, what they offer, and what they
 * gained here. Same three fields and labels as before; the section disappears
 * when none of them are filled in.
 */
export default function ProfileExchange({ profile }) {
  const lookingFor = profile.gain_looking_for;
  const offering = profile.gain_offering;
  const gained = profile.gained_from_gain_power;
  if (!lookingFor && !offering && !gained) return null;

  return (
    <ProfileSection
      id="exchange"
      title="The GAIN Exchange"
      icon={Zap}
      className="border-[#12ccf7]/30 bg-gradient-to-br from-[#12ccf7]/5 via-white to-white"
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {lookingFor && (
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="mb-2 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-[#144fd9]">
              <Target aria-hidden="true" className="h-3 w-3" /> Seeking to build &amp; GAIN power
            </h3>
            <p className="text-sm font-medium leading-relaxed text-slate-800">{lookingFor}</p>
          </div>
        )}

        {offering && (
          <div className="rounded-xl border border-slate-200 bg-white p-4">
            <h3 className="mb-2 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-slate-900">
              <Heart aria-hidden="true" className="h-3 w-3" /> Paying it forward
            </h3>
            <p className="text-sm font-medium leading-relaxed text-slate-800">{offering}</p>
          </div>
        )}

        {gained && (
          <div className="rounded-xl border border-slate-200 bg-white p-4 md:col-span-2">
            <h3 className="mb-2 flex items-center gap-1.5 text-[10px] font-black uppercase tracking-widest text-[#22b370]">
              <Zap aria-hidden="true" className="h-3 w-3" /> What I've GAINed here
            </h3>
            <p className="text-sm font-medium leading-relaxed text-slate-800">{gained}</p>
          </div>
        )}
      </div>
    </ProfileSection>
  );
}