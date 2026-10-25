// Shared Organization taxonomy. Existing type IDs remain valid for migration compatibility.
export const SECTOR_LABELS = {
  government: "Government & Public Institutions",
  political: "Political Parties, Candidates & Committees",
  nonprofit: "Nonprofits",
  business: "Businesses, Consultants & Vendors",
  media: "Media",
};
export const SECTOR_DESCRIPTIONS = {
  government: "Official offices, legislative bodies, agencies, courts, election authorities, and public institutions.",
  political: "Political parties, party committees, candidates, campaigns, PACs, and electoral organizations.",
  nonprofit: "Advocacy groups, NGOs, labor unions, foundations, education and research institutions, community groups, and faith organizations.",
  business: "Consulting firms, freelancers, technology companies, and other businesses and vendors.",
  media: "News outlets, journalism organizations, publishers, independent media, and creator enterprises.",
};
export const SECTOR_PATHS = {
  government: "/democracydirectories/government", political: "/democracydirectories/political",
  nonprofit: "/democracydirectories/nonprofits", business: "/democracydirectories/marketplace", media: "/DirectoryMedia",
};
const definitions = [
  ["government_office", "Official Government Office", ["government"]],
  ["legislative_body", "Legislative Body", ["government"]],
  ["government_caucus", "Official Legislative Caucus", ["government"]],
  ["government_agency", "Government Agency / Public Authority", ["government"]],
  ["court", "Court / Judicial Institution", ["government"]],
  ["election_authority", "Election Administration Authority", ["government"]],
  ["public_institution", "Public Institution", ["government"]],
  ["party_committee", "Political Party / Party Committee", ["political"]],
  ["legislative_campaign_caucus", "Legislative Campaign Caucus", ["political"]],
  ["candidate_campaign", "Candidate Campaign", ["political"]],
  ["ballot_measure", "Ballot Measure Campaign", ["political"]],
  ["pac_super_pac", "PAC / Super PAC / Political Committee", ["political"]],
  ["electoral_organization", "Other Electoral Organization", ["political"]],
  ["nonprofit_advocacy", "Nonprofit / Advocacy Organization", ["nonprofit"]],
  ["labor_union", "Union / Worker Organization", ["nonprofit"]],
  ["foundation", "Foundation / Philanthropic Organization", ["nonprofit"]],
  ["donor_network", "Charitable Donor Network / Collaborative", ["nonprofit"]],
  ["community_organization", "Community / Grassroots Organization", ["nonprofit"]],
  ["faith_organization", "Faith Organization", ["nonprofit"]],
  ["professional_association", "Professional / Membership Association", ["nonprofit"]],
  ["ngo", "NGO / International Nonprofit", ["nonprofit"]],
  ["coalition_table", "Coalition / Table", ["nonprofit"]],
  ["voter_education_registration", "Voting / Civic Engagement Organization", ["nonprofit"]],
  ["academic_institute", "Academic / Educational Institution", ["nonprofit", "government", "business"]],
  ["research_institute", "Research Institute / Think Tank", ["nonprofit", "government", "business"]],
  ["training_coaching", "Training / Leadership Organization", ["nonprofit", "business", "government"]],
  ["political_consulting", "Consulting Firm / Agency", ["business"]],
  ["freelancer", "Individual Consultancy / Freelancer", ["business"]],
  ["tech_data_vendor", "Technology Company / Platform", ["business"]],
  ["creative_media_vendor", "Creative / Media Services Company", ["business"]],
  ["legal_compliance_accounting", "Legal / Compliance / Accounting Firm", ["business"]],
  ["fundraising_vendor", "Fundraising Firm / Consultancy", ["business"]],
  ["field_organizing_vendor", "Field / Organizing Firm", ["business"]],
  ["service_vendor", "Other Service / Product Vendor", ["business"]],
  ["other_business", "Other Business", ["business"]],
  ["news_outlet", "News Outlet / Journalism Organization", ["media"]],
  ["broadcaster", "Broadcasting / Public Media Organization", ["media"]],
  ["publisher", "Publisher", ["media"]],
  ["independent_media", "Independent Media / Newsletter / Podcast", ["media"]],
  ["creator_enterprise", "Media / Cultural Creator Enterprise", ["media"]],
  ["other", "Other / Needs Classification", Object.keys(SECTOR_LABELS)],
];
export const ORG_TYPES = definitions.map(([value, label, sectors]) => ({ value, label, sectors }));
export const ORG_TYPE_LABELS = Object.fromEntries(ORG_TYPES.map(t => [t.value, t.label]));
export const orgTypesForSector = sector => ORG_TYPES.filter(t => t.sectors.includes(sector));
export const isValidSectorType = (sector, type) => ORG_TYPES.some(t => t.value === type && t.sectors.includes(sector));
export const NONPROFIT_LEGAL_TYPES = ["501c3", "501c4", "501c5", "501c6", "fiscally_sponsored_project", "association", "other_nonprofit"];
export const POLITICAL_LEGAL_TYPES = ["federal_superpac", "federal_pac", "hybrid_pac", "state_pac", "527"];
// Media is a discovery sector: ownership/tax status stays in legal_structure.
// Creative/media services vendors remain Business; they are not news outlets.
export function getOrganizationSector(org = {}) {
  if (SECTOR_LABELS[org.sector]) return org.sector;
  const type = ORG_TYPES.find(t => t.value === org.org_type);
  if (type && type.value !== "other" && type.sectors.length === 1) return type.sectors[0];
  if (org.legal_structure === "government_entity") return "government";
  if (POLITICAL_LEGAL_TYPES.includes(org.legal_structure)) return "political";
  if (NONPROFIT_LEGAL_TYPES.includes(org.legal_structure)) return "nonprofit";
  if (["for_profit", "llc", "corporation", "sole_proprietorship"].includes(org.legal_structure)) return "business";
  // Retain the previous directory placement of legacy academic/training records.
  // Editors can choose public/nonprofit/commercial ownership explicitly.
  if (org.org_type === "academic_institute" || org.org_type === "research_institute") return "nonprofit";
  if (org.org_type === "training_coaching" || (org.org_type === "other" && org.join_marketplace)) return "business";
  return "";
}
export function sectorQuery(sector) {
  const types = orgTypesForSector(sector).filter(t => t.value !== "other").map(t => t.value);
  const legal = sector === "nonprofit" ? NONPROFIT_LEGAL_TYPES :
    sector === "political" ? POLITICAL_LEGAL_TYPES :
    sector === "government" ? ["government_entity"] :
    sector === "business" ? ["for_profit", "llc", "corporation", "sole_proprietorship"] : [];
  return { $or: [{ sector }, { $and: [
    { $or: [{ sector: { $exists: false } }, { sector: null }, { sector: "" }] },
    { $or: [{ org_type: { $in: types } }, ...(legal.length ? [{ legal_structure: { $in: legal } }] : []),
      ...(sector === "business" ? [{ org_type: "other", join_marketplace: true }] : [])] },
  ] }] };
}

export function needsTaxonomyReview(org = {}) {
  const sector = getOrganizationSector(org);
  if (!sector || !isValidSectorType(sector, org.org_type) || org.org_type === "other") return true;
  if (!org.sector && ["academic_institute", "research_institute", "training_coaching"].includes(org.org_type)) return true;
  return sector === "political" && (org.categories || []).some(c => ["Government", "Government Agency", "Legislative Office"].includes(c));
}