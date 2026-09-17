import React from "react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Briefcase, CheckCircle2, MapPin, Sparkles } from "lucide-react";

const TYPE_LABELS = {
  political_consulting: "Political Consulting",
  tech_data_vendor: "Tech / Data",
  creative_media_vendor: "Creative / Media",
  legal_compliance_accounting: "Legal / Compliance",
  fundraising_vendor: "Fundraising",
  field_organizing_vendor: "Field / Organizing",
  training_coaching: "Training / Coaching",
  nonprofit_advocacy: "Nonprofit / Advocacy",
  party_committee: "Party Committee",
  pac_super_pac: "PAC / Super PAC",
  voter_education_registration: "Voter Education & Registration",
  labor_union: "Labor Union",
  candidate_campaign: "Candidate Campaign",
  ballot_measure: "Ballot Measure",
  other: "Other",
};

const DEFAULT_COVER = "https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1200&auto=format&fit=crop";

export default function DirectoryOrgCard({ org, jobCount = 0, serviceCount = 0, onTagClick }) {
  const featured = !!org.featured || (org.membership_plan && org.membership_plan !== "none");
  const tags = [...new Set([...(org.tags || []), ...(org.issue_focus || []).map((x) => x.replace(/_/g, " "))])].slice(0, 4);

  return (
    <article className="group bg-white border border-[#ded8cf] rounded-[22px] overflow-hidden shadow-[0_2px_8px_rgba(30,25,20,0.06)] hover:shadow-[0_10px_28px_rgba(30,25,20,0.11)] hover:-translate-y-0.5 transition-all duration-200 flex flex-col min-h-full">
      <Link to={`/org/${org.slug || org.id}`} className="block">
        <div className="relative h-52 bg-[#eee9e1]">
          <div className="absolute inset-0 overflow-hidden">
            <img src={org.cover_image || DEFAULT_COVER} alt="" className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300" />
          </div>
          {featured && (
            <div className="absolute top-4 right-4 bg-[#0d1117] text-white rounded-lg px-3 py-1.5 text-xs font-semibold shadow-sm">
              Featured
            </div>
          )}
          <div className={`absolute left-5 -bottom-7 w-16 h-16 rounded-2xl border-4 border-white shadow-md overflow-hidden flex items-center justify-center ${org.logo ? "bg-white" : "bg-[#f0ede8]"}`}>
            {org.logo ? <img src={org.logo} alt={org.org_name} className="w-full h-full object-cover" /> : <span className="font-bold text-xl text-black/40">{org.org_name?.[0]}</span>}
          </div>
        </div>
      </Link>

      <div className="px-6 pt-11 pb-6 flex flex-col flex-1">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <Link to={`/org/${org.slug || org.id}`} className="inline-flex items-center gap-1.5">
              <h3 className="font-serif text-[25px] leading-[1.08] font-semibold tracking-[-0.02em] text-[#171717] group-hover:text-[#144fd9] transition-colors line-clamp-2">{org.org_name}</h3>
              {(org.is_verified || org.verification_status === "verified") && <CheckCircle2 className="w-4 h-4 text-[#144fd9] shrink-0" />}
            </Link>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-2 text-sm text-[#65707b]">
              {org.primary_location && <span className="inline-flex items-center gap-1"><MapPin className="w-4 h-4" />{org.primary_location}</span>}
              {org.primary_location && <span className="text-black/20">•</span>}
              <span>{TYPE_LABELS[org.org_type] || org.org_type?.replace(/_/g, " ")}</span>
            </div>
          </div>
        </div>

        {(jobCount > 0 || serviceCount > 0 || org.hiring_status === "actively_hiring") && (
          <div className="flex flex-wrap gap-2 mt-5">
            {(jobCount > 0 || org.hiring_status === "actively_hiring") && (
              <Badge className="bg-[#eef7d5] text-[#35520b] border border-[#dcecb2] rounded-full px-2.5 py-1 text-[11px] font-semibold">
                <Briefcase className="w-3 h-3 mr-1" /> {jobCount > 0 ? `${jobCount} open job${jobCount === 1 ? "" : "s"}` : "Hiring"}
              </Badge>
            )}
            {serviceCount > 0 && (
              <Badge className="bg-[#edf3ff] text-[#144fd9] border border-[#d8e5ff] rounded-full px-2.5 py-1 text-[11px] font-semibold">
                <Sparkles className="w-3 h-3 mr-1" /> {serviceCount} service{serviceCount === 1 ? "" : "s"}
              </Badge>
            )}
          </div>
        )}

        {org.tagline && <p className="text-[15px] leading-6 text-[#67717d] mt-5 line-clamp-3">{org.tagline}</p>}

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-5">
            {tags.map((tag) => (
              <button key={tag} onClick={(e) => { e.preventDefault(); onTagClick?.(tag); }} className="px-3 py-1 rounded-lg bg-[#f0ede8] text-[#4e555b] text-xs font-medium hover:bg-[#e5e0d8] transition-colors capitalize">
                {tag}
              </button>
            ))}
          </div>
        )}

        <div className="mt-auto pt-6 flex items-center justify-between border-t border-black/[0.06]">
          <div className="text-xs text-[#7a8289]">
            {org.remote_only ? "Remote-friendly" : org.team_size ? `${org.team_size.replace(/_/g, " ")} team` : "GAIN organization"}
          </div>
          <Link to={`/org/${org.slug || org.id}`} className="text-sm font-semibold text-[#161616] hover:text-[#144fd9]">View Organization →</Link>
        </div>
      </div>
    </article>
  );
}