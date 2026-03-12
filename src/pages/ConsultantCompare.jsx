import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2, X, MapPin, ExternalLink, Heart, DollarSign,
  Users, Briefcase, Award, Globe, Mail, ArrowLeft
} from "lucide-react";

const ORG_TYPE_LABELS = {
  political_consulting: "Political Consulting",
  tech_data_vendor: "Tech / Data",
  creative_media_vendor: "Creative / Media",
  legal_compliance_accounting: "Legal / Compliance",
  fundraising_vendor: "Fundraising",
  field_organizing_vendor: "Field / Organizing",
  training_coaching: "Training / Coaching",
  other: "Other",
};

export default function ConsultantCompare() {
  const urlParams = new URLSearchParams(window.location.search);
  const idsParam = urlParams.get("ids") || "";
  const [compareIds, setCompareIds] = useState(idsParam.split(",").filter(Boolean));

  useEffect(() => {
    base44.auth.isAuthenticated().then((auth) => {
      if (!auth) base44.auth.redirectToLogin();
    });
  }, []);

  const { data: orgs = [] } = useQuery({
    queryKey: ["compare-orgs", compareIds],
    queryFn: async () => {
      if (compareIds.length === 0) return [];
      const allOrgs = await base44.entities.Organization.filter({ status: "approved" });
      return allOrgs.filter((o) => compareIds.includes(o.id));
    },
    enabled: compareIds.length > 0,
  });

  const removeOrg = (id) => {
    const newIds = compareIds.filter((i) => i !== id);
    setCompareIds(newIds);
    const params = new URLSearchParams(window.location.search);
    if (newIds.length > 0) {
      params.set("ids", newIds.join(","));
    } else {
      params.delete("ids");
    }
    window.history.replaceState({}, "", `?${params.toString()}`);
  };

  if (compareIds.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 to-white">
        <div className="text-center max-w-md px-4">
          <Briefcase className="w-16 h-16 mx-auto text-black/20 mb-4" />
          <h2 className="text-2xl font-bold mb-2">No Consultants Selected</h2>
          <p className="text-black/60 mb-6">
            Select consultants from the directory to compare their services and specialties side-by-side.
          </p>
          <Link to={createPageUrl("Directory")}>
            <Button className="bg-black text-white hover:bg-black/80">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Go to Directory
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <div className="mb-8">
          <Link to={createPageUrl("Directory")} className="inline-flex items-center gap-2 text-sm text-black/60 hover:text-black mb-4">
            <ArrowLeft className="w-4 h-4" />
            Back to Directory
          </Link>
          <h1 className="text-3xl md:text-4xl font-bold">Compare Consultants</h1>
          <p className="text-black/60 mt-2">
            Comparing {orgs.length} consultant{orgs.length !== 1 ? "s" : ""} side-by-side
          </p>
        </div>

        {/* Comparison Grid */}
        <div className="overflow-x-auto">
          <div className="inline-flex gap-6 pb-4">
            {orgs.map((org) => (
              <Card key={org.id} className="w-[340px] flex-shrink-0 relative">
                <button
                  onClick={() => removeOrg(org.id)}
                  className="absolute top-4 right-4 z-10 w-8 h-8 rounded-full bg-black/5 hover:bg-red-500 hover:text-white flex items-center justify-center transition-all"
                >
                  <X className="w-4 h-4" />
                </button>

                <CardContent className="p-0">
                  {/* Header with Cover & Logo */}
                  <div className="relative">
                    <div className="h-32 bg-gradient-to-br from-black/5 to-black/10 relative overflow-hidden">
                      {org.cover_image && (
                        <img src={org.cover_image} alt="" className="w-full h-full object-cover" />
                      )}
                      {org.featured && (
                        <Badge className="absolute top-3 left-3 bg-[#12ccf7] text-black text-xs">
                          Featured
                        </Badge>
                      )}
                    </div>
                    <div className="px-6 pb-4">
                      <div className="w-16 h-16 rounded-xl border-4 border-white bg-white shadow-md -mt-8 relative overflow-hidden flex items-center justify-center">
                        {org.logo ? (
                          <img src={org.logo} alt={org.org_name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-2xl font-bold text-black/20">{org.org_name?.[0]}</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Organization Info */}
                  <div className="px-6 pb-6 space-y-5">
                    <div>
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-bold text-lg">{org.org_name}</h3>
                        {org.is_verified && <CheckCircle2 className="w-5 h-5 text-[#12ccf7]" />}
                      </div>
                      {org.tagline && (
                        <p className="text-sm text-black/60 leading-relaxed">{org.tagline}</p>
                      )}
                    </div>

                    {/* Type & Location */}
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-sm">
                        <Briefcase className="w-4 h-4 text-black/40" />
                        <span className="text-black/60">{ORG_TYPE_LABELS[org.org_type] || org.org_type}</span>
                      </div>
                      {org.primary_location && (
                        <div className="flex items-center gap-2 text-sm">
                          <MapPin className="w-4 h-4 text-black/40" />
                          <span className="text-black/60">{org.primary_location}</span>
                          {org.remote_only && (
                            <Badge className="text-[10px] bg-green-100 text-green-700 ml-2">Remote OK</Badge>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Services/Tags */}
                    {org.tags?.length > 0 && (
                      <div>
                        <h4 className="text-xs font-semibold text-black/50 uppercase tracking-wider mb-2">
                          Services & Specialties
                        </h4>
                        <div className="flex flex-wrap gap-1.5">
                          {org.tags.slice(0, 8).map((tag) => (
                            <Badge key={tag} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                          {org.tags.length > 8 && (
                            <Badge variant="outline" className="text-xs text-black/40">
                              +{org.tags.length - 8} more
                            </Badge>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Values */}
                    <div>
                      <h4 className="text-xs font-semibold text-black/50 uppercase tracking-wider mb-2">
                        Values & Credentials
                      </h4>
                      <div className="space-y-1.5">
                        {org.values_pro_democracy && (
                          <div className="flex items-center gap-2 text-sm">
                            <CheckCircle2 className="w-4 h-4 text-green-600" />
                            <span className="text-black/70">Pro-Democracy</span>
                          </div>
                        )}
                        {org.values_union_friendly && (
                          <div className="flex items-center gap-2 text-sm">
                            <CheckCircle2 className="w-4 h-4 text-green-600" />
                            <span className="text-black/70">Union-Friendly</span>
                          </div>
                        )}
                        {org.women_owned && (
                          <div className="flex items-center gap-2 text-sm">
                            <Award className="w-4 h-4 text-purple-600" />
                            <span className="text-black/70">Women-Owned</span>
                          </div>
                        )}
                        {org.bipoc_owned && (
                          <div className="flex items-center gap-2 text-sm">
                            <Award className="w-4 h-4 text-purple-600" />
                            <span className="text-black/70">BIPOC-Owned</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Contact & Links */}
                    <div className="pt-4 border-t border-black/5 space-y-2">
                      {org.website && (
                        <a
                          href={org.website.startsWith("http") ? org.website : `https://${org.website}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-sm text-[#144fd9] hover:underline"
                        >
                          <Globe className="w-4 h-4" />
                          Visit Website
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {org.show_contact_email && org.contact_email && (
                        <a
                          href={`mailto:${org.contact_email}`}
                          className="flex items-center gap-2 text-sm text-[#144fd9] hover:underline"
                        >
                          <Mail className="w-4 h-4" />
                          Contact Email
                        </a>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="space-y-2">
                      <Link to={createPageUrl("OrgProfile") + `?id=${org.id}`} className="block">
                        <Button className="w-full bg-black text-white hover:bg-black/80">
                          View Full Profile
                        </Button>
                      </Link>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Add More */}
        <div className="mt-8 text-center">
          <Link to={createPageUrl("Directory")}>
            <Button variant="outline" size="lg" className="gap-2">
              <Users className="w-4 h-4" />
              Add More Consultants to Compare
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}