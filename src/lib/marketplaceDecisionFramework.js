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

const lens = (label, keywords, kind = "evidence") => ({ label, keywords, kind });

const CATEGORY_COMPARISON_LENSES = {
  "strategy-campaign-management": [
    lens("Campaign / organization fit", ["candidate", "campaign", "pac", "independent expenditure", "ballot", "advocacy"]),
    lens("Strategy & management scope", ["strategy", "management", "operations", "planning"]),
    lens("Availability", [], "availability"),
    lens("Pricing / engagement model", [], "service_pricing"),
  ],
  "communications-messaging-pr": [
    lens("Messaging & narrative", ["messaging", "framing", "narrative", "storytelling"]),
    lens("Press & earned media", ["press", "earned media", "media relations"]),
    lens("Rapid response / crisis", ["rapid response", "crisis"]),
    lens("Principal preparation", ["speech", "debate", "media training"]),
    lens("Pricing / engagement model", [], "service_pricing"),
  ],
  "creative-content-production": [
    lens("Creative formats", ["writing", "design", "photography", "video", "film", "animation", "audio", "podcast"]),
    lens("Creative direction / production", ["creative direction", "production"]),
    lens("Delivery model", ["in-house", "production", "turnaround", "revision"]),
    lens("Pricing / engagement model", [], "service_pricing"),
  ],
  "advertising-paid-media": [
    lens("Media channels", ["television", "streaming", "radio", "audio", "digital advertising", "out-of-home", "ctv"]),
    lens("Media strategy & planning", ["media strategy", "media planning"]),
    lens("Buying & placement", ["media buying", "placement", "buying"]),
    lens("Measurement", ["measurement", "analytics", "ad operations", "reporting"]),
    lens("Pricing / engagement model", [], "service_pricing"),
  ],
  "digital-social-creators-influencers": [
    lens("Digital specialty", ["digital strategy", "social media", "email", "website", "seo", "conversion"]),
    lens("Creators / influencers", ["creator", "influencer", "talent", "marketplace"]),
    lens("Content capabilities", ["content", "video", "graphics", "creative"]),
    lens("Measurement", ["analytics", "measurement", "conversion"]),
    lens("Pricing / engagement model", [], "service_pricing"),
  ],
  "direct-mail-print-merchandise": [
    lens("Political mail strategy / creative", ["political direct mail", "strategy", "creative", "copy", "design"]),
    lens("Print & production", ["printing", "print", "production"]),
    lens("Mail house / data", ["mail production", "mail house", "data", "presort", "postal"]),
    lens("Merchandise / fulfillment", ["merchandise", "promotional", "fulfillment", "e-commerce"]),
    lens("Pricing / pass-through model", [], "service_pricing"),
  ],
  fundraising: [
    lens("Fundraising specialty", ["major donor", "call time", "digital fundraising", "email fundraising", "sms", "grassroots", "direct mail fundraising", "events", "sponsorship", "foundation"]),
    lens("Donor research / prospecting", ["prospect", "research", "wealth", "donor"]),
    lens("Analytics / operations", ["analytics", "operations", "reporting", "data"]),
    lens("Pricing / fee model", [], "service_pricing"),
  ],
  "polling-public-opinion": [
    lens("Research methodology", ["polling", "survey", "qualitative", "focus group", "panel"]),
    lens("Message / creative testing", ["message testing", "creative testing", "testing"]),
    lens("Quantitative capabilities", ["polling", "survey", "panel", "quantitative"]),
    lens("Qualitative capabilities", ["qualitative", "focus group", "interview"]),
    lens("Pricing / engagement model", [], "service_pricing"),
  ],
  "research-political-intelligence": [
    lens("Opposition / self research", ["opposition", "self-research", "self research"]),
    lens("Investigative / public records", ["investigative", "public records", "records"]),
    lens("Policy / legislative research", ["policy", "legislative"]),
    lens("Monitoring / rapid response", ["monitoring", "rapid response", "fact checking"]),
    lens("Pricing / engagement model", [], "service_pricing"),
  ],
  "data-analytics-targeting": [
    lens("Data sources / voter data", ["voter data", "data enhancement", "identity resolution"]),
    lens("Targeting / modeling", ["targeting", "modeling", "model"]),
    lens("Analytics / measurement", ["analytics", "measurement", "dashboard", "business intelligence"]),
    lens("Mapping / GIS", ["mapping", "gis"]),
    lens("Integration / data engineering", ["integration", "engineering", "api", "data management"]),
  ],
  "organizing-field-voter-contact": [
    lens("Program type", ["field strategy", "organizing", "volunteer", "relational", "canvassing", "phones", "texting", "voter registration", "gotv"]),
    lens("Voter contact channels", ["canvassing", "phones", "phone", "texting", "sms", "relational"]),
    lens("Election-cycle operations", ["early vote", "vote by mail", "ballot chase", "gotv", "election day"]),
    lens("Geographic footprint", [], "geography"),
    lens("Availability", [], "availability"),
  ],
  "advocacy-public-affairs-government-relations": [
    lens("Advocacy / public affairs", ["advocacy", "public affairs"]),
    lens("Government relations / lobbying", ["government relations", "lobbying"]),
    lens("Coalitions / stakeholders", ["coalition", "stakeholder", "grasstops", "grassroots"]),
    lens("Policy / regulatory", ["policy", "regulatory", "appropriations"]),
    lens("Pricing / engagement model", [], "service_pricing"),
  ],
  "technology-software-ai": [
    lens("Primary capabilities", ["technology", "software", "crm", "data", "fundraising", "organizing", "communications", "automation", "ai"]),
    lens("Integrations / APIs", [], "integrations"),
    lens("Pricing", [], "product_pricing"),
    lens("Contract / commitment", [], "contract"),
    lens("Deployment", [], "deployment"),
    lens("Trial / demo", [], "trial_demo"),
  ],
  "talent-staffing-hr": [
    lens("Recruiting / search specialty", ["recruitment", "executive search", "search"]),
    lens("Staffing model", ["campaign staffing", "temporary", "seasonal", "freelance", "contract", "field staffing"]),
    lens("HR / workplace services", ["hr", "compensation", "benefits", "payroll", "employer of record", "workplace"]),
    lens("Geographic reach", [], "geography"),
    lens("Pricing / engagement model", [], "service_pricing"),
  ],
  "training-coaching-organizational-development": [
    lens("Training / coaching specialty", ["candidate training", "staff training", "coaching", "leadership", "facilitation"]),
    lens("Functional expertise", ["communications", "digital", "ai", "data", "organizing", "fundraising"]),
    lens("Organization / team development", ["team development", "organizational", "board development"]),
    lens("Pricing / engagement model", [], "service_pricing"),
  ],
  "legal-compliance-accounting-operations": [
    lens("Election law / compliance", ["election law", "campaign finance", "compliance", "pac", "lobbying"]),
    lens("Treasury / reporting", ["treasury", "reporting"]),
    lens("Accounting / tax", ["bookkeeping", "accounting", "tax"]),
    lens("Operations specialty", ["administration", "office", "it operations", "procurement", "contract", "logistics", "events", "advance"]),
    lens("Pricing / engagement model", [], "service_pricing"),
  ],
  "specialized-election-services": [
    lens("Election specialty", ["ballot access", "petition", "signature", "recount", "election protection", "voting rights", "redistricting", "election administration"]),
    lens("Jurisdiction / geography", [], "geography"),
    lens("Availability", [], "availability"),
    lens("Pricing / engagement model", [], "service_pricing"),
  ],
};

export const SERVICE_COMPARISON_LENSES = {
  "technology-fundraising-technology": [
    lens("Donation & payment workflow", ["donation platform", "donation", "payment processor", "payment", "fundraising"]),
    lens("Recurring giving", ["recurring giving", "recurring", "subscription donation"]),
    lens("Donor data & portability", ["donor data", "data export", "export", "api", "integration"]),
    lens("CRM & ecosystem integrations", [], "integrations"),
    lens("Fees & pricing", [], "product_pricing"),
    lens("Compliance & reporting", ["compliance", "reporting", "receipt", "fec", "disclosure"]),
    lens("Implementation & support", ["implementation", "onboarding", "support", "training", "demo"]),
    lens("Contract / commitment", [], "contract"),
  ],
  "technology-crm-technology": [
    lens("CRM / relationship management", ["crm", "contact", "relationship", "constituent"]),
    lens("Political / organizing data", ["voter data", "organizing", "campaign", "advocacy"]),
    lens("Integrations / APIs", [], "integrations"),
    lens("Automation", ["automation", "workflow", "api"]),
    lens("Pricing", [], "product_pricing"),
    lens("Contract / commitment", [], "contract"),
    lens("Trial / demo", [], "trial_demo"),
  ],
  "polling-polling": [
    lens("Polling methodology", ["polling", "methodology", "survey", "sample", "sampling"]),
    lens("Quantitative research", ["quantitative", "survey", "polling", "panel"]),
    lens("Qualitative research", ["qualitative", "focus group", "interview"]),
    lens("Message / creative testing", ["message testing", "creative testing", "testing"]),
    lens("Availability", [], "availability"),
    lens("Pricing / engagement model", [], "service_pricing"),
  ],
  "direct-mail-political-direct-mail": [
    lens("Strategy & targeting", ["strategy", "targeting", "political direct mail"]),
    lens("Creative / copy / design", ["creative", "copy", "writing", "design"]),
    lens("Print production", ["print", "printing", "production"]),
    lens("Mail house / postal", ["mail house", "mail production", "postal", "presort"]),
    lens("Data processing", ["data", "list", "processing"]),
    lens("Pricing / engagement model", [], "service_pricing"),
    lens("Availability", [], "availability"),
  ],
  "fundraising-digital-fundraising": [
    lens("Digital fundraising strategy", ["digital fundraising", "strategy"]),
    lens("Email fundraising", ["email fundraising", "email"]),
    lens("SMS / mobile fundraising", ["sms", "mobile", "text"]),
    lens("Small-dollar program", ["small-dollar", "grassroots", "donor"]),
    lens("Analytics & optimization", ["analytics", "optimization", "testing", "conversion"]),
    lens("Pricing / fee model", [], "service_pricing"),
  ],
  "organizing-field-strategy-and-organizing": [
    lens("Field strategy", ["field strategy", "organizing", "program"]),
    lens("Volunteer program", ["volunteer", "relational"]),
    lens("Canvass / phones / text", ["canvassing", "phones", "texting", "sms"]),
    lens("GOTV / ballot chase", ["gotv", "ballot chase", "early vote", "vote by mail"]),
    lens("Geographic footprint", [], "geography"),
    lens("Availability", [], "availability"),
  ],
  "talent-campaign-staffing": [
    lens("Campaign staffing", ["campaign staffing", "campaign"]),
    lens("Roles / departments covered", ["field", "finance", "communications", "digital", "data", "operations", "management"]),
    lens("Temporary / seasonal options", ["temporary", "seasonal", "contract", "freelance"]),
    lens("Geographic reach", [], "geography"),
    lens("Pricing / placement model", [], "service_pricing"),
  ],
  "legal-ops-campaign-finance-compliance": [
    lens("Campaign finance compliance", ["campaign finance", "compliance"]),
    lens("Treasury / reporting", ["treasury", "reporting", "filing"]),
    lens("Entity / committee types", ["candidate", "pac", "independent expenditure", "nonprofit", "lobbying"]),
    lens("Operations / accounting", ["accounting", "bookkeeping", "operations"]),
    lens("Pricing / engagement model", [], "service_pricing"),
    lens("Availability", [], "availability"),
  ],
  "advertising-digital-advertising": [
    lens("Digital ad channels", ["digital advertising", "social", "display", "video", "streaming", "ctv"]),
    lens("Media strategy / buying", ["media strategy", "media buying", "placement"]),
    lens("Creative / production", ["creative", "production", "video", "design"]),
    lens("Measurement / optimization", ["measurement", "analytics", "optimization", "ad operations"]),
    lens("Pricing / engagement model", [], "service_pricing"),
  ],
  "digital-website-and-web-development": [
    lens("Website strategy / design", ["website", "web design", "ux", "design"]),
    lens("Development", ["development", "web development", "cms"]),
    lens("Fundraising / CRM integrations", ["fundraising", "crm", "integration", "api"]),
    lens("SEO / conversion", ["seo", "conversion", "analytics"]),
    lens("Pricing / engagement model", [], "service_pricing"),
  ],
  "research-opposition-and-self-research": [
    lens("Opposition research", ["opposition", "oppo"]),
    lens("Self research", ["self-research", "self research"]),
    lens("Public records / investigative", ["public records", "investigative", "records"]),
    lens("Rapid response support", ["rapid response", "fact checking", "monitoring"]),
    lens("Pricing / engagement model", [], "service_pricing"),
  ],
  "training-campaign-staff-training": [
    lens("Campaign staff audience", ["campaign staff", "staff training", "campaign"]),
    lens("Functional areas", ["communications", "digital", "data", "organizing", "fundraising", "management"]),
    lens("Leadership / management", ["leadership", "management", "team"]),
    lens("Coaching / facilitation", ["coaching", "facilitation"]),
    lens("Pricing / engagement model", [], "service_pricing"),
  ],
};

export function getDecisionCriteria(categorySlug) {
  return CATEGORY_DECISION_CRITERIA[categorySlug] || DEFAULT_CRITERIA;
}

export function getComparisonLenses(serviceSlug, categorySlug) {
  return SERVICE_COMPARISON_LENSES[serviceSlug] || CATEGORY_COMPARISON_LENSES[categorySlug] || [
    lens("Relevant capabilities", []),
    lens("Availability", [], "availability"),
    lens("Pricing / engagement model", [], "service_pricing"),
  ];
}

export function marketplaceResultsUrl({ mode = "organization", category, service, q } = {}) {
  const params = new URLSearchParams({ mode });
  if (category) params.set("category", category);
  if (service) params.set("service", service);
  if (q) params.set("q", q);
  return `/democracydirectories/marketplace?${params.toString()}`;
}