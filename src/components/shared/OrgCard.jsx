import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { createPageUrl } from "../../utils";
import { MapPin, CheckCircle2, Heart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import RatingDisplay from "../reviews/RatingDisplay";

const ORG_TYPE_LABELS = {
  political_consulting: "Political Consulting",
  tech_data_vendor: "Tech / Data",
  creative_media_vendor: "Creative / Media",
  legal_compliance_accounting: "Legal / Compliance",
  fundraising_vendor: "Fundraising",
  field_organizing_vendor: "Field / Organizing",
  training_coaching: "Training / Coaching",
  nonprofit_advocacy: "Nonprofit / Advocacy",
  candidate_campaign: "Candidate Campaign",
  party_committee: "Party Committee",
  pac_super_pac: "PAC / Super PAC",
  voter_education_registration: "Voter Education & Registration",
  other: "Other",
};

export default function OrgCard({ org, showDonate = false, onTagClick }) {
  const { data: reviews = [] } = useQuery({
    queryKey: ["reviews", org.id],
    queryFn: () => base44.entities.Review.filter({ org_id: org.id, status: "approved" }),
    enabled: !!org.id,
  });

  const avgRating = reviews.length > 0
    ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
    : 0;
  const navigate = useNavigate();

  const handleTagClick = (e, tag) => {
    e.preventDefault();
    e.stopPropagation();
    navigate(createPageUrl("Posts") + `?tag=${encodeURIComponent(tag)}`);
  };

  return (
    <div className="group block bg-white border border-black/8 rounded-2xl overflow-hidden hover:border-black/20 hover:shadow-lg transition-all duration-300 flex flex-col">
      <Link to={createPageUrl("OrgProfile") + `?id=${org.id}`} className="block">
        {/* Cover */}
        <div className="h-28 bg-black/5 relative overflow-hidden">
          {org.cover_image ? (
            <img src={org.cover_image} alt="" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-black/5 to-black/10" />
          )}
          {org.featured && (
            <span className="absolute top-3 right-3 text-[10px] font-semibold bg-[#12ccf7] text-black px-2 py-0.5 rounded-full uppercase tracking-wider">
              Featured
            </span>
          )}
        </div>

        <div className="p-5 pt-0 relative">
          {/* Logo */}
          <div className="w-14 h-14 rounded-xl border-2 border-white bg-white shadow-sm -mt-7 relative z-10 overflow-hidden flex items-center justify-center">
            {org.logo ? (
              <img src={org.logo} alt={org.org_name} className="w-full h-full object-cover" />
            ) : (
              <span className="text-xl font-bold text-black/20">{org.org_name?.[0]}</span>
            )}
          </div>

          <div className="mt-3">
            <div className="flex items-center gap-1.5">
              <h3 className="font-semibold text-sm group-hover:text-[#144fd9] transition-colors line-clamp-1">
                {org.org_name}
              </h3>
              {org.is_verified && <CheckCircle2 className="w-4 h-4 text-[#12ccf7] shrink-0" />}
            </div>

            {org.tagline && (
              <p className="text-xs text-black/50 mt-1 line-clamp-2 leading-relaxed">{org.tagline}</p>
            )}

            {reviews.length > 0 && (
              <div className="mt-2">
                <RatingDisplay rating={avgRating} count={reviews.length} size="xs" />
              </div>
            )}

            <div className="flex items-center gap-3 mt-3 flex-wrap">
              <Badge variant="outline" className="text-[10px] font-medium border-black/10 text-black/60">
                {ORG_TYPE_LABELS[org.org_type] || org.org_type}
              </Badge>
              {org.primary_location && (
                <span className="flex items-center gap-1 text-[10px] text-black/40">
                  <MapPin className="w-3 h-3" />
                  {org.primary_location}
                </span>
              )}
              {org.remote_only && (
                <span className="text-[10px] text-[#00bf63] font-medium">Remote</span>
              )}
            </div>

            {org.tags?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-3">
                {org.tags.slice(0, 5).map((tag) => (
                  <button
                    key={tag}
                    onClick={(e) => handleTagClick(e, tag)}
                    className="text-[10px] px-2 py-0.5 rounded-full bg-black/5 text-black/50 hover:bg-black/10 hover:text-black transition-colors"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </Link>

      {/* Donate button for eligible org types */}
      {showDonate && org.donate_url && (
        <div className="px-5 pb-4 mt-auto">
          <a
            href={org.donate_url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="flex items-center justify-center gap-1.5 w-full py-2 rounded-full bg-[#eb00b0] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#eb00b0]/90 transition-colors"
          >
            <Heart className="w-3 h-3" /> Donate
          </a>
        </div>
      )}
    </div>
  );
}