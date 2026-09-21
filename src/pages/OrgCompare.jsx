import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Building2, MapPin, Scale } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import {
  TARGET_CONSTITUENCIES_LABELS,
  ISSUE_FOCUS_LABELS,
  PROGRAM_TACTIC_LABELS,
  ORG_VALUES_LABELS,
  LEGAL_STRUCTURE_LABELS,
  HIRING_STATUS_LABELS,
  TEAM_SIZE_LABELS,
  GEOGRAPHY_SCOPE_LABELS,
  CURRENTLY_SEEKING_LABELS,
  labelFor,
} from "@/lib/orgFieldLabels";

const ORG_TYPE_LABELS = {
  political_consulting: "Consulting Firm / Agency",
  tech_data_vendor: "Technology Company / Platform",
  creative_media_vendor: "Creative / Media Company",
  legal_compliance_accounting: "Legal / Compliance / Accounting Firm",
  fundraising_vendor: "Fundraising Firm / Consultancy",
  field_organizing_vendor: "Field / Organizing Firm",
  training_coaching: "Training / Leadership Organization",
  nonprofit_advocacy: "Nonprofit / Advocacy",
  party_committee: "Party / Party Committee",
  pac_super_pac: "PAC / Super PAC",
  voter_education_registration: "Voting / Civic Engagement Organization",
  labor_union: "Labor Organization",
  candidate_campaign: "Candidate Campaign",
  ballot_measure: "Ballot Measure Campaign",
  coalition_table: "Coalition / Table",
  academic_institute: "Academic Institute",
  other: "Other Organization",
};

const unique = (items) => [...new Set((Array.isArray(items) ? items : []).filter(Boolean))];
const formatList = (items, empty = "—", limit = 8) => {
  const values = unique(items);
  if (!values.length) return empty;
  return values.slice(0, limit).join(", ") + (values.length > limit ? "…" : "");
};

const mapLabels = (values, labelMap) =>
  unique(values).map((v) => labelFor(v, labelMap));

export default function OrgCompare() {
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const ids = useMemo(
    () => params.get("ids")?.split(",").map((id) => id.trim()).filter(Boolean).slice(0, 4) || [],
    [params]
  );

  const { data: orgs = [], isLoading } = useQuery({
    queryKey: ["org-compare", ids.join("|")],
    queryFn: async () => {
      if (!ids.length) return [];
      const fetched = await base44.entities.Organization.filter({ id: { $in: ids }, status: "approved" }, null, 10);
      const byId = new Map(fetched.map((o) => [o.id, o]));
      return ids.map((id) => byId.get(id)).filter(Boolean);
    },
    enabled: ids.length > 0,
  });

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-black/40">
        Loading comparison…
      </div>
    );
  }

  if (ids.length < 2) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <Scale className="w-12 h-12 text-black/10 mx-auto mb-4" />
        <h1 className="text-2xl font-bold">Choose at least two organizations to compare.</h1>
        <p className="text-black/50 mt-2">
          Select up to 4 organizations from the directory and compare them side by side.
        </p>
        <Link to="/DirectoryNonprofits">
          <Button className="mt-5 rounded-full">Back to Directory</Button>
        </Link>
      </div>
    );
  }

  if (orgs.length < 2) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <Building2 className="w-12 h-12 text-black/10 mx-auto mb-4" />
        <h1 className="text-2xl font-bold">Some organizations could not be loaded.</h1>
        <p className="text-black/50 mt-2">
          One or more selected organizations are no longer publicly listed. Try selecting different organizations.
        </p>
        <Link to="/DirectoryNonprofits">
          <Button className="mt-5 rounded-full">Back to Directory</Button>
        </Link>
      </div>
    );
  }

  const rowDefs = [
    {
      label: "Tactics & Programs",
      hasData: (list) => list.some((o) => Array.isArray(o.program_tactic_focus) && o.program_tactic_focus.length > 0),
      render: (org) => formatList(mapLabels(org.program_tactic_focus, PROGRAM_TACTIC_LABELS)),
    },
    {
      label: "Issues",
      hasData: (list) => list.some((o) => Array.isArray(o.issue_focus) && o.issue_focus.length > 0),
      render: (org) => formatList(mapLabels(org.issue_focus, ISSUE_FOCUS_LABELS)),
    },
    {
      label: "Communities Served",
      hasData: (list) => list.some((o) => Array.isArray(o.target_constituencies) && o.target_constituencies.length > 0),
      render: (org) => formatList(mapLabels(org.target_constituencies, TARGET_CONSTITUENCIES_LABELS)),
    },
    {
      label: "Geography",
      hasData: (list) =>
        list.some((o) => o.geography_scope || (Array.isArray(o.states_served) && o.states_served.length > 0) || o.primary_location),
      render: (org) => {
        const parts = [];
        if (org.geography_scope) parts.push(labelFor(org.geography_scope, GEOGRAPHY_SCOPE_LABELS));
        if (Array.isArray(org.states_served) && org.states_served.length > 0) {
          parts.push(formatList(org.states_served, "", 6));
        }
        if (org.primary_location && !org.geography_scope) parts.push(org.primary_location);
        return parts.length ? parts.join(" · ") : "—";
      },
    },
    {
      label: "Hiring Status",
      hasData: (list) => list.some((o) => o.hiring_status && o.hiring_status !== "unknown"),
      render: (org) =>
        org.hiring_status && org.hiring_status !== "unknown"
          ? labelFor(org.hiring_status, HIRING_STATUS_LABELS)
          : "—",
    },
    {
      label: "Currently Seeking",
      hasData: (list) => list.some((o) => Array.isArray(o.currently_seeking) && o.currently_seeking.length > 0),
      render: (org) => formatList(mapLabels(org.currently_seeking, CURRENTLY_SEEKING_LABELS)),
    },
    {
      label: "Team Size",
      hasData: (list) => list.some((o) => o.team_size),
      render: (org) => (org.team_size ? labelFor(org.team_size, TEAM_SIZE_LABELS) : "—"),
    },
    {
      label: "Unionized Workforce",
      hasData: (list) => list.some((o) => o.unionized_workforce),
      render: (org) => (org.unionized_workforce ? "Yes" : "—"),
    },
    {
      label: "Legal Structure",
      hasData: (list) => list.some((o) => o.legal_structure),
      render: (org) => (org.legal_structure ? labelFor(org.legal_structure, LEGAL_STRUCTURE_LABELS) : "—"),
    },
    {
      label: "Org Values",
      hasData: (list) => list.some((o) => Array.isArray(o.org_values) && o.org_values.length > 0),
      render: (org) => formatList(mapLabels(org.org_values, ORG_VALUES_LABELS)),
    },
    {
      label: "Founding Year",
      hasData: (list) => list.some((o) => o.founding_year),
      render: (org) => org.founding_year || "—",
    },
    {
      label: "Transparency",
      hasData: (list) => list.some((o) => o.reports_metrics_publicly || o.annual_report_url),
      render: (org) => {
        const reports = org.reports_metrics_publicly;
        const url = org.annual_report_url;
        if (reports && url) {
          return (
            <span>
              Publishes metrics ·{" "}
              <a
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#144fd9] hover:underline font-medium"
              >
                Annual report
              </a>
            </span>
          );
        }
        if (reports) return "Publishes metrics";
        if (url) {
          return (
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#144fd9] hover:underline font-medium"
            >
              Annual report
            </a>
          );
        }
        return "—";
      },
    },
  ];

  const rows = rowDefs.filter((row) => row.hasData(orgs));

  return (
    <div className="min-h-screen bg-[#f7f4ef]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <Link to="/DirectoryNonprofits" className="inline-flex items-center gap-2 text-sm text-black/50 hover:text-black">
          <ArrowLeft className="w-4 h-4" /> Back to Directory
        </Link>
        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#144fd9]">
            GAIN Directory · Organization comparison
          </p>
          <h1 className="text-3xl md:text-5xl font-black mt-2">Compare Organizations</h1>
          <p className="text-black/50 mt-2 max-w-3xl">
            Compare up to 4 movement, advocacy, PAC, labor, and campaign organizations side by side on
            tactics, issues, communities served, geography, hiring, and transparency. Missing information
            is neutral and shown as <span className="font-semibold">—</span>; an incomplete profile never
            means a lower-quality organization. This comparison is not a GAIN endorsement or quality score.
          </p>
        </div>

        <div className="mt-6 overflow-x-auto rounded-2xl border border-[#ded8cf] bg-white shadow-sm">
          <table className="w-full min-w-[900px] border-collapse">
            <thead>
              <tr>
                <th className="w-48 p-4 text-left text-xs uppercase tracking-wider text-black/40 border-b border-r border-black/5">
                  Compare
                </th>
                {orgs.map((org) => (
                  <th
                    key={org.id}
                    className="min-w-[220px] p-5 text-left align-top border-b border-r last:border-r-0 border-black/5"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-xl border bg-white overflow-hidden flex items-center justify-center shrink-0">
                        {org.logo ? (
                          <img src={org.logo} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <Building2 className="w-5 h-5 text-black/20" />
                        )}
                      </div>
                      <div>
                        <Link to={`/org/${org.slug || org.id}`} className="font-bold text-lg hover:underline">
                          {org.org_name}
                        </Link>
                        {org.org_type && (
                          <p className="text-xs text-black/45 mt-1">{ORG_TYPE_LABELS[org.org_type] || org.org_type}</p>
                        )}
                        {org.primary_location && (
                          <p className="text-xs text-black/45 mt-0.5 inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {org.primary_location}
                          </p>
                        )}
                      </div>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.label}>
                  <th className="p-4 text-left align-top text-sm font-semibold text-black/55 bg-[#fbf8f3] border-r border-b border-black/5">
                    {row.label}
                  </th>
                  {orgs.map((org) => (
                    <td
                      key={org.id}
                      className="p-4 align-top text-sm text-black/70 border-r last:border-r-0 border-b border-black/5"
                    >
                      {row.render(org)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}