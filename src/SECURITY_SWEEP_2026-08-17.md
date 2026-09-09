# Security Sweep — August 17, 2026

Scope: RLS rules on all 118 entities, field-level RLS on sensitive fields, backend function auth (service-role usage), hardcoded secrets, exposed documents/routes, real PII in prototype data.

---

## HIGH

- [x] **RESOLVED 2026-09-09 (page deleted entirely — no route, no import, no footer link remain in code).** ~~H1 — /FunderPlan2026 visible to all logged-in members.~~ Route (App.jsx ~line 672) sits inside ProtectedRoute but has no `AdminOnly` wrapper. Page is explicitly branded "Confidential Prospectus" with the $1.2M ask. Also still linked from the public footer (Layout.jsx line 624). Fix: wrap route in `<AdminOnly>` (or a funder-role gate) and remove the footer link. (Overlaps with open nav-wireframe issue — confirmed still live.)

- [x] **RESOLVED (verified 2026-09-09): function now requires admin OR `x-gain-system-key` header matching `SYSTEM_FUNCTION_KEY` env var; the spoofable `body.event` check is gone. Minor note: key comparison is `===`, not constant-time — acceptable for now, flagged for production build.** ~~H2 — `inviteOrgManager` admin check is spoofable.~~ The function decides it's an automation via `const isAutomation = !!body.event` — a client-controlled field. Any caller can pass `{"event": {"entity_id": "<org_id>"}}` and skip the admin check, triggering claim-invitation emails to any unclaimed org's contact from GAIN Power's sender. Phishing/spam vector against exactly the orgs we're trying to build trust with. Fix: verify automation invocations via a signed header or Base44's automation context, never a body field; fall back to requiring admin.

- [ ] **H3 — Real user PII is in the prototype.** 15 real AccessApplications (real names + personal emails, dated April 17 → August 15) and 7 real MemberProfiles with `is_beta: false` in `pending_approval` (Joe Lestingi, Nicolás Macri, Katherine Caudle, Elizabeth Townsend, Rafael Noboa y Rivera, Fallon Procter, jonathan.teklea). This violates the seed-data-only principle for the prototype, and real people have been waiting in the queue since spring. Decision needed: (a) export + delete and hold for production launch, (b) respond/approve them as early beta users, or (c) close the front door (waitlist form) until launch. RLS does protect these records (own-email or admin read), so exposure is contained — the issue is data-governance + the human queue.

## MEDIUM

- [x] **RESOLVED 2026-09-09.** Pre-check found client reads in CheckoutPage.jsx and Join.jsx. Fixed by: (1) new backend function `validateCoupon` (auth required, exact-code lookup, generic error for all invalid states — no enumeration, returns only code/type/value/applies_to/description); (2) both pages rewired to it; (3) Coupon entity read RLS locked to admin. AdminJobOrders.jsx reads directly but is admin-only — unaffected. ~~M1 — Coupon entity `read: true`.~~ All coupon codes (including FREE2026 and DEMOCRACYFREE), discount configs, and usage counts are enumerable by any user via direct entity query. Backend redemption (`redeemFreeJobCoupon`) uses service role, so read can likely be locked to admin — but check first whether any client-side flow reads Coupon directly for validation before changing.

- [x] **RESOLVED (verified 2026-09-09): update rule now requires `data.sender_email == {{user.email}}` or admin.** ~~M2 — Message RLS `update` rule too broad.~~ Any conversation participant can update *any* message in the conversation, not just their own (update rule checks conversation membership, not `sender_email`). Enables editing other people's DMs. Fix: update should require `data.sender_email == {{user.email}}` (plus admin).

- [x] **RESOLVED 2026-09-09: FeatureRequest and TechnologyProduct were already fixed (verified); AwardNomination and AccessApplication admin_notes now have field-level read+write admin RLS.** ~~M3 — `admin_notes` readable by non-admins on several entities~~ (no field-level read RLS):
  - `FeatureRequest` — entity read is `true`, so admin notes are visible to everyone. Worst of the set.
  - `TechnologyProduct` — approved records are public; admin_notes ride along.
  - `AwardNomination` — approved nominations public; admin_notes has write-only field RLS, read unprotected.
  - `AccessApplication` — applicants can read admin_notes on their own application.
  Fix: add field-level `read: {user_condition: {role: admin}}` to admin_notes on all four (match the pattern already used on MemberProfile.admin_notes).

## LOW

- [x] **RESOLVED 2026-09-09: route wrapped in `<AdminOnly>`.** ~~L1 — /Analytics route lacks `AdminOnly`.~~ RLS limits what a non-admin actually retrieves, so data exposure is minimal, but the page is platform analytics and every neighboring Admin* route is wrapped. Wrap for consistency/defense-in-depth.

---

## PASSED (verified clean)

- No hardcoded secrets anywhere in the repo — all keys via `Deno.env.get` (Stripe, webhook secret, GAIN ID gate secret).
- Stripe webhook verifies signatures (`constructEventAsync` with `STRIPE_WEBHOOK_SECRET`).
- `verifyGAINIDAccess` uses constant-time secret comparison.
- Field-level RLS correctly protects: MemberProfile phone_number / alternate_emails / admin_notes / user_email; SlackWorkspace.bot_token (admin-only); Organization stripe_customer_id / stripe_subscription_id / claimed_by_email.
- High-risk service-role functions properly gated: `updateOrgData` (admin), `reviewOrganizationClaim` (admin), `secureResourceDownload` (auth + purchase check).
- SalaryReport: individual reports readable only when approved; create bound to author.
- Messaging read/create rules correctly scoped to conversation participants.
- SpamLog, PublicRequestLog, SurveyResponse, AccessCode, TrainingRequest, SiteFeedback locked to admin.

## Remediation buckets

- **Claude-fixable via MCP now:** ~~M1, M2, M3, H1, L1, H2~~ ALL RESOLVED as of 2026-09-09.
- **Amy decision required first:** H3 (what to do with real applicants) — **STILL OPEN, the only remaining item from this sweep.**
