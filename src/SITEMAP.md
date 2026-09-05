# GAIN Power — Current Site Map

Generated 2026-09-05 from `src/App.jsx` (211 routes → ~160 unique pages, 33 admin).
Deduped case-variants are noted under each section. **Consolidation candidates** are marked with ⚠️.

---

## A. Public Front Door & Legal (no login)
| Path | Page | Notes |
|------|------|-------|
| `/waitlist` | Waitlist | Geo-gated marketing landing. Also has duplicate `/Waitlist`. |
| `/apply` | Apply | Auth-gated application/onboarding form (access code, member app, org creation). **Not** a duplicate of `/waitlist` — different funnel stage. |
| `/login` | Login | |
| `/register` | Register | |
| `/about` | About | Duplicate `/About` |
| `/contact` | Contact | Duplicate `/Contact` |
| `/our-story` | OurStory | Declared 2× |
| `/pricing` | Pricing | Declared 3× |
| `/why-list-your-org` | WhyListYourOrg | Declared 2× |
| `/deck` | Deck | Pitch deck |
| `/prospectus` | Prospectus | Duplicate `/Prospectus` |
| `/funder-summary` | FunderSummary | Public investor page |
| `/testimonials` | SubmitTestimonial | Submit form (not a gallery) |
| `/code-of-conduct` | CodeOfConduct | |
| `/nda` | NDA | |
| `/privacy` | PrivacyPolicy | |
| `/terms` | TermsOfService | |
| `/recommendation-guidelines` | RecommendationGuidelines | |
| `/cookie-policy` | CookiePolicy | Declared 2× |

## B. Public Discovery (browsable without login)
| Path | Page | Notes |
|------|------|-------|
| `/jobs` | Jobs | Duplicate `/Jobs` |
| `/directory` | Directory | Duplicate `/Directory` |
| `/people` | People | Declared 3× |
| `/resources` | Resources | Declared 3× |
| `/thought-leadership` | ThoughtLeadership | Declared 2× (also `/ThoughtLeadership`) |
| `/events` | Events | Duplicate `/Events` |
| `/posts` | Posts | ⚠️ Declared **5×** |

## C. Detail / Profile Pages (public-readable)
| Path | Page | Duplicates? |
|------|------|------|
| `/job/:slug` | JobDetail | Declared 2× |
| `/org/:slug` | OrgProfile | Declared 2× |
| `/profile/:slug` | MemberProfileView | Declared 2× |
| `/user/:slug` | MemberProfileView | Declared 2× (alias of `/profile`) |
| `/member/:slug` | MemberProfileView | Declared 2× (alias of `/profile`) |
| `/post/:id` | PostDetail | Declared 2× |
| `/article/:id` | ThoughtLeadershipDetail | Declared 2× |
| `/event/:id` | EventDetail | Declared 2× |
| `/:orgSlug/events/:dateStr/:slug` | EventDetail | Declared 2× |
| `/:orgSlug/:dateStr/:slug` | JobDetail | Custom job slug format |
| `/resource/:id` | DigitalResourceDetail | |
| `/gig/:slug` | GigDetail | |
| `/guide/:id` | GuideDetail | |
| `/advisor/:id` | AdvisorDetail | |
| `/project/:id` | ProcurementProjectDetail | |

## D. Careers & Job-Seeker Tools (login required)
| Path | Page |
|------|------|
| `/jobs` | Jobs (also public) |
| `/CareersHub` | CareersHub |
| `/CareerAgent` | CareerAgent (AI) |
| `/CareerPath` | CareerPath |
| `/InterviewSimulator` | InterviewSimulator |
| `/ResumeReview` | ResumeReview (AI) |
| `/SalaryBenchmarking` | SalaryBenchmarking |
| `/CandidateProfile` | CandidateProfile |
| `/EditProfile` | EditProfile |
| `/JobApplications` | JobApplications |
| `/InterviewScheduler` | InterviewScheduler |
| `/InterviewFeedback` | InterviewFeedback |
| `/RecruiterDashboard` | RecruiterDashboard |
| `/Recommendations` | Recommendations |
| `/MobileJobDiscover` | MobileJobDiscover (swipe jobs) |
| `/AddToHomeScreen` | AddToHomeScreen |
| `/PersonalizedFeed` | PersonalizedFeed |

## E. Organizations / Marketplace / Procurement
| Path | Page | Notes |
|------|------|-------|
| `/directory` | Directory | |
| `/DirectoryConsultants` | DirectoryConsultants | |
| `/DirectoryNonprofits` | DirectoryNonprofits | |
| `/DirectoryCampaigns` | DirectoryCampaigns | |
| `/ConsultantCompare` | ConsultantCompare | |
| `/ServicesHub` | ServicesHub | ⚠️ Overlaps with `/GigMarketplace` |
| `/GigMarketplace` | → redirect to `/ServicesHub` | |
| `/GigCreate` | GigCreate | |
| `/GigManage` | GigManage | |
| `/MyGigOrders` | MyGigOrders | |
| `/VendorDashboard` | VendorDashboard | |
| `/ProcurementProjects` | ProcurementProjects | |
| `/ProcurementProjectDetail` | (detail route above) | |
| `/ProjectDashboard` | ProjectDashboard | |
| `/SubmitProposal` | SubmitProposal | |
| `/OrgsHub` | OrgsHub | ⚠️ Hub page |
| `/OrgJobDashboard` | OrgJobDashboard | Employer tools |
| `/OrgJobEdit` | (via pagesConfig) | |
| `/JobProducts` | JobProducts | Post-a-job pricing |
| `/OrgMembershipUpgrade` | OrgMembershipUpgrade | |
| `/OrgInvoices` | OrgInvoices | |
| `/OrgAnalytics` | OrgAnalytics | |
| `/OrgEventTickets` | OrgEventTickets | |
| `/EventCreate` | EventCreate | |
| `/RateSheet` | RateSheet | |
| `/DigitalMarketplace` | DigitalMarketplace | |
| `/SubmitDigitalResource` | SubmitDigitalResource | |
| `/MyDigitalProducts` | MyDigitalProducts | |
| `/CheckoutPage` | CheckoutPage | |
| `/CheckoutSuccess` | CheckoutSuccess | |
| `/EventCheckoutSuccess` | EventCheckoutSuccess | |
| `/LinkedInAgent` | LinkedInAgent | Auto-poster |

## F. Community & Networking
| Path | Page |
|------|------|
| `/activityfeed` | ActivityFeed |
| `/people` | People |
| `/events` | Events |
| `/EcosystemMap` | EcosystemMap |
| `/CommunityHub` | CommunityHub |
| `/Messages` | Messages |
| `/MyConnections` | MyConnections |
| `/MySessions` | MySessions |
| `/OfficeHours` | OfficeHours |
| `/AdvisorOnboarding` | AdvisorOnboarding |
| `/MembershipManagement` | MembershipManagement |
| `/Referral` | Referral |
| `/Awards` | Awards |
| `/AwardNominate` | AwardNominate |
| `/AwardVote` | AwardVote |
| `/AwardWinners` | AwardWinners |
| `/WinnersGallery` | WinnersGallery |
| `/SkillMarketplace` | SkillMarketplace |
| `/SubmitSpotlight` | SubmitSpotlight |
| `/shareyourstory` | SubmitSpotlight (alias) |
| `/SubmitResource` | SubmitResource |
| `/RequestTraining` | RequestTraining |
| `/SubmitFeedback` | SubmitFeedback |

## G. Learning & Content
| Path | Page |
|------|------|
| `/thought-leadership` | ThoughtLeadership |
| `/VideoHub` | VideoHub |
| `/LearningDashboard` | LearningDashboard |
| `/resources` | Resources |
| `/DemocracyActivistsNews` | DemocracyActivistsNews |
| `/Roadmap` | Roadmap (feature requests) |

## H. Member Account & Settings
| Path | Page |
|------|------|
| `/` | Home (dashboard) |
| `/GettingStarted` | GettingStarted |
| `/UserDashboard` | (via pagesConfig) |
| `/UserSettings` | UserSettings |
| `/MyTickets` | MyTickets |
| `/MyCredits` | MyCredits |
| `/PendingApproval` | PendingApproval |
| `/Analytics` | Analytics (personal?) |
| `/CookiePolicy` | CookiePolicy |

## I. Programs
| Path | Page |
|------|------|
| `/Programs/RootsCamp` + `/rootscamp` | ProgramRootsCamp |
| `/ProgramCareerFairs` + `/career-fairs` | ProgramCareerFairs |
| `/ProgramMPX` + `/employer-services` | ProgramMPX |
| `/honorary-council` | HonoraryCouncil |
| `/networking-guide` | People (alias) |
| `/directory/consultants` → redirect | |
| `/directory/nonprofits` | DirectoryNonprofits (alias) |
| `/award-winners` | AwardWinners (alias) |
| `/ecosystem-map` | EcosystemMap (alias) |
| `/democracy-activists-news` | DemocracyActivistsNews (alias) |
| `/career-fairs`, `/employer-services`, `/rootscamp`, `/getting-started`, `/rate-sheet`, `/roadmap`, `/prospectus` | lowercase aliases |

## J. Admin Tools (33 routes, all `AdminOnly` or `AdminOrModerator`)
**CRM & Users:** AdminDashboard, AdminAgentControlCenter, AdminCRM, AdminMembers, AdminOrgs, AdminApplications, AdminWaitlist, AdminAdvisors, RecruiterDashboard
**Content & Site:** AdminHomepage, AdminOrgFeeds, AdminDigitalResources, AdminContentTemplates, AdminAds, AdminBadges, AdminPolls, AdminEmailTemplates, AdminTransactionalEmails, AdminEcosystemGaps, AdminProfileCompleteness, AdminOrgCompleteness, AdminGuides, AdminPosts, AdminJobs, AdminJobProducts, AdminJobOrders, AdminTestimonials, LinkedInAgent
**System & Security:** AdminAccessCodes, AdminDomainAllowlist, AdminSpamLog, AdminFeedback, AdminModeration

---

## ⚠️ Top Consolidation Candidates

### 1. Route deduplication (28 case-duplicate groups)
Same page registered under multiple casings. React Router is case-sensitive, so both exist.
**Fix:** Keep lowercase canonical + `<Navigate>` redirects for legacy PascalCase. Drops ~50 route lines.

### 2. Triple-declared detail routes
`/org/:slug`, `/job/:slug`, `/profile/:slug`, `/post/:id`, `/article/:id`, `/event/:id` are each declared **twice** (once public, once protected — same component).
**Fix:** Declare once in the public block (they're already public-readable).

### 3. Hub-page sprawl (5 hub pages)
`CareersHub`, `ConsultantsHub`, `OrgsHub`, `CommunityHub`, `ServicesHub` — partial overlaps with the main nav dropdowns and with each other.
**Fix:** Consider merging into 2 hubs (e.g. "For Individuals" + "For Organizations") or removing in favor of the redesigned nav.

### 4. Member-profile alias routes (3 paths, 1 page)
`/profile/:slug`, `/user/:slug`, `/member/:slug` all render `MemberProfileView`.
**Fix:** Pick one canonical (`/profile/:slug`), redirect the others.

### 5. Redundant alias routes
`/shareyourstory`, `/networking-guide`, `/directory/consultants`, `/directory/nonprofits`, `/award-winners`, `/ecosystem-map`, `/democracy-activists-news`, `/career-fairs`, `/employer-services`, `/rootscamp`, `/getting-started`, `/rate-sheet`, `/roadmap`, `/prospectus` — each is an alias of a PascalCase route.
**Fix:** Decide canonical casing per page, redirect the rest.

### 6. Duplicate `/posts` (declared 5×)
Almost certainly a copy-paste accumulation. **Fix:** Single declaration.

### 7. Orphaned / lightly-linked pages
`SkillMarketplace`, `ConsultantsHub`, `OrgsHub`, `Analytics`, `PersonalizedFeed`, `ProjectDashboard`, `DigitalMarketplace` — not in the top nav. Confirm if still needed or can be merged/removed.

---

## Recommended Consolidation Order
1. **Route dedup pass** (safe, no UI change) — single canonical paths + redirects
2. **Collapse detail routes** — one declaration each
3. **Pick canonical member-profile path** — redirect `/user/:slug` + `/member/:slug` → `/profile/:slug`
4. **Hub-page review** — merge or retire the 5 hub pages
5. **Orphan audit** — remove or relink the 7 lightly-linked pages