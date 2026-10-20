# GAIN Power — Complete Page Inventory

Generated 2026-10-20 from `src/pages/` — **211 page components**.

## How to read this

- **Page** is the component file name in `src/pages/`.
- **Route** is where it is reachable. Most pages are registered by `pages.config.js` and served at `/{PageName}` (e.g. `About.jsx` → `/About`). Where a page has an explicit lowercase or parameterised route, that route is listed instead — those are the ones people actually link to.
- **What's on it** is the page's content and purpose.

---

## 1. Front door, marketing & legal (public)

| Page | Route | What's on it |
|------|-------|--------------|
| `Home` | `/` | Landing hero — "Organize. Mobilize. Win. Gain Power." Signed-out visitors get the marketing page; signed-in members get the activity dashboard. |
| `HomeDashboard` | — | The signed-in home experience: feed, sidebars and member widgets. |
| `Waitlist` | `/waitlist` | Gated waitlist landing and signup form, with social proof and bot protection. |
| `Apply` | `/Apply` | The application funnel: access-code check, member application, or organization creation. |
| `Join` | `/Join` | Redirects into the application flow. |
| `About` | `/About` | What GAIN Power is and who it serves. |
| `OurStory` | `/our-story` | The origin story of GAIN Power and the GAINiverse. |
| `Diversity` | `/diversity` | Diversity, equity, inclusion and anti-racism statement. |
| `Pricing` | `/pricing` | Individual and organization membership tiers. |
| `WhyListYourOrg` | `/why-list-your-org` | The pitch for organizations to create a listing. |
| `RateSheet` | `/RateSheet` | 2026 rate sheet — posting, advertising and sponsorship pricing. |
| `AdvertiseWithGAIN` | `/AdvertiseWithGAIN` | Advertising packages and how to buy them. |
| `Contact` | `/contact` | Contact form and ways to reach the team. |
| `GetInvolved` | `/getinvolved` | "Pick the one thing that fits right now" — entry points into the movement. |
| `MemberPerks` | `/MemberPerks` | Discounts and perks available to members. |
| `HonoraryCouncil` | `/honorary-council` | Honorary leadership and advisory council roster. |
| `EcosystemMap` | `/EcosystemMap` | Visual map of organizations across the democracy ecosystem. |
| `TestimonialsShowcase` | `/testimonials` | Wall of platform testimonials. |
| `SubmitTestimonial` | `/testimonial` | Form to submit a testimonial. |
| `Roadmap` | `/Roadmap` | Public product roadmap with feature requests and voting. |
| `Help` | `/Help` | Help center — "How can we help?" — searchable guides. |
| `HelpTopic` | `/Help/:topicId` | A single help article. |
| `GettingStarted` | `/GettingStarted` | Onboarding checklist: what to do first. |
| `BannedScreen` | — | Shown to a suspended account. |
| `CodeOfConduct` | `/code-of-conduct` | Member code of conduct. |
| `NDA` | `/nda` | Non-disclosure agreement. |
| `PrivacyPolicy` | `/privacy` | Privacy policy. |
| `TermsOfService` | `/terms` | Terms of use. |
| `CookiePolicy` | `/cookie-policy` | Cookie policy. |
| `RecommendationGuidelines` | `/recommendation-guidelines` | Rules for writing member recommendations. |

## 2. Authentication & onboarding

| Page | Route | What's on it |
|------|-------|--------------|
| `Login` | `/login` | Sign in — email/password plus Google SSO. |
| `Register` | `/register` | Create an account, then OTP verification. |
| `ForgotPassword` | `/forgot-password` | Request a password reset link. |
| `ResetPassword` | `/reset-password` | Set a new password from the emailed token. |
| `PendingApproval` | `/PendingApproval` | "You're on the list" — waiting-for-approval holding screen. |
| `OAuthConsent` | — | Consent screen for connecting an external app to a GAIN identity. |
| `ConnectedApps` | `/ConnectedApps` | Manage connected apps and identity permissions. |

## 3. Job seekers & careers

| Page | Route | What's on it |
|------|-------|--------------|
| `Jobs` | `/jobs` | Job board with filters, saved searches and alerts. |
| `JobDetail` | `/job/:slug` | A single posting: description, employer, apply flow. |
| `JobApplications` | `/JobApplications` | Applications the member has submitted. |
| `CareersHub` | `/CareersHub` | Hub page tying together the job-seeking tools. |
| `CareerExplorer` | `/CareerExplorer` | Browse real jobs in democracy by role and cause. |
| `CareerPath` | `/CareerPath` | Map a career path across roles and skills. |
| `CareerAgent` | `/CareerAgent` | AI democracy career coach. |
| `ResumeReview` | `/ResumeReview` | AI feedback on an uploaded resume. |
| `InterviewSimulator` | `/InterviewSimulator` | Practice interviews with AI. |
| `InterviewScheduler` | `/InterviewScheduler` | Schedule an interview with a candidate. |
| `InterviewFeedback` | `/InterviewFeedback` | Submit structured interview feedback. |
| `SalaryBenchmarking` | `/SalaryBenchmarking` | Compare pay across roles and markets. |
| `PersonalizedFeed` | `/PersonalizedFeed` | "For You" — jobs and content matched to the member. |
| `MobileJobDiscover` | `/MobileJobDiscover` | Swipe-style job discovery for mobile. |
| `CandidateProfile` | `/CandidateProfile` | "My Profile & Bookmarks" — candidate profile and saved items. |
| `RecruiterDashboard` | `/RecruiterDashboard` | Recruiter view of jobs, candidates and pipeline. |
| `TalentTransition` | `/talent-in-transition` | Support program for campaign staff between roles. |
| `TalentTaskforce` | `/talent-taskforce` | Talent Taskforce program landing. |
| `AddToHomeScreen` | `/AddToHomeScreen` | Instructions for installing the app to a phone. |

## 4. Directories & discovery

| Page | Route | What's on it |
|------|-------|--------------|
| `Directory` | `/directory` | Master organization directory — "Discover Pro-Democracy Organizations". |
| `DirectoryPolitical` | `/DirectoryPolitical` | Political parties, candidates and committees. |
| `DirectoryNonprofits` | `/DirectoryNonprofits` | Nonprofits, advocacy groups and community organizations. |
| `DirectoryBusinesses` | `/DirectoryBusinesses` | Consultants, vendors and service providers. |
| `DirectoryMedia` | `/DirectoryMedia` | Media outlets, publishers and creators. |
| `DirectoryGovernment` | `/DirectoryGovernment` | Government offices, agencies and institutions. |
| `DirectoryCampaigns` | `/DirectoryCampaigns` | Campaigns and electoral committees. |
| `DirectoryConsultants` | → `/ServicesHub` | Redirect into the services marketplace. |
| `OrgProfile` | `/org/:slug` | Public organization profile — about, programs, jobs, contact. |
| `OrgCompare` | `/orgs/compare` | Side-by-side comparison of up to four organizations. |
| `OrgsHub` | `/OrgsHub` | Hub page for organization discovery. |
| `People` | `/people` | Member directory, including the advisors tab. |
| `MemberProfileView` | `/profile/:slug` | Public member profile — experience, skills, recommendations. |
| `MemberProfileEdit` | `/MemberProfileEdit` | The member profile editor (Basics, Work, Skills, Advisor tabs). |
| `EditProfile` | `/EditProfile` | Redirects to the profile editor. |
| `AdvisorDetail` | `/advisor/:id` | An advisor's detail page and session booking. |
| `BecomeAdvisor` | `/BecomeAdvisor` | Opt in to advise, train or speak with the community. |
| `OfficeHours` | `/OfficeHours` | GAIN Power office hours — book time with advisors. |
| `ConsultantDirectoryEmbed` | `/embed/consultants` | The consultant directory as an embeddable widget. |
| `EmbedPartnerKit` | `/embed` | Partner kit for embedding GAIN Power directories. |

## 5. Community & networking

| Page | Route | What's on it |
|------|-------|--------------|
| `ActivityFeed` | `/ActivityFeed` | Live feed of member and organization posts. |
| `Posts` | `/posts` | Browse all community posts. |
| `PostDetail` | `/post/:id` | A single post with comments and reactions. |
| `CommunityHub` | `/CommunityHub` | "Connect with the Movement" — community entry points. |
| `Messages` | `/Messages` | Direct messages and conversations. |
| `MyConnections` | `/MyConnections` | "My Network" — connections and requests. |
| `MySessions` | `/MySessions` | Career advice sessions booked by the member. |
| `SkillMarketplace` | `/SkillMarketplace` | "Find Your People" — skill-based member discovery. |
| `Recommendations` | `/Recommendations` | Recommendations written for and about the member. |
| `Referral` | `/Referral` | Referral hub — invite link and earned points. |
| `ReferralLeaderboard` | `/ReferralLeaderboard` | Top recruiters by referral points. |
| `MembershipManagement` | `/MembershipManagement` | Membership status, plan and billing. |
| `UserDashboard` | `/UserDashboard` | Member dashboard — activity, saved items, next steps. |
| `UserSettings` | `/UserSettings` | Account settings and notification preferences. |
| `MyCredits` | `/MyCredits` | Credit balance and credit history. |
| `MyTickets` | `/MyTickets` | Event tickets the member holds. |
| `MyDigitalProducts` | `/MyDigitalProducts` | Tools and resources the member has purchased. |

## 6. Events

| Page | Route | What's on it |
|------|-------|--------------|
| `Events` | `/events` | Event calendar — upcoming and historical, plus a featured rail. |
| `EventDetail` | `/event/:id` | A single event: host, venue, agenda, tickets, RSVP. |
| `EventCreate` | `/EventCreate` | Create a new event. |
| `EventCheckoutSuccess` | `/EventCheckoutSuccess` | "You're going!" — post-ticket confirmation. |
| `OrgEventTickets` | `/OrgEventTickets` | Event ticketing and check-in for organizations. |
| `OrgEventEdit` | `/OrgEventEdit` | Manage an organization's events. |

## 7. Content, learning & news

| Page | Route | What's on it |
|------|-------|--------------|
| `ThoughtLeadership` | `/thought-leadership` | Articles and essays from the community. |
| `ThoughtLeadershipDetail` | `/article/:id` | A single article. |
| `Resources` | `/resources` | Resources hub — guides, tools, trainings, tips and Q&A. |
| `GuideDetail` | `/guide/:id` | A single guide. |
| `DigitalMarketplace` | `/DigitalMarketplace` | Digital resource marketplace — tools and downloads. |
| `DigitalResourceDetail` | `/resource/:id` | A single digital resource with purchase/download. |
| `VideoHub` | `/VideoHub` | Video library. |
| `LearningDashboard` | `/LearningDashboard` | Learning progress, badges and enrolled courses. |
| `Writing` | `/writing` | Aggregated writing — six Substack publications plus a LinkedIn newsletter. |
| `DemocracyActivistsNews` | `/DemocracyActivistsNews` | Curated democracy activists news feed (admin-curated). |
| `TeamPage` | — | Team page for an organization. |

## 8. Programs

| Page | Route | What's on it |
|------|-------|--------------|
| `ProgramRootsCamp` | `/rootscamp` | RootsCamp — the GAIN Power unconference. |
| `ProgramCareerFairs` | `/career-fairs` | Virtual career fairs with hiring campaigns and orgs. |
| `ProgramMPX` | `/ProgramMPX` | MPX Employer Services — payroll, benefits and HR for campaigns. |
| `FindYourLane` | `/FindYourLane` | Quiz-style finder that points members to the right lane. |

## 9. Awards & recognition

| Page | Route | What's on it |
|------|-------|--------------|
| `Awards` | `/Awards` | The Powerful Idea Awards program. |
| `AwardNominate` | `/AwardNominate` | Nominate someone for an award. |
| `AwardVote` | `/AwardVote` | Cast a vote on nominations. |
| `AwardWinners` | `/award-winners` | Winners gallery. |
| `WinnersGallery` | → `/award-winners` | Redirect to the winners gallery. |

## 10. Marketplace, RFPs & procurement

| Page | Route | What's on it |
|------|-------|--------------|
| `ServicesHub` | `/ServicesHub` | The GAIN Power marketplace — find and compare providers. |
| `MarketplaceHome` | `/marketplace` | "Who do you need to get the work done?" — marketplace entry. |
| `MarketplaceCategory` | `/marketplace/category/:slug` | Providers in one service category. |
| `MarketplaceCompare` | `/marketplace/compare` | Compare providers side by side. |
| `MarketplaceShortlist` | `/marketplace/shortlist` | Saved shortlist of providers. |
| `MarketplaceListingManager` | `/marketplace/manage` | Manage an organization's marketplace listing. |
| `TechnologyProductDetail` | `/TechnologyProductDetail` | Detail page for a tech/data product. |
| `VendorDashboard` | `/VendorDashboard` | Vendor home — inquiries, listings and profile health. |
| `VendorAnswers` | `/VendorAnswers` | Answer library — reusable answers to standard RFP questions. |
| `VendorScoreDashboard` | `/VendorScoreDashboard` | Vendor scoreboard across standards. |
| `GigMarketplace` | `/GigMarketplace` | "Hire trusted pro-democracy freelancers". |
| `GigDetail` | `/gig/:slug` | A single freelance gig with packages. |
| `GigCreate` | `/GigCreate` | Create a gig listing. |
| `GigManage` | `/GigManage` | "My Marketplace" — manage your gigs. |
| `MyGigOrders` | `/MyGigOrders` | Orders placed or received as a gig buyer/seller. |
| `StandardSolicitations` | `/standard-solicitations` | Open standard RFPs organizations can respond to. |
| `StandardRFP` | `/standard-rfp` | The standard RFP template library. |
| `RFPPortal` | `/RFPPortal` | RFP portal — open requests and responses. |
| `RFPCreate` | `/RFPCreate` | Create an RFP with a rubric. |
| `RFPDetail` | `/RFPDetail` | A single RFP, its rubric and proposals. |
| `SubmitProposal` | `/SubmitProposal` | Respond to an RFP with a proposal. |
| `ProcurementProjects` | `/ProcurementProjects` | "Hiring & Team Building" — procurement projects. |
| `ProcurementProjectDetail` | `/project/:id` | A single procurement project and its deliverables. |
| `ProjectDashboard` | `/ProjectDashboard` | Project management — deliverables and status. |
| `CheckoutPage` | `/CheckoutPage` | Secure checkout. |
| `CheckoutSuccess` | `/CheckoutSuccess` | "Payment Successful!" confirmation. |

## 11. Organization & employer tools

| Page | Route | What's on it |
|------|-------|--------------|
| `OrgDashboard` | `/OrgDashboard` | "My Organizations" — manage org profiles, jobs and team. |
| `OrgEdit` | `/OrgEdit` | Edit the core organization profile. |
| `OrgPremiumEdit` | `/OrgPremiumEdit` | Premium profile content — portfolio, case studies, videos. |
| `EmployerBrandEdit` | `/EmployerBrandEdit` | Employer brand page — "What is it like to work here?" |
| `OrgJobDashboard` | `/OrgJobDashboard` | Employer dashboard for job postings and applicants. |
| `OrgJobEdit` | `/OrgJobEdit` | Create or edit a job posting. |
| `OrgPostEdit` | `/OrgPostEdit` | Manage organization posts. |
| `OrgTeamEdit` | `/OrgTeamEdit` | Manage the organization's team and roles. |
| `OrgRelationshipReview` | `/OrgRelationshipReview` | Verify people claiming a relationship to the org. |
| `OrgAnalytics` | `/OrgAnalytics` | Analytics for the organization's listings and traffic. |
| `OrgInvoices` | `/OrgInvoices` | Invoices and billing. |
| `OrgMembershipUpgrade` | `/OrgMembershipUpgrade` | Upgrade the organization's membership tier. |

## 12. Submissions

| Page | Route | What's on it |
|------|-------|--------------|
| `SubmitResource` | `/SubmitResource` | Submit a resource for the resources hub. |
| `SubmitArticle` | `/SubmitArticle` | Submit an article for thought leadership. |
| `SubmitSpotlight` | `/SubmitSpotlight` | Submit a member or org spotlight. |
| `SubmitDigitalResource` | `/SubmitDigitalResource` | Submit a digital product for the marketplace. |
| `SubmitFeedback` | `/SubmitFeedback` | Report a bug or send feedback. |
| `RequestTraining` | `/RequestTraining` | Request a training for your team. |

## 13. Admin & operations

All of these are gated to admin (or admin/moderator) roles.

### CRM & users

| Page | What's on it |
|------|--------------|
| `AdminDashboard` | Admin home — key metrics and queues. |
| `AdminCRM` | Unified CRM across members and organizations. |
| `AdminMembers` | Member CRM and analytics. |
| `AdminOrgs` | Organization CRM. |
| `AdminTaxonomyReview` | Review and fix organization taxonomy classifications. |
| `AdminOrgEnricher` | AI organization builder — enrich org records. |
| `AdminOrgStatus` | Organization status dashboard (active, closed, unknown). |
| `AdminOrgCompleteness` | Org profile completeness report. |
| `AdminProfileCompleteness` | Member profile completeness report. |
| `AdminApplications` | Review access applications — approve, deny, allowlist. |
| `AdminWaitlist` | Waitlist signups. |
| `AdminAdvisors` | Advisor approvals and moderation. |
| `AdminTalentTransition` | Talent in Transition requests. |
| `AdminFirmImport` | Bulk import firms into the directory. |
| `RecruiterDashboard` | Recruiter jobs feed. |

### Content & site

| Page | What's on it |
|------|--------------|
| `AdminHomepage` | Front page curation. |
| `AdminPosts` | Manage community posts. |
| `AdminJobs` | Manage job postings. |
| `AdminJobOrders` | Job orders. |
| `AdminJobProducts` | Job product definitions and pricing. |
| `AdminJobDistribution` | Job distribution to partner boards. |
| `AdminJobOrgMatching` | Job ↔ organization matching review. |
| `AdminOrgFeeds` | Organization job feeds (careers-page sync). |
| `AdminGuides` | Manage guides. |
| `AdminThoughtLeadership` | Thought leadership articles. |
| `AdminDigitalResources` | Tools and resources. |
| `AdminTestimonials` | Platform testimonials. |
| `AdminAds` | Advertisement management. |
| `AdminBadges` | Badge administration. |
| `AdminPolls` | Community polls. |
| `AdminEmailTemplates` | Email templates. |
| `AdminTransactionalEmails` | Transactional email log and templates. |
| `AdminContentTemplates` | Content templates. |
| `AdminShareImages` | Branded share images. |
| `AdminStandards` | GAIN standards. |
| `AdminDirectoryRequests` | Directory change requests. |
| `AdminDirectoryAnalytics` | Directory analytics. |
| `AdminEcosystemGaps` | Ecosystem gap report — where the map is thin. |
| `AdminAwards` | Awards management. |
| `LinkedInAgent` | LinkedIn auto-poster agent. |

### System, security & revenue

| Page | What's on it |
|------|--------------|
| `AdminAccessCodes` | Access control — invite and bypass codes. |
| `AdminDomainAllowlist` | Domain allowlist for fast-track signups. |
| `AdminSpamLog` | Spam and bot log. |
| `AdminFeedback` | Site feedback and bug reports. |
| `AdminModeration` | Moderation queue for flagged content. |
| `AdminHubSync` | GAINiverse hub sync status. |
| `AdminRevenue` | Revenue dashboard. |
| `Analytics` | Platform analytics. |
| `SecurityPublishGate` | Pre-publish security gate and sign-offs. |

---

## Notes

- **Route aliases.** Several pages answer on more than one path (lowercase aliases and redirects). `src/SITEMAP.md` tracks the alias and duplicate-route groups in detail.
- **Redirects.** `Join` → `/Apply`, `WinnersGallery` → `/award-winners`, `DirectoryConsultants` → `/ServicesHub`, `EditProfile` → `/MemberProfileEdit`, plus legacy WordPress paths handled in `src/lib/legacyRedirects.js`.
- **Detail routes.** `JobDetail`, `EventDetail`, `OrgProfile`, `MemberProfileView`, `PostDetail`, `ThoughtLeadershipDetail`, `DigitalResourceDetail`, `GuideDetail`, `AdvisorDetail`, `GigDetail` and `ProcurementProjectDetail` are reached with an id or slug rather than by name.