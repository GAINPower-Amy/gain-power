# GAIN Power — Platform Audit

**Date:** 2026-11-18
**Scope:** Full inventory and readiness assessment of the GAIN Power application — features, entities, backend functions, integrations, data quality, domains, access control, portability, compliance, and cost.
**Companion document:** `TESTING_PLAN.md` (testing strategy and how this audit's findings get verified).

---

## Method and sources

This audit was assembled from the following, not from memory or assumption:

| Source | What it supplied |
|---|---|
| `src/pages/*.jsx`, `src/App.jsx`, `src/pages.config.js` | 207 page files, 254 routes, 35 pages in the pages config, routing and gating logic |
| `base44/entities/*.jsonc` | 145 entity schemas and every row-level security block |
| `base44/functions/*/entry.ts`, `base44/shared/*` | 169 backend functions, their auth checks, and shared guard modules |
| Live entity reads (Production database) | Record counts, data-quality measurements, admin roster, ad config |
| Base44 platform state | Domains, publish state, visibility, collaborators, plan and credit balances |
| `base44/workflows/*.jsonc` + workflow run history | 62 workflow definitions and execution evidence |

**How to read confidence markers:**
- Unmarked statements are directly observed in code, schema, or live data.
- **†** marks an inference drawn from code plus observed behaviour that has not been confirmed by a live test. Each one names the single check that would settle it.

**Known limitation:** runtime behaviour was not exercised for all 207 pages. "Working" means routed with a real implementation, not "clicked through and verified." Use `TESTING_PLAN.md` §4 for how that gap closes.

---

## 1. Features

**207 page files · 254 routes · 35 in the pages config · 8 unrouted · 2 broken links.**

### The headline status fact

`LAUNCH_WINDOW_END` is `2026-11-06T12:00:00-05:00` (`src/lib/launchWindow.js:5`). The current date is 2026-11-18, so that moment has passed and `COMING_SOON_MODE` evaluates to `true` (`src/App.jsx:295`).

**Consequence:** every non-admin visitor to gainpower.org is redirected to `/waitlist`. The app is published with visibility `public_without_login`, but the code holds it shut.

Paths still reachable without an account:
- `/talent-in-transition` and everything under it
- `/program/*`
- `/submit-story-idea`
- `/employer-services`
- `/programmpx`
- `/events`, `/event/*`, and org-hosted event URLs (on gainpower.org only, not the microsite)
- `/login`, `/register`, `/forgot-password`, `/reset-password`, `/mfa`, `/region-gate`
- `/waitlist`, `/landing`
- the legal and policy pages

### Feature inventory by area

| Area | Pages | Status |
|---|---|---|
| Public / marketing | Home, Landing, About, OurStory, Diversity, Contact, Pricing, RateSheet, WhyListYourOrg, GetInvolved, TestimonialsShowcase, AdvertiseWithGAIN, Help, HelpTopic, Roadmap, CommunityHub, EcosystemMap, VideoHub, Writing, ThoughtLeadership, ThoughtLeadershipDetail, Resources | Working |
| Public (blocked by launch switch) | All of the above except the legal pages | **Blocked** for non-admins by `COMING_SOON_MODE` |
| Programs | TalentTransition, TalentTransitionRegister, TalentTransitionSubmit, SponsorTheSeries, DonateToTheSeries, ProgramEvents, ProgramMPX, ProgramRootsCamp, ProgramCareerFairs | Working; the last two still carry "coming soon" copy |
| Auth | Login, Register, ForgotPassword, ResetPassword, PendingApproval, RegionGate, Apply | Working |
| Auth — broken | **Mfa** | File exists but **no `/mfa` route is registered**. `/mfa` appears in the gate allowlist, so it resolves to a 404 |
| Member core | UserDashboard, MemberProfileEdit, MemberProfileView, CandidateProfile, UserSettings, MyConnections, Messages, MyCredits, Referral, GettingStarted, PersonalizedFeed, MySessions, OfficeHours, AdvisorDetail, BecomeAdvisor, SkillMarketplace, Recommendations, CareerAgent, CareerPath, ResumeReview, SalaryBenchmarking, LearningDashboard, MyDigitalProducts, JobApplications, MyGigOrders, InterviewSimulator | Working; CareerPath carries placeholder copy |
| Directory | Directory, DirectoryPolitical, DirectoryNonprofits, DirectoryBusinesses, DirectoryMedia, DirectoryCampaigns, People, OrgProfile, OrgEdit, OrgPremiumEdit, OrgDashboard, OrgTeamEdit, OrgJobEdit, OrgPostEdit, OrgEventEdit, OrgEventTickets, OrgInvoices, OrgAnalytics, OrgJobDashboard, OrgMembershipUpgrade, OrgCompare, MarketplaceCompare, MarketplaceShortlist, MarketplaceListingManager, TechnologyProductDetail, GigDetail, GigCreate, GigManage, VendorDashboard, VendorAnswers, VendorScoreDashboard | Working |
| Directory — thin wrappers | DirectoryBusinesses, DirectoryPolitical, DirectoryMedia, DirectoryGovernment | 3-line wrappers; Government is intentionally hidden |
| Procurement / RFP | ProcurementProjects, ProcurementProjectDetail, RFPPortal, RFPCreate, RFPDetail, StandardRFP, StandardSolicitations, SubmitProposal | Working |
| Jobs | Jobs, JobDetail, MobileJobDiscover, JobApplications, RecruiterDashboard | Working, but see §6: **759 of 759 jobs have no slug**, so `/job/:slug` cannot resolve for any of them |
| Events | Events, EventDetail, EventCreate | Working |
| Content intake | Posts, PostDetail, SubmitArticle, SubmitSpotlight, SubmitStoryIdea, SubmitResource, SubmitTestimonial, SubmitFeedback, SubmitDigitalResource, DigitalMarketplace, DigitalResourceDetail, RequestTraining, ProjectDashboard, AddToHomeScreen | Working |
| Payments | CheckoutPage, CheckoutSuccess, EventCheckoutSuccess, MembershipManagement | Working; Stripe mode unverified (§5) |
| Legal | PrivacyPolicy, TermsOfService, CookiePolicy, CodeOfConduct, NDA, RecommendationGuidelines | Working |
| Admin | 50 `Admin*` pages including Dashboard, Members, Orgs, TaxonomyReview, Revenue, Ads, CRM, Moderation, Feeds, Jobs, AccessCodes, SpamLog | Working; AdminDashboard, AdminOrgs and AdminRevenue are the mature ones |
| Embeds | ConsultantDirectoryEmbed, EmbedPartnerKit | Working |
| **Built but never linked** | ConnectedApps, TeamPage, MemberPerks, HomeDashboard, EmployerBrandEdit, OAuthConsent, OrgRelationshipReview, BannedScreen | Zero inbound references each |
| **Linked but never built** | **ReferralLeaderboard** (linked from `Referral.jsx`), **DirectoryGovernment** (linked from the directory) | Both render a 404 |

---

## 2. Unfinished work

There are no `TODO`, `FIXME` or `HACK` comments anywhere in `src/` or `base44/` — the only hit for that pattern is the literal string `XXXXXX` inside a CheckoutPage placeholder attribute.

The unfinished work is concentrated in **switches**, not comments.

| Item | Location | Current value | Intent |
|---|---|---|---|
| `LAUNCH_WINDOW_END` | `src/lib/launchWindow.js:5` | `2026-11-06T12:00:00-05:00` | Temporary open-house window. **Expired 12 days before this audit.** |
| `COMING_SOON_MODE` | `src/App.jsx:295` | `true` (derived) | Code comment says "set false permanently at launch" |
| `REQUIRE_PROFILE_COMPLETION` | `src/Layout.jsx:33` | `false` | Profile-completion gate disabled; roughly 40 lines of gate logic is now unreachable |
| `isPublicPreview()` | `?preview=public` query param | — | Bypasses the gate for QA |
| `MICROSITE_HOSTS` | `App.jsx`, `WaitlistDomainGuard.jsx` | hardcoded | campaignprofessionals.org routing |
| `WAITLIST_URL` | `WaitlistDomainGuard.jsx` | hardcoded `https://gainpower.org/waitlist` | — |
| Stripe dry-run flag | `sendGmailWelcome` | present | Mail dry-run |
| Founder identity check | `People.jsx:346` | `amy@gainpower.org`, `amy@apcampaigns.com` | Personal emails used as application logic |

### Hardcoded values that are meant to change

69 instances of gainpower addresses and URLs across the codebase. The significant ones:

- `amy@gainpower.org` — footer, privacy contact, and the founder check in `People.jsx`
- `support@gainpower.org`
- `hello@gainpower.org`
- the ActBlue donation URL
- `careercenter.gainpower.org`
- Substack URLs

### Unfinished in `index.html`

- The favicon is `https://base44.com/logo_v2.svg` — the **platform default**, not the GAIN Power mark.
- `og:image` points at `base44.app/api/apps/.../files/mp/public/...`, a platform URL rather than the custom domain.

---

## 3. Entities

**145 entities. Zero missing RLS.** Every schema carries an `rls` block. For an application of this size that is a genuine strength and better than typical.

| Bucket | Count |
|---|---|
| Entities with records | 74 |
| Entities empty | 71 |
| Entities with field-level RLS | 40 |
| Entities with fully open read (`read: true`) | 16 |
| Junk / test entities | 4 |

### The 16 open-read entities

All are reference or public-content tables, which is appropriate:

AwardCategory · AwardProgram · AwardWinner · FeatureRequest · GAINConnectedApp · GigReview · JobProduct · MarketplaceTag · NewsletterDirectory · PostComment · PostReaction · QA · QAAnswer · RubricTemplate · ServiceCategory · StandardSolicitation

### Junk entities to remove

`_Noop` · `_Noop2` · `_TempNeverUse` · `NoopTest`

### Top 20 entities by record count

| Entity | Records |
|---|---|
| PublicRequestLog | 28,015 |
| ProviderTagAssignment | 3,172 |
| CRMDirectOutbox | 2,470 |
| Notification | 2,113 |
| ProviderService | 1,823 |
| MarketplaceTag | 1,199 |
| Job | 759 |
| Organization | 687 |
| OrgAnalyticsEvent | 324 |
| HubSyncAttempt | 304 |
| AccessApplication | 222 |
| ServiceCategory | 177 |
| MemberProfile | 153 |
| VerifiedEmail | 145 |
| GAINIdentity | 142 |
| User | 135 |
| GAINAuditEvent | 134 |
| GAINIdentityLink | 125 |
| Badge | 86 |
| SalaryReport | 44 |

### Most locked-down entities

Field-level admin-only field counts:

| Entity | Admin-only fields |
|---|---|
| Organization | 55 |
| MemberProfile | 44 |
| JobApplication | 15 |
| Job | 12 |
| AccessApplication | 8 |
| Advertisement | 6 |
| Recommendation | 6 |
| FeatureRequest | 6 |
| ProviderService | 5 |
| AwardNomination | 4 |
| HubSyncAttempt | 4 |

### Access shape on the three that matter

**Organization**
- Read: anyone, except records where `status` is `archived` or `listing_status` is `archived`/`removed`
- Create, update, delete: admin only
- 55 fields are admin-write: billing, credits, verification, `listing_status`, `featured`, and the marketplace lifecycle fields

**MemberProfile**
- Read: approved profiles, the member's own record, or admin
- Write: the member's own record or admin
- 44 fields are admin-only: `status`, `advisor_status`, membership plan and expiry, all CRM fields, referral points, talent-pool visibility and blocking

**Job**
- Read: published jobs, the creator's own, or admin
- 12 fields are admin-only

### Personal-data exposure check

No entity holding personal or sensitive data is open-read.

- `PublicRequestLog` (28,015 rows, contains IP addresses) — admin-only read. Correct.
- `AccessApplication` (222 rows, contains political views, union membership, demographics) — read is own-email-or-admin. Correct.
- `MemberProfile` — read is approved-only or own or admin; phone, resume, and alternate emails are further restricted to the owner or admin. Correct.

---

## 4. Backend functions

**169 functions. 114 call `auth.me()`. 55 do not.**

The platform security scan rates "169 backend functions can be called by anyone" as **low** severity. **This audit rates it high**, because 34 of those 55 depend on a guard that requires an authenticated admin *session*.

| Category | Count | Notes |
|---|---|---|
| Authenticated via `auth.me()` | 114 | Includes all 12 Stripe money paths |
| Guarded by `requireAdminAutomation` | 34 | The guard calls `auth.me()` and returns null unless `role === 'admin'` |
| Public by design | 21 | Public forms, feeds, webhooks, sitemap, client config |
| Truly unguarded | ~0 | Every no-auth function has either the admin guard or documented public intent |

### The single biggest defect found in this audit †

`base44/shared/automationAuth.ts` contains only this:

```ts
export async function requireAdminAutomation(base44: any) {
  try {
    const user = await base44.auth.me();
    return user?.role === 'admin' ? user : null;
  } catch (_) {
    return null;
  }
}
```

Workflow invocations carry **no user session**. The recorded trigger payload for the "Notify New Event RSVP" run shows `args: {}` and no token.

**Therefore all 34 functions below very likely return `403 Forbidden`, and every notification and automation they power silently does nothing:**

`assignJobType` · `autoAwardBadges` · `awardReferral` · `badgeProcessor` · `badge_Connection` · `badge_EventRSVP` · `badge_LearningEnrollment` · `badge_MemberProfile` · `badge_Referral` · `badge_SkillEndorsement` · `badge_ThoughtLeadership` · `enforceJobPublishCredit` · `memberProfileNotify` · `moderateMemberPost` · `notifyEventRSVP` · `notifyJobApplication` · `notifyNewMessage` · `notifyNominationApproved` · `notifyOnComment` · `notifyOnOrgContent` · `notifyProposal` · `notifyRfpMatches` · `notifyServiceInquiry` · `notifyStandardRespondents` · `onJobOrderCompleted` · `onMemberApproved` · `onSkillEndorsement` · `postToSlack` · `processAwardWinner` · `sendGmailWelcome` · `sendPaymentReceipt` · `sendSubstackJobDraft` · `syncMemberProfileToGainiverse` · `syncOrganizationToGainiverse`

**Why it went unnoticed:** workflow run history shows `[ok]` for every run, because a 403 response is still a completed HTTP call. Nothing in the run list distinguishes "the function did the work" from "the function refused."

**The single check that settles it:** open one run of any of these workflows and read the function logs for a 403. One hour to confirm; one to two days to fix properly (replace the session check with a shared-secret or service-role check for workflow-invoked functions).

### Functions that move money (12)

`stripeCheckout` · `stripeOrgCheckout` · `stripeWebhook` · `createPaymentIntent` · `changeIndividualMembership` · `createStripePortalSession` · `checkoutFeatureJob` · `checkoutAdPlacement` · `checkoutBoostCredits` · `checkoutDigitalResource` · `checkoutEventTicket` · `checkoutGig`

Supporting: `finalizePaidJobOrder` · `redeemFreeJobCoupon` · `sendPaymentReceipt` · `consumeJobPostCredit` · `claimFreeResource`

### Functions that send email (~20)

`sendGmailWelcome` · `sendCandidateEmail` · `sendInterviewEmail` · `sendPaymentReceipt` · `sendWelcomeDrip` · `sendReengagementEmails` · `sendJobDigests` · `sendInstantJobAlerts` · `sendEventReminders` · `sendExpiryReminder` · `sendOrgMonthlyRecap` · `sendOrgInquiry` · `sendRfpRequests` · `weeklyDigest` · `notifyWaitlistSignup` · `requestEmailVerification` · and the `notify*` family

### Highest service-role blast radius

Functions with the most privileged reads and writes — the ones where a missing guard would be most damaging:

| Function | Service-role refs | Writes |
|---|---|---|
| `stripeWebhook` | 36 | 18 |
| `processAgentSource` | 19 | 14 |
| `reconcileUserIdentity` | 18 | 7 |
| `submitAccessApplication` | 17 | 8 |
| `updateMarketplaceListing` | 17 | 6 |
| `processAccessApplication` | 12 | 9 |

`stripeWebhook` verifies its signature against `STRIPE_WEBHOOK_SECRET`, which is set. `submitAccessApplication` is a public form by design and hardened (`abuseGuard.ts`, honeypot, rate limiting, Turnstile). `notifyWaitlistSignup` was recently hardened: it re-reads the record from the database rather than trusting the request body, and escapes user text before building HTML.

---

## 5. Integrations

| Integration | Connected to | Mode | Owner | If disconnected |
|---|---|---|---|---|
| **Stripe** | `STRIPE_SECRET_KEY`, `STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET` all set | **Unknown** — no `sk_live`/`sk_test` literal appears in code because the keys are secrets † | App owner | Every checkout, membership, job post, ad, ticket and gig stops. A silently failing webhook means paid orders are never fulfilled |
| **Gmail (send)** | Shared connector "GAIN Programs Gmail" — **the app builder's own Gmail account** | Shared, live | App owner's Google account | `sendGmailWelcome` returns 412; welcome emails stop |
| **SendEmail (platform)** | Base44 built-in | Live | Platform | ~20 notification paths stop |
| **Slack** | Connector authorized (slackbot) | Live | Workspace | **Already effectively dead:** `SlackWorkspace` has **0 records**, so `postToSlack` finds no channel and no-ops |
| **LinkedIn** | Connector authorized, plus workspace connector "LinkedIn Apply (app-user)" (`6ad8d612c3a1cb87d2d4b764`) | Live | App owner | `postToLinkedIn` and the `linkedin_poster` agent stop |
| **Career Center feed** | `syncCareerCenterJobs` plus a scheduled workflow | Live † | App owner | Jobs stop refreshing; the 759 existing jobs remain |
| **Substack** | `fetchSubstackFeed`, `sendSubstackJobDraft` | Live † | App owner | Newsletter feed and job drafts stop |
| **Mobilize** | `fetchMobilizeEvents` | Live † | App owner | Partner events stop importing |
| **CRM Direct / GAINiverse** | `CRM_DIRECT_URL`, `CRM_DIRECT_SECRET`, `GAIN_SYNC_URL`, `GAIN_SYNC_SECRET` | Live † | App owner | Hub sync stops; `CRMDirectOutbox` accumulates further |
| **ATS provisioning** | `ATS_PROVISION_URL` | Live † | App owner | Org ATS provisioning fails |
| **Turnstile** | `getTurnstileConfig` | Live † | App owner | Spam protection degrades on public forms |
| **SSO** | Google (`sso_client_id`, `sso_client_secret`, `sso_discovery_url`) | Live | Workspace | Google sign-in stops |

### The one integration risk worth naming

Transactional mail sends through a **shared Gmail account belonging to one person**. If that account's OAuth is revoked, the password changes, or the person leaves, transactional email stops silently. A dedicated sending domain with a transactional provider removes both the deliverability risk and the bus factor.

---

## 6. Data quality

| Issue | Count | Severity |
|---|---|---|
| Jobs missing `slug` | **759 of 759 (100%)** | **Critical** — `/job/:slug` is the public job URL |
| Organizations on **legacy `org_type`** | **620 of 687 (90%)** — nonprofit 288, company 172, political 147, academic 13 | **High** — the five-sector migration is unapplied |
| Organizations flagged `is_beta` | **415 of 687 (60%)** | **High** — beta data sitting in production |
| Organizations missing `slug` | 353 of 687 (51%) | **High** — `/org/:slug` broken for half the directory |
| Organizations missing `sector` | 110 of 687 (16%) | Medium |
| MemberProfiles missing `slug` | **123 of 153 (80%)** | **High** — `/profile/:slug` broken |
| Duplicate MemberProfile emails | **12** | High — ambiguous identity |
| MemberProfiles pending vs approved | 122 pending / 31 approved | Medium |
| AccessApplications | 201 pending, 20 approved, 1 denied | Medium — a 201-person review backlog |
| ProviderTagAssignment rows | 3,172 across 687 organizations | Medium — † possibly duplicated |
| Notifications | 2,113 | Medium — unread accumulation |
| CRMDirectOutbox | 2,470 | Medium — † likely failed sends |
| PublicRequestLog | 28,015 | Low — by design, but no retention job exists |
| **Sample and placeholder ads still active** | 3 — "TEMPORARY PLACEHOLDER — DIRECTORY SIDEBAR", "Sample Article Inline Ad", "Sample Activity Feed Ad" | Medium — all `is_active: true` with no `status` value |
| Test-looking users | 0 | Good |
| Junk entities | 4 | Low |

**The pattern to notice:** the public URL scheme (`/job/:slug`, `/org/:slug`, `/profile/:slug`) is the product's core addressability model, and it does not work for the majority of the content in it.

---

## 7. Domains and deployment

| Domain | DNS | Added | Last checked | State |
|---|---|---|---|---|
| gainpower.org | verified | 2026-08-20 | 2026-10-18 | Primary. `WaitlistDomainGuard` forces `/waitlist` here |
| campaignprofessionals.org | verified | 2026-10-30 | 2026-10-30 | Microsite. Root and signup paths redirect to `/talent-in-transition/*` |
| gainpower.app | verified | 2026-03-03 | **2026-04-12** | **Seven months stale** — recheck |
| gain-org-link.base44.app | platform | — | — | Published 2026-11-17 |

- **Unpublished changes exist** — the editor differs from what is live.
- **Visibility:** `public_without_login`. Anyone with the link can open the app without logging in, which is contradicted in practice by the code gate described in §1.
- **`www.gainpower.org`** still has the known SSL mismatch; it needs a DNS record registered in app settings.
- **Publishing** happens only through the Publish button. There is no CI-driven deploy.
- **Host-based routing is hardcoded in three places** — `MICROSITE_HOSTS` in `App.jsx`, `WaitlistDomainGuard.jsx`, and `legacyRedirects.js`. Adding a domain means editing code, not settings.

---

## 8. Ownership and access

| Fact | Value |
|---|---|
| Owner | **Another user.** The maintainer of this audit is an **editor**, not the owner |
| Collaborators | 8, with no pending invites |
| Users | 135 total — **13 admin**, 122 user |
| MFA | **Off** |

### The 13 admin accounts

`erin@gainpower.org` · `grace@gainpower.org` · `christine@gainpower.org` · `jennifer@gainpower.org` · `evie@gainpower.org` · `amy@gainpower.org` · `amy@apcampaigns.com` · `sebastian.james@digitalstrategy.group` · `keyon@leadsowing.com` · `dallas@digitalturf.net` · `darikka@digitalturf.net` · `marc@digitalturf.net` · `ericpeterson291@gmail.com`

**Thirteen admins is 10% of all users, at least six are on external agency or contractor domains, and MFA is off.** Every one of them can read all personal data, approve members, change billing fields, and delete records.

**This is the largest access-control exposure in the application.** It is also the cheapest to fix.

### What only the owner can do

Clone the app · change the plan or billing · transfer the app · delete the app · manage domains · publish.

---

## 9. Moving off Base44

| Layer | Locked in? | Migration cost |
|---|---|---|
| **Auth** | Yes — Base44 tokens, SSO (Google, Microsoft, Facebook, Apple), the MFA flow, `ProtectedRoute`, five auth pages | Replace with Auth0, Clerk or Supabase Auth. Reimplement OTP, MFA and password reset. **1–2 weeks** |
| **Entities and RLS** | Yes — 145 schemas; RLS expressed in Base44's rule DSL with `{{user.email}}` templating | Postgres with RLS policies, or application-layer authorization. Includes rewriting 40 field-level rule sets. **3–4 weeks** |
| **File storage** | Yes — `UploadPrivateFile`, `UploadPublicFile`, signed URLs, the `PrivateFileOwner` entity | S3 with presigned URLs and an ownership table. **1 week** |
| **Backend functions** | Yes — 169 Deno functions importing `npm:@base44/sdk` | Full rewrite on Node or Deno against your own data layer. **6–10 weeks** |
| **Integrations** | Partial — Stripe, Gmail and Slack are portable; `InvokeLLM`, `SendEmail` and `GenerateImage` are not | Swap the LLM and email providers. **1 week** |
| **Workflows** | Yes — 62 `.jsonc` CNCF SWF definitions | Reimplement on Temporal, Inngest or scheduled jobs. **2–3 weeks** |
| **Agents** | Yes — 12 agent configurations | Rebuild on your own agent loop. **1–2 weeks** |
| **Secrets** | Yes — 18 environment secrets | Re-provision |
| **Hosting and DNS** | Yes — three custom domains on the platform | Repoint DNS |

**Realistic total: three to five months for one experienced full-stack engineer.** The estimate is dominated by the 169 backend functions and the RLS translation. A GitHub mirror gives you the source code; it does not give you a running system, because the database, auth, storage and scheduler all live on the platform.

---

## 10. Legal and compliance

| Area | Status | Gap |
|---|---|---|
| Privacy Policy | Present and thorough (§1–14) | — |
| Terms of Use | Present | — |
| Cookie Policy | Present | **No cookie banner and no consent mode.** There are also **zero analytics tags in the code** (`base44.analytics.track` appears 0 times, no gtag, no pixel), so the policy describes tracking that is not running |
| **§9 Data retention** | "as long as your account is active… then we delete or de-identify" | **No deletion or de-identification job exists.** `PublicRequestLog` holds 28,015 rows with no retention rule. The promise is not kept |
| **§11 Rights within 30 days** | "access, correct, download or delete" | **No self-serve deletion.** There is no `deleteAccount` anywhere. Every request is a manual email to `amy@gainpower.org` |
| **§6 Consent records** | "We keep a record of your consent and opt-out" | **`GAINConsentGrant` holds 1 record** for 153 members. Consent is not actually being recorded |
| **SMS** | STOP/HELP language and "msg & data rates" appear in the Privacy Policy and on Register | **No SMS sender exists in the code at all** — no Twilio, no messaging API. Consent is collected (`sms_opt_in` on five surfaces) and never used. There is **no 10DLC campaign registration evidence**, and carriers require it before any send |
| Sensitive data (§8) | Policy promises purpose limitation | `AccessApplication` collects political views, union membership and demographics. That is consistent with the policy, and read access is correctly restricted to the applicant or an admin |

### The three promises the code does not keep

1. **A 30-day response to access, correction and deletion requests** — there is no tooling for it.
2. **Record-keeping of consent** — one row for 153 members.
3. **Retention and deletion** — no job exists.

---

## 11. Cost

| Metric | Value |
|---|---|
| Plan | **Elite 7** |
| Message credits | **4,895.82 of 5,400 remaining** (90.7%) |
| Integration credits | **9,012.41 of 200,000 used** (4.5%) |
| Reset date | 2026-12-12 |

Nothing is near a limit. Integration credit burn is low because the AI features — matchmaker, résumé parsing, career coach — are lightly used today. If the 201 pending applications are processed and AI matching runs at scale, expect that to climb. Message credits are the tighter budget at 90.7% remaining with 24 days left in the cycle.

---

## 12. Additional findings beyond the sections above

1. **The 403 automation problem (§4).** Highest impact, cheapest fix. Notifications are the connective tissue of the product; without them the platform is a set of disconnected pages.
2. **Slug coverage.** 759 jobs and 123 profiles with no slug means the public URL scheme does not work for most of the content.
3. **Admin sprawl with MFA off.** 13 admins, six on external domains, no second factor.
4. **The five-sector taxonomy migration is 90% unapplied.** Every directory filter built on the new values returns almost nothing.
5. **No observability.** No error tracking, no alerting. The 403 problem went unnoticed for weeks because nothing watches for it.
6. **Duplicate route definitions.** `OrgEdit`, `OrgDashboard` and `OrgPremiumEdit` are emitted by both the pages-config loop and explicit `<Route>` elements †. Harmless today because the wrappers match; ambiguous and error-prone tomorrow.
7. **No data retention or deletion tooling.** This blocks privacy compliance outright.
8. **71 empty entities.** Schema surface that costs maintenance attention and confuses future developers.
9. **Bus factor.** Mail sends through one person's Gmail, and the app owner is a different person from the maintainer.

---

## Ranked priorities

| # | Item | Effort | Owner needed? |
|---|---|---|---|
| 1 | Decide the gate: `LAUNCH_WINDOW_END` expired 2026-11-06. Either set `COMING_SOON_MODE = false` or publish an intentional waitlist | **1 hour** | **Yes** |
| 2 | Confirm and fix the 34 automation functions returning 403 — notifications, badges, hub sync | **1–2 days** | No |
| 3 | Generate slugs for 759 jobs and 123 member profiles | **1 day** | No |
| 4 | Cut the admin role from 13 to a justified few, and turn MFA on | **2 hours** | **Yes** |
| 5 | Finish the org taxonomy migration — 620 records on legacy `org_type` | **2–3 days** | **Yes** (the mapping needs judgment) |
| 6 | Backfill 353 org slugs and 110 missing sectors | **1 day** | No |
| 7 | Add the `/mfa` route; fix the ReferralLeaderboard and DirectoryGovernment 404s | **2 hours** | No |
| 8 | Build account deletion and a retention job to match Privacy §9 and §11 | **2–3 days** | **Yes** |
| 9 | Resolve 12 duplicate MemberProfiles and clear the 201-application backlog | **1 day** | **Yes** |
| 10 | Verify Stripe live versus test mode; move the favicon and `og:image` off the base44 domain | **2 hours** | **Yes** |

---

## What this audit does not cover

Stated plainly, so no one reads more assurance into this document than it carries:

- **Runtime behaviour of individual pages.** Routes and implementations were verified; clicks were not.
- **Stripe live versus test mode.** The keys are secrets and cannot be read from code †.
- **Whether the 34 guarded automations actually return 403.** Strongly inferred, not observed in logs †.
- **The 1,546 HIGH review findings in `security-reports/latest.json`.** Untriaged; see `TESTING_PLAN.md` §3.3.
- **Cross-tenant isolation.** `scripts/tenant-isolation-live.mjs` has never been run with a second account.
- **Accessibility.** Not assessed.
- **Mobile rendering.** Not assessed.
- **Load behaviour.** No test exists.

Every † above names the check that would resolve it. The companion `TESTING_PLAN.md` describes how those checks get run without risking production.
