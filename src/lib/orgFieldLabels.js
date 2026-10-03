/**
 * Shared plain-language labels for Organization fields used across the
 * org edit form, org profile, directory filters, and org comparison tool.
 * Enum values match the Organization entity schema — UI-only, no schema changes.
 */

export const TARGET_CONSTITUENCIES_LABELS = {
  women: "Women",
  black_women: "Black Women",
  bipoc: "BIPOC",
  black_community: "Black community",
  latino_hispanic: "Latino / Hispanic",
  asian_pacific_islander: "Asian & Pacific Islander",
  native_indigenous: "Native / Indigenous",
  lgbtq: "LGBTQ+",
  youth_gen_z: "Youth / Gen Z",
  seniors: "Seniors",
  veterans: "Veterans",
  working_class: "Working Class",
  union_members: "Union members",
  rural_communities: "Rural communities",
  urban_communities: "Urban communities",
  suburban_communities: "Suburban communities",
  immigrants: "Immigrants",
  people_with_disabilities: "People with disabilities",
  faith_communities: "Faith communities",
  students: "Students",
  low_income: "Low-income",
  low_propensity_voters: "Low-propensity voters",
  small_business_owners: "Small business owners",
  general_public: "General public",
};

export const TARGET_CONSTITUENCIES_LIST = Object.entries(TARGET_CONSTITUENCIES_LABELS).map(
  ([value, label]) => ({ value, label })
);

export const labelFor = (value, labelMap) =>
  labelMap[value] || (value ? String(value).replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase()) : "");

export const ISSUE_FOCUS_LABELS = {
  multi_issue: "Multi-issue",
  voting_rights: "Voting Rights",
  reproductive_freedom: "Reproductive Freedom",
  climate_action: "Climate Action",
  racial_justice: "Racial Justice",
  immigration: "Immigration",
  labor_workers_rights: "Labor & Workers' Rights",
  housing: "Housing",
  healthcare: "Healthcare",
  lgbtq_rights: "LGBTQ+ Rights",
  democracy_reform: "Democracy Reform",
  campaign_finance: "Campaign Finance",
  criminal_justice: "Criminal Justice",
  education: "Education",
  economic_justice: "Economic Justice",
  gun_violence_prevention: "Gun Violence Prevention",
  foreign_policy: "Foreign Policy",
  technology_ai_privacy: "Technology, AI & Privacy",
  rural_agriculture: "Rural & Agriculture",
  disability_rights: "Disability Rights",
  youth_children_families: "Youth, Children & Families",
  other: "Other",
};

export const PROGRAM_TACTIC_LABELS = {
  field_organizing: "Field Organizing",
  digital_advocacy: "Digital Advocacy",
  legal_litigation: "Legal / Litigation",
  policy_research: "Policy & Research",
  communications_pr: "Communications & PR",
  voter_registration: "Voter Registration",
  voter_education: "Voter Education",
  gotv: "GOTV",
  persuasion: "Persuasion",
  election_protection: "Election Protection",
  canvassing: "Canvassing",
  phone_banking: "Phone Banking",
  texting_p2p: "Texting (P2P)",
  relational_organizing: "Relational Organizing",
  training_coaching: "Training & Coaching",
  direct_mail: "Direct Mail",
  paid_media: "Paid Media",
  tv_streaming_ads: "TV & Streaming Ads",
  digital_ads: "Digital Ads",
  radio_audio: "Radio / Audio",
  data_analytics: "Data & Analytics",
  fundraising: "Fundraising",
  coalition_building: "Coalition Building",
  community_organizing: "Community Organizing",
  electoral: "Electoral Campaigns",
  ballot_measure_campaigns: "Ballot Measure Campaigns",
  public_opinion_research: "Public Opinion Research",
  lobbying: "Lobbying",
  advocacy: "Advocacy",
  grantmaking: "Grantmaking",
  philanthropy: "Philanthropy / Funding",
  education: "Education",
  journalism: "Journalism",
  publishing: "Publishing",
  public_administration: "Public Administration",
  other: "Other",
};

export const ORG_VALUES_LABELS = {
  women_led: "Women-led",
  bipoc_led: "BIPOC-led",
  lgbtq_led: "LGBTQ+-led",
  union_shop: "Union shop",
  worker_owned: "Worker-owned",
  immigrant_led: "Immigrant-led",
  youth_led: "Youth-led",
  faith_based: "Faith-based",
  secular: "Secular",
  intersectional: "Intersectional",
  grassroots: "Grassroots",
  nonpartisan_501c3: "Nonpartisan 501(c)(3)",
};

export const LEGAL_STRUCTURE_LABELS = {
  "501c3": "501(c)(3)",
  "501c4": "501(c)(4)",
  "501c5": "501(c)(5)",
  "501c6": "501(c)(6)",
  federal_superpac: "Super PAC",
  federal_pac: "Federal PAC",
  hybrid_pac: "Hybrid PAC",
  state_pac: "State PAC",
  "527": "527",
  fiscally_sponsored_project: "Fiscally Sponsored Project",
  association: "Association",
  other_nonprofit: "Other Nonprofit",
  for_profit: "For-Profit",
  government_entity: "Government Entity",
  llc: "LLC",
  corporation: "Corporation",
  sole_proprietorship: "Sole Proprietorship",
  unincorporated: "Unincorporated Group",
  other: "Other",
};

export const HIRING_STATUS_LABELS = {
  actively_hiring: "Actively hiring",
  occasionally_hiring: "Occasionally hiring",
  not_hiring: "Not hiring",
  unknown: "Unknown",
};

export const TEAM_SIZE_LABELS = {
  solo: "Solo",
  small: "Small (2–10)",
  medium: "Medium (11–25)",
  large: "Large (26+)",
};

export const GEOGRAPHY_SCOPE_LABELS = {
  national: "National",
  multi_state: "Multi-state",
  regional: "Regional",
  state: "State",
  district: "District",
  county: "County",
  city: "City",
  local: "Local",
  international: "International",
};

export const CURRENTLY_SEEKING_LABELS = {
  staff: "Staff",
  volunteers: "Volunteers",
  donors_funders: "Donors / Funders",
  coalition_partners: "Coalition partners",
  vendors_consultants: "Vendors / Consultants",
  board_members: "Board members",
};