// Static, non-entity pages and program landing pages that should be discoverable
// via the global search. Matched client-side against title + keywords.
// Image is optional; omitted falls back to the category icon.

export const SITE_PAGES = [
  {
    id: 'program-mpx',
    title: 'MPX Employer Services',
    subtitle: 'Payroll, benefits & HR for campaigns — GAIN members get 10% off',
    url: '/ProgramMPX',
    keywords: ['mpx', 'mxp', 'employer services', 'payroll', 'benefits', 'hr'],
  },
  {
    id: 'program-rootscamp',
    title: 'RootsCamp',
    subtitle: 'GAIN Power unconference for progressive organizers',
    url: '/rootscamp',
    keywords: ['rootscamp', 'roots camp', 'unconference', 'organizers'],
  },
  {
    id: 'program-career-fairs',
    title: 'Career Fairs',
    subtitle: 'Connect with campaigns and orgs hiring now',
    url: '/career-fairs',
    keywords: ['career fair', 'career fairs', 'job fair'],
  },
  {
    id: 'talent-in-transition',
    title: 'Talent in Transition',
    subtitle: 'Support for campaign staff between roles',
    url: '/talent-in-transition',
    keywords: ['talent in transition', 'transition', 'between jobs'],
  },
  {
    id: 'become-advisor',
    title: 'Become an Advisor',
    subtitle: 'Opt in to advise, train, or speak with the GAIN community',
    url: '/BecomeAdvisor',
    keywords: ['become an advisor', 'advisor', 'advising', 'coach', 'mentor'],
  },
  {
    id: 'talent-taskforce',
    title: 'Talent Taskforce',
    subtitle: 'Vetted members available for advice, training & media',
    url: '/talent-taskforce',
    keywords: ['talent taskforce', 'taskforce', 'advisors', 'trainers', 'speakers'],
  },
  {
    id: 'office-hours',
    title: 'Office Hours',
    subtitle: 'Open advising hours with GAIN advisors',
    url: '/OfficeHours',
    keywords: ['office hours', 'advising hours'],
  },
  {
    id: 'services-hub',
    title: 'Services Marketplace',
    subtitle: 'Browse vetted consultants, vendors & firms',
    url: '/democracydirectories/marketplace',
    keywords: ['services marketplace', 'marketplace', 'consultants', 'vendors', 'firms'],
  },
  {
    id: 'standard-solicitations',
    title: 'GAIN Standard RFPs',
    subtitle: 'Standard solicitations and RFPs',
    url: '/standard-solicitations',
    keywords: ['rfp', 'rfps', 'solicitation', 'standard', 'procurement'],
  },
  {
    id: 'pricing',
    title: 'Pricing & Plans',
    subtitle: 'Membership and job posting plans',
    url: '/pricing',
    keywords: ['pricing', 'plans', 'membership', 'cost', 'upgrade'],
  },
  {
    id: 'rate-sheet',
    title: 'Rate Sheet',
    subtitle: 'Job posting and feature pricing',
    url: '/RateSheet',
    keywords: ['rate sheet', 'rates', 'pricing'],
  },
  {
    id: 'why-list-your-org',
    title: 'Why List Your Org',
    subtitle: 'Benefits of an organization profile on GAIN',
    url: '/why-list-your-org',
    keywords: ['why list', 'list your org', 'organization profile'],
  },
  {
    id: 'advertise',
    title: 'Advertise on GAIN',
    subtitle: 'Promote your org across the GAIN network',
    url: '/AdvertiseWithGAIN',
    keywords: ['advertise', 'advertising', 'ads', 'promotion', 'promote'],
  },
];

// Returns matching pages for a query (case-insensitive substring on title or keywords).
export function searchSitePages(q) {
  const term = (q || '').trim().toLowerCase();
  if (term.length < 2) return [];
  return SITE_PAGES.filter((p) => {
    if (p.title.toLowerCase().includes(term)) return true;
    return (p.keywords || []).some((k) => k.toLowerCase().includes(term));
  }).map((p) => ({
    id: p.id,
    title: p.title,
    subtitle: p.subtitle,
    url: p.url,
    type: 'page',
    match: 'page',
  }));
}