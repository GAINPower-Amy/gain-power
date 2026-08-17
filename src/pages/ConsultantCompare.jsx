import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { publicList } from "@/lib/publicContent";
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
      const allOrgs = await publicList("Organization", {}, "org_name", 500);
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
      <div className="min-h-screen flex items-center justify-center bg-slate-50/50">
        <div className="text-center max-w-md px-4">
          <div className="w-20 h-20 bg-white border border-slate-200 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
            <Building2 className="w-8 h-8 text-slate-300" />
          </div>
          <h2 className="text-2xl font-bold mb-3 text-slate-900">No Consultants Selected</h2>
          <p className="text-slate-500 mb-8 leading-relaxed">
            Select consultants from the directory to compare their services and specialties side-by-side before requesting proposals.
          </p>
          <Link to={createPageUrl("DirectoryConsultants")}>
            <Button className="bg-[#144fd9] text-white hover:bg-[#144fd9]/90 rounded-full px-8 py-6 shadow-md shadow-[#144fd9]/20 font-semibold text-base transition-all hover:scale-[1.02]">
              <ArrowLeft className="w-5 h-5 mr-2" />
              Return to Directory
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-10">
        <div className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <Link to={createPageUrl("DirectoryConsultants")} className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 mb-6 transition-colors font-medium">
              <ArrowLeft className="w-4 h-4" />
              Back to Directory
            </Link>
            <h1 className="text-3xl md:text-4xl font-black text-slate-900 tracking-tight">Compare Consultants</h1>
            <p className="text-slate-500 mt-3 text-lg">
              Comparing {orgs.length} consultant{orgs.length !== 1 ? "s" : ""} side-by-side to help you make an informed hiring decision
            </p>
          </div>
          <div className="shrink-0 flex gap-3">
             <Button variant="outline" className="rounded-full bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm" onClick={() => window.print()}>
               Export PDF
             </Button>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl shadow-xl shadow-slate-200/50 overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[800px]">
            <thead>
              <tr>
                <th className="p-6 border-b border-r border-slate-200 w-56 bg-slate-50/80 align-bottom sticky left-0 z-20 backdrop-blur-sm">
                  <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Comparison Criteria</span>
                </th>
                {orgs.map((org) => (
                  <th key={org.id} className="p-6 border-b border-slate-200 min-w-[320px] max-w-[380px] relative align-top bg-white">
                    <button
                      onClick={() => removeOrg(org.id)}
                      className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 text-slate-400 hover:bg-red-500 hover:text-white flex items-center justify-center transition-all"
                      title="Remove from comparison"
                    >
                      <X className="w-4 h-4" />
                    </button>
                    <div className="flex items-start gap-4 pr-10">
                      <div className="w-16 h-16 rounded-2xl bg-white flex items-center justify-center overflow-hidden shrink-0 border border-slate-200 shadow-sm">
                        {org.logo ? (
                          <img src={org.logo} alt={org.org_name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="font-bold text-2xl text-slate-300">{org.org_name?.[0]}</span>
                        )}
                      </div>
                      <div className="pt-1">
                        <h3 className="font-bold text-lg leading-tight flex items-center gap-1.5 text-slate-900">
                          {org.org_name}
                          {org.is_verified && <CheckCircle2 className="w-4 h-4 text-[#12ccf7]" />}
                        </h3>
                        <p className="text-xs text-[#144fd9] font-semibold mt-1.5 bg-[#144fd9]/5 inline-block px-2 py-0.5 rounded-full border border-[#144fd9]/10">
                          {ORG_TYPE_LABELS[org.org_type] || org.org_type}
                        </p>
                        {org.tagline && <p className="text-sm text-slate-500 mt-2.5 line-clamp-2 leading-relaxed">{org.tagline}</p>}
                      </div>
                    </div>
                    <div className="mt-6 flex gap-2">
                      <Link to={createPageUrl("OrgProfile") + `?id=${org.id}`} className="flex-1">
                        <Button variant="outline" className="w-full bg-white border-slate-200 text-slate-700 hover:bg-slate-50 rounded-xl shadow-sm">
                          View Profile
                        </Button>
                      </Link>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-sm text-slate-700">
              {/* Location */}
              <tr className="hover:bg-slate-50/50 transition-colors">
                <td className="p-6 border-b border-r border-slate-200 font-semibold bg-slate-50/80 text-slate-900 sticky left-0 z-10 backdrop-blur-sm">Location</td>
                {orgs.map(org => (
                  <td key={org.id} className="p-6 border-b border-slate-200">
                    <div className="flex items-center gap-2">
                      <span>{org.primary_location || "—"}</span>
                      {org.remote_only && <Badge className="text-[10px] font-bold bg-emerald-50 text-emerald-700 border-emerald-200 rounded-full px-2">Remote OK</Badge>}
                    </div>
                  </td>
                ))}
              </tr>

              {/* Team Size */}
              <tr className="hover:bg-slate-50/50 transition-colors">
                <td className="p-6 border-b border-r border-slate-200 font-semibold bg-slate-50/80 text-slate-900 sticky left-0 z-10 backdrop-blur-sm">Team Size</td>
                {orgs.map(org => (
                  <td key={org.id} className="p-6 border-b border-slate-200">{org.team_size ? `${org.team_size} employees` : "—"}</td>
                ))}
              </tr>

              {/* Budget Scale */}
              <tr className="hover:bg-slate-50/50 transition-colors">
                <td className="p-6 border-b border-r border-slate-200 font-semibold bg-slate-50/80 text-slate-900 sticky left-0 z-10 backdrop-blur-sm">Budget Scale</td>
                {orgs.map(org => (
                  <td key={org.id} className="p-6 border-b border-slate-200">{org.budget_scale ? BUDGET_SCALE_LABELS[org.budget_scale] : "—"}</td>
                ))}
              </tr>

              {/* Specialties / Services */}
              <tr className="hover:bg-slate-50/50 transition-colors">
                <td className="p-6 border-b border-r border-slate-200 font-semibold bg-slate-50/80 text-slate-900 align-top sticky left-0 z-10 backdrop-blur-sm">Services &amp; Specialties</td>
                {orgs.map(org => (
                  <td key={org.id} className="p-6 border-b border-slate-200 align-top">
                    {org.tags?.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {org.tags.map(tag => (
                          <Badge key={tag} variant="outline" className="text-xs bg-white text-slate-600 border-slate-200 shadow-sm">{tag}</Badge>
                        ))}
                      </div>
                    ) : "—"}
                  </td>
                ))}
              </tr>

              {/* Geography Scope */}
              <tr className="hover:bg-slate-50/50 transition-colors">
                <td className="p-6 border-b border-r border-slate-200 font-semibold bg-slate-50/80 text-slate-900 sticky left-0 z-10 backdrop-blur-sm">Geographic Scope</td>
                {orgs.map(org => (
                  <td key={org.id} className="p-6 border-b border-slate-200 capitalize">{org.geography_scope || "—"}</td>
                ))}
              </tr>

              {/* Constituencies Served */}
              <tr className="hover:bg-slate-50/50 transition-colors">
                <td className="p-6 border-b border-r border-slate-200 font-semibold bg-slate-50/80 text-slate-900 align-top sticky left-0 z-10 backdrop-blur-sm">Constituencies Served</td>
                {orgs.map(org => (
                  <td key={org.id} className="p-6 border-b border-slate-200 align-top">
                    {org.constituencies_served?.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {org.constituencies_served.map(c => (
                          <Badge key={c} variant="outline" className="text-xs bg-white text-slate-600 border-slate-200 shadow-sm">{c}</Badge>
                        ))}
                      </div>
                    ) : "—"}
                  </td>
                ))}
              </tr>
              
              {/* Union & Diversity Status */}
              <tr className="hover:bg-slate-50/50 transition-colors">
                <td className="p-6 border-b border-r border-slate-200 font-semibold bg-slate-50/80 text-slate-900 align-top sticky left-0 z-10 backdrop-blur-sm">Union &amp; Diversity</td>
                {orgs.map(org => {
                  const items = [];
                  if (org.women_owned) items.push({ label: "Women-Owned", color: "text-[#eb00b0]" });
                  if (org.bipoc_owned) items.push({ label: "BIPOC-Owned", color: "text-[#144fd9]" });
                  if (org.values_union_friendly) items.push({ label: "Union-Friendly", color: "text-purple-600" });
                  if (org.unionized_workforce) items.push({ label: "Unionized Workforce", color: "text-purple-600" });

                  return (
                    <td key={org.id} className="p-6 border-b border-slate-200 align-top">
                      {items.length > 0 ? (
                        <div className="space-y-2">
                          {items.map(v => (
                            <div key={v.label} className="flex items-center gap-2 text-xs font-semibold">
                              <CheckCircle2 className={`w-4 h-4 ${v.color}`} />
                              <span className="text-slate-700">{v.label}</span>
                            </div>
                          ))}
                        </div>
                      ) : "—"}
                    </td>
                  );
                })}
              </tr>

              {/* Political Values */}
              <tr className="hover:bg-slate-50/50 transition-colors">
                <td className="p-6 border-b border-r border-slate-200 font-semibold bg-slate-50/80 text-slate-900 align-top sticky left-0 z-10 backdrop-blur-sm">Political Values</td>
                {orgs.map(org => {
                  const values = [];
                  if (org.values_pro_democracy) values.push({ label: "Pro-Democracy", color: "text-emerald-600" });
                  if (org.values_reproductive_freedom) values.push({ label: "Reproductive Freedom", color: "text-emerald-600" });
                  if (org.values_climate_action) values.push({ label: "Climate Action", color: "text-emerald-600" });
                  if (org.values_racial_justice) values.push({ label: "Racial Justice", color: "text-emerald-600" });
                  if (org.values_gender_equity) values.push({ label: "Gender Equity", color: "text-emerald-600" });
                  if (org.progressive_clients_only) values.push({ label: "Democratic & Progressive Clients Only", color: "text-blue-600" });

                  return (
                    <td key={org.id} className="p-6 border-b border-slate-200 align-top">
                      {values.length > 0 ? (
                        <div className="space-y-2">
                          {values.map(v => (
                            <div key={v.label} className="flex items-center gap-2 text-xs font-semibold">
                              <CheckCircle2 className={`w-4 h-4 ${v.color}`} />
                              <span className="text-slate-700">{v.label}</span>
                            </div>
                          ))}
                        </div>
                      ) : "—"}
                    </td>
                  );
                })}
              </tr>

              {/* Client History */}
              <tr className="hover:bg-slate-50/50 transition-colors">
                <td className="p-6 border-b border-r border-slate-200 font-semibold bg-slate-50/80 text-slate-900 align-top sticky left-0 z-10 backdrop-blur-sm">Client History</td>
                {orgs.map(org => {
                  const endorsements = endorsementsByOrg[org.id] || [];
                  const clients = new Set(endorsements.filter(e => e.endorser_org).map(e => e.endorser_org));
                  const projectTypes = new Set(endorsements.filter(e => e.project_type).map(e => e.project_type));
                  
                  return (
                    <td key={org.id} className="p-6 border-b border-slate-200 align-top">
                      {clients.size > 0 || projectTypes.size > 0 ? (
                        <div className="space-y-4">
                          {clients.size > 0 && (
                            <div>
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Organizations</p>
                              <div className="flex flex-wrap gap-1.5">
                                {Array.from(clients).map(client => (
                                  <Badge key={client} variant="secondary" className="text-[10px] bg-slate-100 text-slate-700 hover:bg-slate-200">{client}</Badge>
                                ))}
                              </div>
                            </div>
                          )}
                          {projectTypes.size > 0 && (
                            <div>
                              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1.5">Project Types</p>
                              <div className="flex flex-wrap gap-1.5">
                                {Array.from(projectTypes).map(pt => (
                                  <Badge key={pt} variant="outline" className="text-[10px] bg-white border-slate-200 text-slate-600 shadow-sm">{pt}</Badge>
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
              <tr className="hover:bg-slate-50/50 transition-colors">
                <td className="p-6 border-b border-r border-slate-200 font-semibold bg-slate-50/80 text-slate-900 align-top sticky left-0 z-10 backdrop-blur-sm">User Endorsements</td>
                {orgs.map(org => {
                  const endorsements = endorsementsByOrg[org.id] || [];
                  const avgRating = endorsements.filter(e => e.star_rating).length > 0
                    ? endorsements.filter(e => e.star_rating).reduce((sum, e) => sum + e.star_rating, 0) / endorsements.filter(e => e.star_rating).length
                    : null;

                  return (
                    <td key={org.id} className="p-6 border-b border-slate-200 align-top">
                      {endorsements.length > 0 ? (
                        <div className="space-y-4">
                          <div className="flex items-center gap-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                            <RatingDisplay count={endorsements.length} avgRating={avgRating} size="sm" />
                          </div>
                          <div className="space-y-3">
                            {endorsements.slice(0, 2).map((e) => (
                              <div key={e.id} className="bg-white border border-slate-200 shadow-sm p-4 rounded-xl relative">
                                {e.title && <p className="font-bold text-xs mb-2 text-slate-900 line-clamp-1 pr-6">{e.title}</p>}
                                <p className="text-xs text-slate-600 italic line-clamp-3 leading-relaxed">"{e.endorsement_text}"</p>
                                <p className="text-[10px] text-slate-400 mt-3 font-semibold tracking-wide uppercase">— {e.endorser_name}</p>
                              </div>
                            ))}
                          </div>
                          {endorsements.length > 2 && (
                            <Link to={createPageUrl("OrgProfile") + `?id=${org.id}#endorsements`} className="text-xs text-[#144fd9] hover:text-[#144fd9]/80 font-bold inline-flex items-center gap-1 group">
                              View all {endorsements.length} endorsements
                              <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                            </Link>
                          )}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 italic">No endorsements yet.</p>
                      )}
                    </td>
                  )
                })}
              </tr>

              {/* Links */}
              <tr className="hover:bg-slate-50/50 transition-colors">
                <td className="p-6 border-r border-slate-200 font-semibold bg-slate-50/80 text-slate-900 sticky left-0 z-10 backdrop-blur-sm">Links &amp; Contact</td>
                {orgs.map(org => (
                  <td key={org.id} className="p-6">
                    <div className="space-y-3">
                      {org.website && (
                        <a
                          href={org.website.startsWith("http") ? org.website : `https://${org.website}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 bg-white border border-slate-200 shadow-sm px-4 py-2 rounded-xl hover:bg-slate-50 transition-colors w-full"
                        >
                          <Globe className="w-4 h-4 text-slate-400" />
                          Visit Website
                          <ExternalLink className="w-3 h-3 text-slate-400 ml-auto" />
                        </a>
                      )}
                      {org.show_contact_email && org.contact_email && (
                        <a
                          href={`mailto:${org.contact_email}`}
                          className="inline-flex items-center gap-2 text-sm font-semibold text-[#144fd9] bg-[#144fd9]/5 border border-[#144fd9]/20 px-4 py-2 rounded-xl hover:bg-[#144fd9]/10 transition-colors w-full"
                        >
                          <Mail className="w-4 h-4" />
                          Email Contact
                        </a>
                      )}
                      {!org.website && !(org.show_contact_email && org.contact_email) && (
                        <span className="text-sm text-slate-400">—</span>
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