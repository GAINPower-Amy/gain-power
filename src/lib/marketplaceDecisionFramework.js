export const MARKETPLACE_INTENTS = [
  { label: "Raise money online", category: "fundraising", service: "fundraising-digital-fundraising", mode: "organization" },
  { label: "Choose a fundraising platform", category: "technology-software-ai", service: "technology-fundraising-technology", mode: "technology_product" },
  { label: "Find a pollster", category: "polling-public-opinion", service: "polling-polling", mode: "organization" },
  { label: "Run a direct mail program", category: "direct-mail-print-merchandise", service: "direct-mail-political-direct-mail", mode: "organization" },
  { label: "Build a field program", category: "organizing-field-voter-contact", service: "organizing-field-strategy-and-organizing", mode: "organization" },
  { label: "Hire campaign staff", category: "talent-staffing-hr", service: "talent-campaign-staffing", mode: "organization" },
  { label: "Get compliance help", category: "legal-compliance-accounting-operations", service: "legal-ops-campaign-finance-compliance", mode: "organization" },
  { label: "Find a CRM", category: "technology-software-ai", service: "technology-crm-technology", mode: "technology_product" },
  { label: "Run digital ads", category: "advertising-paid-media", service: "advertising-digital-advertising", mode: "organization" },
  { label: "Build a campaign website", category: "digital-social-creators-influencers", service: "digital-website-and-web-development", mode: "organization" },
  { label: "Do opposition research", category: "research-political-intelligence", service: "research-opposition-and-self-research", mode: "organization" },
  { label: "Train my team", category: "training-coaching-organizational-development", service: "training-campaign-staff-training", mode: "organization" },
];

const DEFAULT_CRITERIA = [
  "Relevant experience with work like yours",
  "Political and organizational fit",
  "Availability and delivery capacity",
  "Geography and client-type experience",
  "Pricing and engagement model",
  "Recommendations, repeat relationships and references",
];

export const CATEGORY_DECISION_CRITERIA = {
  "strategy-campaign-management": ["Type and level of campaign experience", "Strategic role versus execution role", "Candidate, IE/PAC or ballot-measure experience", "Team structure and senior attention", "Cycle availability", "Relevant recommendations and repeat clients"],
  "communications-messaging-pr": ["Messaging and communications specialty", "Earned media and rapid-response capacity", "Principal/candidate preparation experience", "Crisis communications experience", "Client and race type", "Relevant work examples and recommendations"],
  "creative-content-production": ["Creative specialty and formats", "In-house versus subcontracted production", "Turnaround time and revision model", "Rights and ownership of creative", "Political creative experience", "Portfolio and client recommendations"],
  "advertising-paid-media": ["Channels managed", "Media strategy versus buying capabilities", "Minimum spend or engagement size", "Measurement and reporting", "Political inventory/compliance experience", "Relevant campaign experience"],
  "digital-social-creators-influencers": ["Digital specialty", "Organic versus paid capabilities", "Creator/influencer network and management", "Platform expertise", "Content and measurement workflow", "Political client experience"],
  "direct-mail-print-merchandise": ["Strategy/creative versus production-only", "Union printing or labor standards", "Production capacity and turnaround", "Mail-house/data capabilities", "Pricing and pass-through costs", "Geographic and political experience"],
  fundraising: ["Fundraising channel and specialty", "Campaign/nonprofit/PAC client fit", "Fee or commission model", "Data ownership and portability", "Donor experience and stewardship", "Track record with comparable goals"],
  "polling-public-opinion": ["Methodology and research approach", "Electorate or audience specialty", "Qualitative versus quantitative capabilities", "Sampling and panel approach", "Turnaround and interpretation support", "Relevant race/issue experience"],
  "research-political-intelligence": ["Research specialty", "Public-records and investigative capacity", "Rapid-response capability", "Confidentiality and security practices", "Deliverable format", "Relevant political experience"],
  "data-analytics-targeting": ["Data sources and coverage", "Modeling/targeting methodology", "Integration and export options", "Update frequency", "Privacy/security approach", "Political use cases and references"],
  "organizing-field-voter-contact": ["Program type and scale", "Staffing versus technology versus managed service", "Geographic footprint", "Quality-control model", "Reporting and data integration", "Labor practices and political experience"],
  "advocacy-public-affairs-government-relations": ["Issue and jurisdiction expertise", "Lobbying versus grassroots/grasstops capabilities", "Coalition and stakeholder experience", "Regulatory/legislative specialty", "Conflict policies", "Relevant client experience"],
  "technology-software-ai": ["Primary use case", "Pricing and contract model", "Data ownership/export", "Integrations and APIs", "Security/privacy and AI practices", "Implementation, support and political fit"],
  "talent-staffing-hr": ["Roles and seniority covered", "Permanent versus temporary staffing", "Political specialization", "Screening and placement process", "Fees and guarantees", "Geographic reach and speed"],
  "training-coaching-organizational-development": ["Audience and learning objective", "Training format", "Facilitator/practitioner experience", "Customization level", "Materials and follow-up support", "Relevant organizational experience"],
  "legal-compliance-accounting-operations": ["Jurisdiction and entity expertise", "Scope of services", "Responsiveness and deadline coverage", "Technology/reporting workflow", "Fee model", "Political/nonprofit client experience"],
  "specialized-election-services": ["Election-service specialty", "State/jurisdiction experience", "Scale and surge capacity", "Legal/compliance coordination", "Timeline and field operations", "Comparable election experience"],
};

export function getDecisionCriteria(categorySlug) {
  return CATEGORY_DECISION_CRITERIA[categorySlug] || DEFAULT_CRITERIA;
}

export function marketplaceResultsUrl({ mode = "organization", category, service, q } = {}) {
  const params = new URLSearchParams({ mode });
  if (category) params.set("category", category);
  if (service) params.set("service", service);
  if (q) params.set("q", q);
  return `/ServicesHub?${params.toString()}`;
}
