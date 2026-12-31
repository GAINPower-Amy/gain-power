import React from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Building2, Flag, MapPin } from "lucide-react";
import OrgCardArtwork from "@/components/directory/OrgCardArtwork";
import ClaimOrgButton from "@/components/org/ClaimOrgButton";
import { publicList } from "@/lib/publicContent";
import { safeUrl } from "@/lib/safeUrl";
import { ORG_TYPE_LABELS, SECTOR_LABELS, getOrganizationSector } from "@/lib/organizationTaxonomy";

const labelFor = (value) =>
  value ? value.replace(/_/g, " ").replace(/^./, (letter) => letter.toUpperCase()) : "";

const Fact = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-2.5">
    <Icon className="w-4 h-4 text-black/35 mt-0.5 shrink-0" aria-hidden="true" />
    <div className="min-w-0">
      <dt className="text-[11px] font-semibold text-[#144FD9] leading-none">{label}</dt>
      <dd className="text-sm text-black/75 mt-1 leading-snug">{value}</dd>
    </div>
  </div>
);

// The panel's own header and overview: the same artwork as the card, joined to a
// black block, then a two-column summary before the profile's tabs.
export default function OrgPanelIntro({ org, user }) {
  const sector = getOrganizationSector(org);
  const issue = (org.issue_focus?.[0] && labelFor(org.issue_focus[0])) || SECTOR_LABELS[sector] || "";
  const typeLabel = ORG_TYPE_LABELS[org.org_type] || "";

  // Shares the cache entry the profile's Jobs tab uses, so this is not a second request.
  const { data: jobs = [] } = useQuery({
    queryKey: ["org-jobs", org?.id],
    queryFn: () => publicList("Job", { org_id: org?.id, status: "published" }, "-published_at", 50),
    enabled: !!org?.id,
  });

  const about = String(org.about || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/[#*>`_]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  const openJobs = jobs.slice(0, 3);
  // safeUrl drops anything that is not http(s), so an unsafe link simply is not shown.
  const links = [
    { label: "Website", href: safeUrl(org.website) },
    { label: "Schedule a call", href: safeUrl(org.scheduling_link) },
    { label: "Donate", href: safeUrl(org.donate_url) },
  ].filter((link) => link.href);

  const facts = [
    issue ? { icon: Flag, label: "Issue", value: issue } : null,
    org.primary_location ? { icon: MapPin, label: "Location", value: org.primary_location } : null,
    typeLabel ? { icon: Building2, label: "Organization type", value: typeLabel } : null,
  ].filter(Boolean);

  return (
    <div>
      <OrgCardArtwork org={org} className="h-40 sm:h-52" />

      <div className="bg-black px-4 sm:px-6 py-6">
        <div className="flex items-start gap-4">
          <div className="-mt-14 w-20 h-20 rounded-2xl border-4 border-black bg-white overflow-hidden shrink-0 flex items-center justify-center">
            {org.logo ? (
              <img src={org.logo} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="font-heading text-2xl text-black/30">{org.org_name?.[0]}</span>
            )}
          </div>
          <div className="min-w-0 pt-1">
            <h1 className="font-heading text-white text-[30px] sm:text-[46px] leading-[1.05]">
              {org.org_name}
            </h1>
            {org.tagline && (
              <p className="text-white/70 text-sm sm:text-base mt-2 leading-snug">{org.tagline}</p>
            )}
          </div>
        </div>
      </div>

      <div className="px-4 sm:px-6 py-8 grid gap-8 md:grid-cols-3">
        <div className="md:col-span-2 space-y-8">
          {about && (
            <section>
              <h2 className="font-heading text-xl text-black mb-2">What they do</h2>
              <p className="text-sm text-black/70 leading-relaxed line-clamp-6">{about}</p>
            </section>
          )}

          {openJobs.length > 0 && (
            <section>
              <h2 className="font-heading text-xl text-black mb-2">Open jobs</h2>
              <ul className="space-y-2">
                {openJobs.map((job) => (
                  <li key={job.id}>
                    <Link
                      to={`/JobDetail?id=${job.id}`}
                      className="group flex items-center justify-between gap-3 rounded-lg border border-black/10 px-4 py-2.5 hover:border-[#144FD9] transition-colors"
                    >
                      <span className="text-sm font-semibold text-black truncate">{job.title}</span>
                      <ArrowUpRight className="w-4 h-4 text-black/40 group-hover:text-[#144FD9] shrink-0" aria-hidden="true" />
                    </Link>
                  </li>
                ))}
              </ul>
              {jobs.length > openJobs.length && (
                <p className="text-xs text-black/50 mt-2">
                  {jobs.length - openJobs.length} more in Jobs below.
                </p>
              )}
            </section>
          )}

          {links.length > 0 && (
            <section>
              <h2 className="font-heading text-xl text-black mb-2">Ways to connect</h2>
              <div className="flex flex-wrap gap-2">
                {links.map((link) => (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#12CCF7] text-black text-sm font-semibold px-4 py-2 hover:bg-[#12CCF7]/90 transition-colors"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            </section>
          )}

          <ClaimOrgButton org={org} user={user} />
        </div>

        {facts.length > 0 && (
          <aside>
            <h2 className="font-heading text-xl text-black mb-3">Quick facts</h2>
            <dl className="space-y-4">
              {facts.map((fact) => (
                <Fact key={fact.label} icon={fact.icon} label={fact.label} value={fact.value} />
              ))}
            </dl>
          </aside>
        )}
      </div>
    </div>
  );
}