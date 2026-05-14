import React from "react";
import { Link } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { Compass, Users, Building2, BookOpen, ArrowRight } from "lucide-react";
import OrgCard from "../shared/OrgCard";

import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";

export default function OrgNextStepsWidget({ myOrgs = [], allOrgs = [], allMembers = [] }) {
  const { data: allResources = [] } = useQuery({
    queryKey: ["all-digital-resources-org-dash"],
    queryFn: () => base44.entities.DigitalResource.filter({ status: "published" }, "-created_date", 100),
  });
  if (myOrgs.length === 0) return null;

  // Combine tags/focus from all user's orgs to find matches
  const myOrgTypes = [...new Set(myOrgs.map(o => o.org_type))];
  const myOrgIssues = [...new Set(myOrgs.flatMap(o => o.issue_focus || []))];

  // Recommend partners: Orgs with similar issue focus but different org type, or same org type
  const recommendedPartners = allOrgs.filter(org => 
    !myOrgs.some(myOrg => myOrg.id === org.id) &&
    (myOrgTypes.includes(org.org_type) || (org.issue_focus || []).some(issue => myOrgIssues.includes(issue)))
  ).slice(0, 3);

  // Recommend talent: Members looking for work who share an issue focus or are just generally open to work
  const recommendedTalent = allMembers.filter(m => 
    m.open_to_work && m.status === 'approved'
  ).slice(0, 3);

  const recommendedResources = allResources.filter(r => 
    (r.tags || []).some(t => myOrgIssues.includes(t)) ||
    (r.target_audience || []).some(t => myOrgTypes.includes(t))
  ).slice(0, 2);

  const displayResources = recommendedResources.length > 0 ? recommendedResources : allResources.slice(0, 2);

  return (
    <div className="bg-white rounded-2xl border border-black/8 shadow-sm p-6 mb-8">
      <div className="flex items-center gap-2 mb-6">
        <Compass className="w-5 h-5 text-[#144fd9]" />
        <h2 className="text-lg font-bold">Recommendations for Your Organization</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left Column */}
        <div className="space-y-8">
          {/* Recommended Talent */}
          <div className="space-y-4">
          <h3 className="font-semibold text-sm flex items-center gap-2 text-black/70">
            <Users className="w-4 h-4" /> Top Talent Open to Work
          </h3>
          <div className="space-y-3">
            {recommendedTalent.length > 0 ? recommendedTalent.map(profile => (
              <Link key={profile.id} to={`/profile/${profile.id}`} className="flex items-center gap-3 p-2 hover:bg-black/5 rounded-lg transition-colors border border-transparent hover:border-black/5">
                <div className="w-10 h-10 rounded-full bg-black/5 shrink-0 overflow-hidden">
                  {profile.headshot ? (
                    <img src={profile.headshot} alt={profile.full_name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-black/20 font-bold">{profile.full_name?.[0]}</div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate group-hover:text-[#144fd9]">{profile.full_name}</p>
                  <p className="text-xs text-black/50 truncate">{profile.current_title || 'Professional'}</p>
                </div>
              </Link>
            )) : (
              <p className="text-sm text-black/50">No talent recommendations right now.</p>
            )}
          </div>
          <Link to={createPageUrl("DirectoryConsultants")} className="text-xs text-[#144fd9] hover:underline mt-2 inline-block font-medium">Browse more professionals →</Link>
        </div>

          {/* Recommended Resources */}
          {displayResources.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-semibold text-sm flex items-center gap-2 text-black/70">
                <BookOpen className="w-4 h-4" /> Recommended Resources & Guides
              </h3>
              <div className="space-y-3">
                {displayResources.map(resource => (
                  <Link key={resource.id} to={`/DigitalResourceDetail?id=${resource.id}`} className="block border border-black/10 rounded-xl p-3 hover:bg-black/5 transition-colors">
                    <h4 className="font-semibold text-sm text-black group-hover:text-[#144fd9] line-clamp-2">{resource.title}</h4>
                    <p className="text-xs text-black/50 mt-1">{resource.price > 0 ? `$${resource.price}` : 'Free'} • {resource.resource_type?.replace('_', ' ')}</p>
                  </Link>
                ))}
              </div>
              <Link to={createPageUrl("DigitalMarketplace")} className="text-xs text-[#144fd9] hover:underline mt-2 inline-block font-medium">Browse more tools & resources →</Link>
            </div>
          )}
        </div>

        {/* Potential Partners */}
        <div className="space-y-4">
          <h3 className="font-semibold text-sm flex items-center gap-2 text-black/70">
            <Building2 className="w-4 h-4" /> Potential Partners
          </h3>
          <div className="grid grid-cols-1 gap-3">
            {recommendedPartners.length > 0 ? recommendedPartners.map(org => (
              <div key={org.id} className="scale-95 origin-top-left w-[105%]">
                <OrgCard org={org} />
              </div>
            )) : (
              <p className="text-sm text-black/50">No partner recommendations right now.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}