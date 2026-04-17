import React from "react";
import { Briefcase, Award, MonitorPlay, Percent, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function MembershipCredits({ org }) {
  if (!org || org.membership_plan === 'none') return null;

  return (
    <div className="mt-6 pt-6 border-t border-black/5">
      <div className="flex items-center justify-between mb-4">
        <h4 className="font-semibold text-sm">Membership Credits & Benefits</h4>
        <Badge variant="outline" className="bg-black/[0.02] border-black/10 text-black/60 capitalize">
          {org.membership_plan} Tier
        </Badge>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-black/[0.03] rounded-xl p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center shrink-0">
            <Briefcase className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <p className="text-xs font-semibold text-black/50 uppercase tracking-wider">Job Posts</p>
            <p className="text-2xl font-bold mt-0.5">{org.job_post_credits || 0}</p>
          </div>
        </div>
        
        <div className="bg-black/[0.03] rounded-xl p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-purple-500/10 flex items-center justify-center shrink-0">
            <Award className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <p className="text-xs font-semibold text-black/50 uppercase tracking-wider">Nominations</p>
            <p className="text-2xl font-bold mt-0.5">{org.nomination_credits || 0}</p>
          </div>
        </div>

        <div className="bg-black/[0.03] rounded-xl p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center shrink-0">
            <MonitorPlay className="w-5 h-5 text-green-600" />
          </div>
          <div>
            <p className="text-xs font-semibold text-black/50 uppercase tracking-wider">VCF Booths</p>
            <p className="text-2xl font-bold mt-0.5">{org.vcf_booth_credits || 0}</p>
          </div>
        </div>

        <div className="bg-black/[0.03] rounded-xl p-4 flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center shrink-0">
            <Percent className="w-5 h-5 text-orange-600" />
          </div>
          <div>
            <p className="text-xs font-semibold text-black/50 uppercase tracking-wider">Nomination Disc.</p>
            <p className="text-2xl font-bold mt-0.5">{org.nomination_discount_pct || 0}%</p>
          </div>
        </div>
      </div>
      
      {org.spider_included && (
        <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-xl p-3 flex items-center gap-3">
          <ShieldCheck className="w-5 h-5 text-yellow-600 shrink-0" />
          <p className="text-sm text-yellow-900">
            Your membership includes <strong>GAIN Spider</strong> access.
          </p>
        </div>
      )}
    </div>
  );
}