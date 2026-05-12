import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2, X, ArrowLeft, Building2, ExternalLink, Mail, Globe, Users
} from "lucide-react";
import RatingDisplay from "@/components/reviews/RatingDisplay";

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

const BUDGET_SCALE_LABELS = {
  "under_1m": "Under $1M",
  "1m_to_5m": "$1M - $5M",
  "5m_to_20m": "$5M - $20M",
  "20m_plus": "$20M+",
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

  const { data: endorsementsByOrg = {} } = useQuery({
    queryKey: ["compare-endorsements", compareIds],
    queryFn: async () => {
      if (compareIds.length === 0) return {};
      const endorsements = await Promise.all(
        compareIds.map((id) => base44.entities.Endorsement.filter({ org_id: id, status: "approved" }))
      );
      const map = {};
      compareIds.forEach((id, index) => {
        map[id] = endorsements[index] || [];
      });
      return map;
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
          <Building2 className="w-16 h-16 mx-auto text-black/20 mb-4" />
          <h2 className="text-2xl font-bold mb-2">No Consultants Selected</h2>
          <p className="text-black/60 mb-6">
            Select consultants from the directory to compare their services and specialties side-by-side.
          </p>
          <Link to={createPageUrl("DirectoryConsultants")}>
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
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10">
        <div className="mb-8">
          <Link to={createPageUrl("DirectoryConsultants")} className="inline-flex items-center gap-2 text-sm text-black/60 hover:text-black mb-4">
            <ArrowLeft className="w-4 h-4" />
            Back to Directory
          </Link>
          <h1 className="text-3xl md:text-4xl font-bold">Compare Consultants</h1>
          <p className="text-black/60 mt-2">
            Comparing {orgs.length} consultant{orgs.length !== 1 ? "s" : ""} side-by-side
          </p>
        </div>

        <div className="bg-white border border-black/10 rounded-2xl shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr>
                <th className="p-5 border-b border-r border-black/10 w-48 bg-slate-50 align-bottom sticky left-0 z-20">
                  <span className="text-sm font-bold text-black/60 uppercase tracking-wider">Feature</span>
                </th>
                {orgs.map((org) => (
                  <th key={org.id} className="p-5 border-b border-black/10 min-w-[300px] max-w-[350px] relative align-top">
                    <button
                      onClick={() => removeOrg(org.id)}
                      className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/5 hover:bg-red-500 hover:text-white flex items-center justify-center transition-all"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <div className="flex items-start gap-4 pr-8">
                      <div className="w-16 h-16 rounded-xl bg-black/5 flex items-center justify-center overflow-hidden shrink-0 border border-black/10">
                        {org.logo ? (
                          <img src={org.logo} alt={org.org_name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="font-bold text-2xl text-black/20">{org.org_name?.[0]}</span>
                        )}
                      </div>
                      <div>
                        <h3 className="font-bold text-lg leading-tight flex items-center gap-1.5">
                          {org.org_name}
                          {org.is_verified && <CheckCircle2 className="w-4 h-4 text-[#12ccf7]" />}
                        </h3>
                        <p className="text-xs text-black/60 font-medium mt-1">
                          {ORG_TYPE_LABELS[org.org_type] || org.org_type}
                        </p>
                        {org.tagline && <p className="text-xs text-black/50 mt-2 line-clamp-2">{org.tagline}</p>}
                      </div>
                    </div>
                    <div className="mt-4">
                      <Link to={createPageUrl("OrgProfile") + `?id=${org.id}`}>
                        <Button className="w-full bg-black text-white hover:bg-black/80">View Profile</Button>
                      </Link>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-sm">
              {/* Location */}
              <tr>
                <td className="p-5 border-b border-r border-black/10 font-semibold bg-slate-50 text-black/70 sticky left-0 z-10">Location</td>
                {orgs.map(org => (
                  <td key={org.id} className="p-5 border-b border-black/10">
                    <div className="flex items-center gap-2">
                      <span>{org.primary_location || "—"}</span>
                      {org.remote_only && <Badge className="text-[10px] bg-green-100 text-green-700 border-green-200">Remote OK</Badge>}
                    </div>
                  </td>
                ))}
              </tr>

              {/* Team Size */}
              <tr>
                <td className="p-5 border-b border-r border-black/10 font-semibold bg-slate-50 text-black/70 sticky left-0 z-10">Team Size</td>
                {orgs.map(org => (
                  <td key={org.id} className="p-5 border-b border-black/10">{org.team_size ? `${org.team_size} employees` : "—"}</td>
                ))}
              </tr>

              {/* Budget Scale */}
              <tr>
                <td className="p-5 border-b border-r border-black/10 font-semibold bg-slate-50 text-black/70 sticky left-0 z-10">Budget Scale</td>
                {orgs.map(org => (
                  <td key={org.id} className="p-5 border-b border-black/10">{org.budget_scale ? BUDGET_SCALE_LABELS[org.budget_scale] : "—"}</td>
                ))}
              </tr>

              {/* Specialties / Services */}
              <tr>
                <td className="p-5 border-b border-r border-black/10 font-semibold bg-slate-50 text-black/70 align-top sticky left-0 z-10">Services & Specialties</td>
                {orgs.map(org => (
                  <td key={org.id} className="p-5 border-b border-black/10 align-top">
                    {org.tags?.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {org.tags.map(tag => (
                          <Badge key={tag} variant="outline" className="text-xs bg-white text-black/70 border-black/10">{tag}</Badge>
                        ))}
                      </div>
                    ) : "—"}
                  </td>
                ))}
              </tr>

              {/* Geography Scope */}
              <tr>
                <td className="p-5 border-b border-r border-black/10 font-semibold bg-slate-50 text-black/70 sticky left-0 z-10">Geographic Scope</td>
                {orgs.map(org => (
                  <td key={org.id} className="p-5 border-b border-black/10 capitalize">{org.geography_scope || "—"}</td>
                ))}
              </tr>

              {/* Constituencies Served */}
              <tr>
                <td className="p-5 border-b border-r border-black/10 font-semibold bg-slate-50 text-black/70 align-top sticky left-0 z-10">Constituencies Served</td>
                {orgs.map(org => (
                  <td key={org.id} className="p-5 border-b border-black/10 align-top">
                    {org.constituencies_served?.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {org.constituencies_served.map(c => (
                          <Badge key={c} variant="outline" className="text-xs bg-white text-black/70 border-black/10">{c}</Badge>
                        ))}
                      </div>
                    ) : "—"}
                  </td>
                ))}
              </tr>
              
              {/* Union & Diversity Status */}
              <tr>
                <td className="p-5 border-b border-r border-black/10 font-semibold bg-slate-50 text-black/70 align-top sticky left-0 z-10">Union & Diversity</td>
                {orgs.map(org => {
                  const items = [];
                  if (org.women_owned) items.push({ label: "Women-Owned", color: "text-[#eb00b0]" });
                  if (org.bipoc_owned) items.push({ label: "BIPOC-Owned", color: "text-[#144fd9]" });
                  if (org.values_union_friendly) items.push({ label: "Union-Friendly", color: "text-purple-600" });
                  if (org.unionized_workforce) items.push({ label: "Unionized Workforce", color: "text-purple-600" });

                  return (
                    <td key={org.id} className="p-5 border-b border-black/10 align-top">
                      {items.length > 0 ? (
                        <div className="space-y-2">
                          {items.map(v => (
                            <div key={v.label} className="flex items-center gap-2 text-xs font-medium">
                              <CheckCircle2 className={`w-3.5 h-3.5 ${v.color}`} />
                              <span className="text-black/70">{v.label}</span>
                            </div>
                          ))}
                        </div>
                      ) : "—"}
                    </td>
                  );
                })}
              </tr>

              {/* Political Values */}
              <tr>
                <td className="p-5 border-b border-r border-black/10 font-semibold bg-slate-50 text-black/70 align-top sticky left-0 z-10">Political Values</td>
                {orgs.map(org => {
                  const values = [];
                  if (org.values_pro_democracy) values.push({ label: "Pro-Democracy", color: "text-green-600" });
                  if (org.values_reproductive_freedom) values.push({ label: "Reproductive Freedom", color: "text-green-600" });
                  if (org.values_climate_action) values.push({ label: "Climate Action", color: "text-green-600" });
                  if (org.values_racial_justice) values.push({ label: "Racial Justice", color: "text-green-600" });
                  if (org.values_gender_equity) values.push({ label: "Gender Equity", color: "text-green-600" });
                  if (org.progressive_clients_only) values.push({ label: "Democratic & Progressive Clients Only", color: "text-blue-600" });

                  return (
                    <td key={org.id} className="p-5 border-b border-black/10 align-top">
                      {values.length > 0 ? (
                        <div className="space-y-2">
                          {values.map(v => (
                            <div key={v.label} className="flex items-center gap-2 text-xs font-medium">
                              <CheckCircle2 className={`w-3.5 h-3.5 ${v.color}`} />
                              <span className="text-black/70">{v.label}</span>
                            </div>
                          ))}
                        </div>
                      ) : "—"}
                    </td>
                  );
                })}
              </tr>

              {/* Client History */}
              <tr>
                <td className="p-5 border-b border-r border-black/10 font-semibold bg-slate-50 text-black/70 align-top sticky left-0 z-10">Client History</td>
                {orgs.map(org => {
                  const endorsements = endorsementsByOrg[org.id] || [];
                  const clients = new Set(endorsements.filter(e => e.endorser_org).map(e => e.endorser_org));
                  const projectTypes = new Set(endorsements.filter(e => e.project_type).map(e => e.project_type));
                  
                  return (
                    <td key={org.id} className="p-5 border-b border-black/10 align-top">
                      {clients.size > 0 || projectTypes.size > 0 ? (
                        <div className="space-y-3">
                          {clients.size > 0 && (
                            <div>
                              <p className="text-[10px] font-bold text-black/40 uppercase mb-1">Organizations</p>
                              <div className="flex flex-wrap gap-1">
                                {Array.from(clients).map(client => (
                                  <Badge key={client} variant="secondary" className="text-[10px]">{client}</Badge>
                                ))}
                              </div>
                            </div>
                          )}
                          {projectTypes.size > 0 && (
                            <div>
                              <p className="text-[10px] font-bold text-black/40 uppercase mb-1">Project Types</p>
                              <div className="flex flex-wrap gap-1">
                                {Array.from(projectTypes).map(pt => (
                                  <Badge key={pt} variant="outline" className="text-[10px] bg-white border-black/10 text-black/60">{pt}</Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ) : "—"}
                    </td>
                  )
                })}
              </tr>

              {/* Endorsements */}
              <tr>
                <td className="p-5 border-b border-r border-black/10 font-semibold bg-slate-50 text-black/70 align-top sticky left-0 z-10">User Endorsements</td>
                {orgs.map(org => {
                  const endorsements = endorsementsByOrg[org.id] || [];
                  const avgRating = endorsements.filter(e => e.star_rating).length > 0
                    ? endorsements.filter(e => e.star_rating).reduce((sum, e) => sum + e.star_rating, 0) / endorsements.filter(e => e.star_rating).length
                    : null;

                  return (
                    <td key={org.id} className="p-5 border-b border-black/10 align-top">
                      {endorsements.length > 0 ? (
                        <div className="space-y-4">
                          <div className="flex items-center gap-2 mb-2">
                            <RatingDisplay count={endorsements.length} avgRating={avgRating} size="sm" />
                          </div>
                          <div className="space-y-3">
                            {endorsements.slice(0, 2).map((e) => (
                              <div key={e.id} className="bg-black/5 p-3 rounded-xl">
                                {e.title && <p className="font-bold text-xs mb-1 line-clamp-1">{e.title}</p>}
                                <p className="text-xs text-black/70 italic line-clamp-3 leading-relaxed">"{e.endorsement_text}"</p>
                                <p className="text-[10px] text-black/50 mt-2 font-medium">— {e.endorser_name}</p>
                              </div>
                            ))}
                          </div>
                          {endorsements.length > 2 && (
                            <Link to={createPageUrl("OrgProfile") + `?id=${org.id}#endorsements`} className="text-xs text-[#144fd9] hover:underline inline-block mt-1 font-medium">
                              View all {endorsements.length} endorsements
                            </Link>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-black/40 italic">No endorsements yet.</p>
                      )}
                    </td>
                  )
                })}
              </tr>

              {/* Links */}
              <tr>
                <td className="p-5 border-r border-black/10 font-semibold bg-slate-50 text-black/70 sticky left-0 z-10">Links & Contact</td>
                {orgs.map(org => (
                  <td key={org.id} className="p-5">
                    <div className="space-y-2">
                      {org.website && (
                        <a
                          href={org.website.startsWith("http") ? org.website : `https://${org.website}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-xs text-[#144fd9] hover:underline"
                        >
                          <Globe className="w-3.5 h-3.5" />
                          Visit Website
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      {org.show_contact_email && org.contact_email && (
                        <a
                          href={`mailto:${org.contact_email}`}
                          className="flex items-center gap-2 text-xs text-[#144fd9] hover:underline"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          Email Contact
                        </a>
                      )}
                      {!org.website && !(org.show_contact_email && org.contact_email) && (
                        <span className="text-xs text-black/40">—</span>
                      )}
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>

        <div className="mt-8 text-center">
          <Link to={createPageUrl("DirectoryConsultants")}>
            <Button variant="outline" size="lg" className="gap-2">
              <Users className="w-4 h-4" />
              Add More Consultants
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}