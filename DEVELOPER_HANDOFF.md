# GAIN Power — Developer Handoff Document

_Last updated: 2026-10-23. Written for an incoming developer taking over this codebase._

---

## 1. What we're building

GAIN Power (https://gainpower.org) is a **gated, invitation-only professional network for the pro-democracy ecosystem** — campaign staff, organizers, nonprofit leaders, vendors, technologists, and funders. It is one product in a family of connected tools called the **GAINiverse** (Career Center, Democracy University, RootsCamp, Global GAIN, Substack publications, etc.).

The platform in one sentence: **a member directory + organization directory + job board + service-provider marketplace + community space**, with paid membership tiers, admin approval gates everywhere, and a strict security posture.

Core business model:
- **Individual memberships** (free / monthly / annual) via Stripe
- **Organization memberships** (essentials → leadership tiers) unlocking job-posting credits, careers-page sync, ATS features, distribution boosts
- **Transaction revenue**: job posts, gig orders, digital resources, event tickets, ad placements, promoted content boosts
- Values that shape every feature: vetted-identity membership, member privacy, and a hard "no AI-generated imagery" rule.

---

## 2. Tech stack & architecture

- **Stack**: React 18 + JavaScript (JSX) + Tailwind CSS + Vite, on the **Base44 platform** (backend-as-a-service: auth, entities/DB, functions, workflows, hosting, publishing).
- **Frontend**: `src/pages/` (~210 page components), `src/components/` (feature folders), `src/Layout.jsx` (global shell: header nav, footer, ad slots, chat widget), `src/App.jsx` (router with explicit routes + a legacy `pages.config.js` loop).
- **Data**: JSON-schema entities in `base44/entities/*.jsonc` (~140 entities). Every entity has an `rls` block (row-level security) — this is mandatory, non-negotiable.
- **Backend**: HTTP handlers in `base44/functions/{name}/entry.ts` (~150 functions). Shared logic in `base44/shared/*.ts`. Deno-style runtime.
- **Automations**: workflows in `base44/workflows/*.jsonc` (~50: badge processors, notifications, digests, job expiry, hub syncs).
- **Email**: MJML templates in `base44/emails/`. `PasswordReset`, `UserInvite`, `AccessApproved`, `EmailVerification` are raw HTML platform emails; everything else is MJML.
- **Auth**: platform-owned (email/password + Google/Microsoft/Facebook SSO), wrapped in `src/lib/AuthContext.jsx` with a **GAIN ID** identity layer (`GAINIdentity`, `GAINIdentityLink`, `GAINConsentGrant` entities + `verifyGAINIDAccess`, `ensureGAINIdentity` functions).
- **Payments**: Stripe (checkout, subscriptions, webhook at `base44/functions/stripeWebhook/`, portal sessions). Keys are platform secrets — never in code.
- **Integrations**: OAuth connectors (Gmail, Slack bot, LinkedIn), external ATS feeds (Greenhouse/Lever/Rippling/etc.), Mobilize event feeds, GAINiverse hub sync.

**Key platform fact**: the app is published from the Base44 editor (Publish button), not from git/CI. `pages.config.js` is frozen — it only routes OLD pages; every new page needs an explicit `<Route>` in `src/App.jsx`.

---

## 3. Current state — what's implemented and working

### Access & gating (the core of the product)
- **Coming-soon mode is ON** (`COMING_SOON_MODE = true` in `src/App.jsx`): signed-out visitors only see `/landing`, `/waitlist`, `/apply`, auth, and legal pages. Flip to `false` at launch.
- **Application funnel**: `/Apply` → `submitAccessApplication` backend function → admin review in `AdminApplications`. Strictly **manual admin approval**; tier computed at submission (Standard / Fast-track / Instant via `DomainAllowlist`).
- **Anti-spam / vetted identity**: alias/relay-email blocking (SimpleLogin, Firefox Relay, etc.), Turnstile bot protection, honeypots, rate limiting via `PublicRequestLog`, disposable-email checks (`SpamLog`, `abuseGuard.ts`).
- **Geographic gating**: `RegionGate` page + `detectRegion` function; visitors from unsupported regions can use bypass codes (`AccessCode`) or waitlist. Foreign waitlist applications are flagged for review (`geo_flagged`), not blocked. `GeoAllowlist` for manual exemptions.
- **Profile-completion gate**: `src/Layout.jsx` requires approved members to have phone, email, location, and employer filled before using the platform; pending members are held at `/PendingApproval`.
- **Registration**: email/password → OTP verification → login; Google SSO works (Microsoft/Facebook/Facebook configured but untested). Known gap: Google Sign-In button on Login page errors (config).

### Members
- `MemberProfile` entity with ~90 fields; public profile at `/profile/:slug` (legacy `/user/:slug` and `/member/:slug` redirect). Profile editor at `/MemberProfileEdit` (Basics tab holds all submission requirements).
- Advisors opt-in (`BecomeAdvisor`) → admin approval → advisor directory (`/people?tab=advisors`, `/advisor/:id`, `OfficeHours`, `MySessions`).
- Skills endorsements (`SkillEndorsement`), recommendations (`Recommendation` + verification flow), connections, follows, messaging (`Message`, `Conversation`), badges (`Badge` + badge-processor workflows).
- Talent pool: members control visibility (named/anonymous/hidden) surfaced to partner employers; blocklists.

### Organizations
- `Organization` entity (~150 fields, five-sector taxonomy: government/political/nonprofit/business/media — see `src/FIVE_SECTOR_DIRECTORY_TAXONOMY.md` and `src/lib/organizationTaxonomy.js`).
- Org profiles at `/org/:slug`; claims flow (`OrganizationClaim`, `submitOrganizationClaim`, admin review); EIN as the permanent verification join key; FEC/ProPublica verification fields.
- Membership tiers gate entitlements via the `modules` array (job_posting, ats, careers_page_sync, etc.) — **gating code always checks `modules`, never `membership_plan`**.
- Careers-page auto-sync for paid orgs: org submits a careers feed URL → admin approval → nightly sync workflow parses Greenhouse/Lever/Rippling/YM Careers/Workable/custom HTML (`syncOrgJobs`, `Nightly Org Job Feed Sync` workflow).

### Jobs & careers
- Public job board `/jobs` (filters, alerts, saved searches) + detail pages with SEO-friendly slugs (`/job/:slug`).
- Posting flow: credit enforcement (`enforceJobPublishCredit`, `consumeJobPostCredit`), feature/boost upsells, Stripe checkout, admin approval queue (`AdminJobs`).
- Job applications with 1-Click Apply (private resume URIs + `PrivateFileOwner` + `secureResourceDownload`), interview scheduling, AI resume review, career agent (LLM-backed), salary benchmarking, swipe-style mobile discovery.
- Career Center jobs are synced in from an external GAINiverse service (`syncCareerCenterJobs` + `Sync Career Center Jobs` workflow).

### Marketplace, RFPs & procurement
- Provider marketplace (`/marketplace`, `ProviderService`, `MarketplaceTag`, `ServiceCategory`), shortlists, compare, listing manager with 180-day freshness lifecycle (auto-archive + reminder thresholds via `processMarketplaceFreshness`).
- Standard RFPs: standardized solicitation templates + rubric scoring (`RFP`, `Proposal`, `ProposalScore`, `RubricTemplate`, `base44/shared/rfpScoring.ts`); vendors keep reusable answers in `VendorAnswer`.
- Gigs (freelance packages with commission), digital resources marketplace, ad placements (`Advertisement` with placements across the site), promoted content boosts.

### Community, content & events
- Activity feed (`/ActivityFeed`) with member posts, org posts, reactions, comments, promoted cards interleaved; daily prompts.
- Events: calendar, RSVPs, ticketed events with Stripe checkout, reminders, Mobilize America feed integration.
- Thought leadership articles, guides, resources hub, trainings, polls, awards program (nominate → vote → winners → badges/referral points).
- Editorial "Writing" hub aggregating Substack publications and a LinkedIn newsletter.

### GAINiverse integrations
- `hubSync` pushes engagement events (posted_job, became_member, etc.) to the GAINiverse hub with idempotency (`HubSyncAttempt`); ~10 per-event workflows + backfill function.
- Server-to-server GAIN ID gateway (`GAIN_ID_GATE_SECRET`, `verifyGAINIDAccess`) for cross-app identity.
- External ATS provisioning (TalentFlow) via `atsProvision.ts` / `provisionAtsForOrg` — **incomplete, see roadmap**.

### Admin back office
- ~50 admin pages under three menus (CRM & Users, Content & Site, System & Security): unified CRM, taxonomy review queue, org enricher (AI-assisted record building), moderation queue, spam log, domain allowlist, revenue dashboard, security publish gate, email template management, share-image tooling, etc.

### Site & design
- Design language: **bold activist energy** — black/white base, cyan `#12ccf7` primary accent, lime `#bffa30` secondary, condensed display headlines (Anton for headings, Caveat accents, Poppins body), full-bleed real photography.
- B&W minimalist sidebars/cards; neutral palettes; no gradients, no MySpace-style clutter.
- **Hard rule: no AI-generated images anywhere** — real stock photos, uploads, or in-app SVG/CSS only (see AGENTS.md).

---

## 4. Patterns & rules a new developer must follow

1. **Read `AGENTS.md`, `SECURITY_PROTOCOL.md`, and `PRODUCTION_READINESS.md` before any meaningful change.** Security is part of definition of done; `npm run verify` after changes.
2. **Every entity gets an `rls` block in the same edit that creates it.** Never leave platform-default open access. Owner-scope person records; publish-status-gated public records; admin-only privileged fields (RLS on field level is supported and used extensively).
3. **No secret reads without registered secrets.** All env vars must be registered (see Secrets in the app dashboard). Never hardcode keys. Never commit secret values.
4. **URL sanitization**: all user-controllable external links go through `safeUrl` (`src/lib/safeUrl.js`) — http/https only, same-origin relative paths allowed. All user HTML goes through `sanitizeHtml`.
5. **Uploads**: end-user uploads default to `UploadPrivateFile` (stored privately); public storage only for org logos/member headshots that logged-out visitors must see. Private files are tracked with `PrivateFileOwner` and served via signed URLs (`secureResourceDownload`).
6. **Entitlement gating**: check `Organization.modules`, never `membership_plan`.
7. **Routing**: new pages get an explicit `<Route>` in `src/App.jsx` wrapped in `LayoutWrapper` (the pagesConfig loop no longer picks up new pages). Public routes must be added to `PUBLIC_PATHS`/`isPublicRoute` too. Register all four auth routes if touching auth.
8. **Content**: no em-dashes in email copy; emails are MJML with the GAIN Power brand theme (black header, cyan primary); every email link points at the app's live URL.
9. **No AI image generation** anywhere in the product (hard, site-wide).
10. **Member-only submission forms**: all feedback/interest forms require membership.

---

## 5. Known issues (as of this writing)

- **www.gainpower.org SSL failure** (`ERR_SSL_VERSION_OR_CIPHER_MISMATCH`) — the `www` subdomain is not connected/redirected; only apex `gainpower.org` and `gainpower.app` are DNS-verified. Fix from the app dashboard **Domains** page: connect `www.gainpower.org` or redirect it to the apex.
- Security scan has 11 open critical findings, mostly test/noop entities (`_Noop`, `_Noop2`, `_TempNeverUse`, `NoopTest`) and entity RLS gaps (`FeatureVote`, `JobApplication`) — these are flagged in `SecurityPublishGate`.
- Platform robots.txt overrides the app's custom `public/robots.txt`.
- Stripe live webhook validation still needed; CheckoutSuccess handoff needs a live card test.
- Email/password registration → OTP flow wiring needs end-to-end verification.
- Google Search Console not connected (SEO score is otherwise 95/100).
- Pre-existing DOM nesting warnings in JobCard; some org logos broken in the directory; occasional organization profile hydration failures.
- Site-wide horizontal scroll (~32px) on mobile from header overflow.
- Unpublished editor changes exist — the live site is behind the current code until the next Publish.

---

## 6. Roadmap — prioritized open work

### Launch blockers
1. Flip `COMING_SOON_MODE` to false at launch (after the items below).
2. Fix `www.gainpower.org` (connect or redirect — Domains page).
3. Resolve the open security-scan findings (delete noop entities, close RLS gaps) via `SecurityPublishGate`.
4. Finish and verify the email/password registration + OTP flow end-to-end.
5. Live-test Stripe checkout → CheckoutSuccess → webhook reconciliation with a real card.
6. Regression-test core workflows: login, job search/apply, admin approval, membership purchase.

### High priority
- **ATS provisioning** (`base44/shared/atsProvision.ts` is incomplete): finish `provisionAtsCompany` integration into `stripeWebhook`, and complete the admin-only `provisionAtsForOrg` function.
- Careers-feed auto-sync limited to paid-tier orgs (enforce tier in feed submission/approval).
- Job posting workflow documentation for end users (help docs + walkthrough).
- Help center expansion: navigation guides, profile editor helper text, explicit "Profile Title" requirement labeling.
- Audit text input/textarea visibility/contrast globally (dark-mode readability).
- Move the dashboard feed to its own page and link it from the hero.

### Medium priority
- Directory polish: finalize `Directory.jsx` card grid, enforce alphabetical sort on directory listings, fix broken org logos.
- Marketplace: most listed orgs lack active `ProviderService` records — bulk-import/creation needed.
- Referral failed-payment dunning flow for Stripe subscriptions.
- Monthly community-access subscription: define price/strategy, reconcile `Join.jsx` with live Stripe pricing, activate the route.
- Advisor experience section UI overhaul on `MemberProfileView`; connection-button fixes.
- `listFairUseFlags` admin function implementation; finish the fair-use review queue.
- Replace remaining AI-generated background videos with real stock photography (JobDetail, ThoughtLeadership).

### Later / exploratory
- 'Manage Pages' hub functionality definition.
- DailyPrompt aesthetic refinement to match the minimalist style.
- Google Ads / marketing promotion of the published site.
- Continued GAINiverse hub sync coverage and backfill.

---

## 7. Map of the repository (where to look)

| Path | Contents |
|------|----------|
| `src/App.jsx` | Router: public routes, protected routes, admin gates, coming-soon mode |
| `src/Layout.jsx` | Global shell: nav, footer, ad slots, profile-completion gate |
| `src/pages/` | ~210 page components (inventory: `src/PAGES_INVENTORY.md`) |
| `src/components/` | Feature components (feed, directory, org, rfp, crm, admin, shared…) |
| `src/lib/` | AuthContext, safeUrl, sanitizeHtml, orgTiers, taxonomy, redirects |
| `base44/entities/` | ~140 entity schemas with RLS |
| `base44/functions/` | ~150 backend functions |
| `base44/shared/` | Reusable server modules (abuseGuard, security, membershipTiers, rfpScoring…) |
| `base44/workflows/` | ~50 automations (badges, notifications, digests, syncs) |
| `base44/emails/` | MJML email templates |
| `src/STYLE_GUIDE.md` | Design tokens and the bold-activist design language |
| `src/SITEMAP.md`, `src/NAVIGATION_WIREFRAME.md` | Routes, aliases, nav structure |
| `src/FIVE_SECTOR_DIRECTORY_TAXONOMY.md`, `src/ORG_DIRECTORY_TAXONOMY_SPEC.md`, `src/MEMBER_ROLE_TAXONOMY_AND_REGISTRATION_SPEC.md` | The taxonomy systems |
| `src/ANTI_SPAM_AND_PLATFORM_TRUST_PLAN.md`, `src/BASE44_SECURITY_PLAYBOOK.md`, `SECURITY_PROTOCOL.md`, `PRODUCTION_READINESS.md`, `AGENTS.md` | Security & process (read first) |
| `GAIN_Power_Scaling_Business_Plan.md` | Business plan and revenue model |
| `scripts/` | Regression/security verification scripts (`npm run verify`) |

---

## 8. First-week orientation checklist

1. Read `AGENTS.md` → `SECURITY_PROTOCOL.md` → this document.
2. Get the app open in the Base44 editor; sign in as the builder/admin user; walk the `/Apply` → approve → profile → dashboard flow.
3. Read `src/App.jsx` fully — the routing model (public/protected/admin gates, coming-soon mode) explains half the platform's behavior.
4. Pick one entity (e.g. `MemberProfile` or `Organization`) and study its `rls` block — the permission model is the most important thing not to break.
5. Browse `AdminDashboard`, `AdminApplications`, `AdminOrgs` to see the operational side.
6. Run `npm run verify` to see the current security posture locally.
7. Take a small task from the "High priority" list above before touching anything launch-blocking.