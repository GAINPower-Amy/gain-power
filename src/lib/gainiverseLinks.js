// Shared GAIN Power network copy + link destinations.
// Used by the About page and the shared footer so they never drift.

export const CREATOR = {
  name: "Amy Pritchard",
  url: "https://amypritchard.com/",
};

export const GAIN_POWER_URL = "https://gainpower.org/";
export const AMPLIFY_POWER_URL = "https://amplifypower.org/";

// Compact one-line credit used in the footer and About page.
// Names are linked at render time.
export const FOOTER_CREDIT = {
  segments: [
    { text: "Created by ", plain: true },
    { text: "Amy Pritchard", url: CREATOR.url },
    { text: ", founder of ", plain: true },
    { text: "GAIN Power", url: GAIN_POWER_URL },
    { text: " and ", plain: true },
    { text: "Amplify Power", url: AMPLIFY_POWER_URL },
    { text: ". Made possible by our sponsors, members, donors, partners, contributors, and users. Together, we support the people who power democracy.", plain: true },
  ],
};

// The GAINiverse — connected organizations, programs, and tools.
export const GAINIVERSE_LINKS = [
  { name: "GAIN Plan", desc: "Our dynamic prospectus", url: "https://gainplan.org/" },
  { name: "GAIN Power", desc: "Career platform, community, and marketplace", url: "https://gainpower.org/" },
  { name: "GAINPower.org", desc: "Organization and program information", url: "https://gainpower.org/" },
  { name: "Career Center", desc: "Jobs for talent and hiring for employers", url: "https://careercenter.gainpower.org/" },
  { name: "GAIN ATS", desc: "Hiring tools and executive search", url: "https://gainats.com/" },
  { name: "RootsCamp", desc: "Gatherings, events, and shared learning", url: "https://rootscamp.app/" },
  { name: "Democracy University", desc: "Training and practical resources", url: "https://democracy.university/" },
  { name: "Powerful IDEA Awards", desc: "Recognizing impact on democracy, elections, and advocacy", url: "https://powerfulidea.org/" },
  { name: "Democrats.app", desc: "Understanding and working for the Democratic Party", url: "https://democrats.app/" },
  { name: "Democracy.media", desc: "Progressive reporters, influencers, and media connections", url: "https://democracy.media/" },
  { name: "LaborUnions.org", desc: "Labor organizations, people, careers, and resources", url: "https://laborunions.org/" },
  { name: "Global GAIN", desc: "Inclusive leadership and global democracy work", url: "https://globalgain.org/" },
  { name: "Women GAIN", desc: "Women's leadership and gender equality", url: "https://womengain.org/" },
  { name: "Amplify Power", desc: "Political consulting, strategy, and communications", url: "https://amplifypower.org/" },
  { name: "Amy Pritchard", desc: "Meet the creator and explore her work", url: "https://amypritchard.com/" },
];

// Newsletters and publications — kept separate from the platform links.
export const NEWSLETTER_LINKS = [
  { name: "Democracy and the GAINiverse", url: "https://amypritchard.substack.com/" },
  { name: "GAIN Power", url: "https://gainpower.substack.com/" },
  { name: "Consultant Class", url: "https://consultantclass.substack.com/" },
  { name: "Democracy University", url: "https://democracyuniversity.substack.com/" },
  { name: "RootsCamp", url: "https://www.rootscamp.com/" },
  { name: "Jobs That Are Left", url: "https://www.jobsthatareleft.org/" },
  { name: "Democracy Ikigai on LinkedIn", url: "https://www.linkedin.com/newsletters/democracy-ikigai-7393878944023932928/" },
];

// Additional ways to participate.
export const PARTICIPATION_LINKS = [
  { name: "Jobs That Are Left Google Group", url: "https://groups.google.com/g/jobsthatareleft" },
  { name: "GAIN Power Survey", url: "https://survey.gainpower.org/" },
  { name: "Amy Pritchard on LinkedIn", url: "https://www.linkedin.com/in/amypritchard/" },
];

// GAIN Power social channels (this app's channels).
export const GAIN_POWER_SOCIAL = [
  { name: "Bluesky", url: "https://bsky.app/profile/gainpower.bsky.social" },
  { name: "Facebook", url: "https://www.facebook.com/GAINPOWERORG" },
  { name: "Instagram", url: "https://www.instagram.com/gainpowerorg" },
  { name: "LinkedIn", url: "https://www.linkedin.com/company/gainpower" },
  { name: "TikTok", url: "https://www.tiktok.com/@gainpowerorg" },
  { name: "X", url: "https://x.com/GAINPOWERORG" },
  { name: "YouTube", url: "https://www.youtube.com/@gainpower" },
];