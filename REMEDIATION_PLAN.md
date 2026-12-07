# GAIN Power — Remediation Operating Plan

**App:** GAIN Power (this app, app ID `698df6f8e4033c78a98bc691`)
**Prepared:** 2026-12-07
**Source documents:** GAIN Power Sandbox Review After-Action Report (2026-12-07); Base44 Remediation Brief
**Status:** Plan for execution. No code changed by this document.

---

## 0. What this is

The sandbox report describes defects found in a clone built from this repository. Because the clone
inherits this source, its findings apply here. Every claim below was re-checked against **this repo's
files today**; where the report's wording over- or under-states what the code does, the correction is
noted. Nothing here has been tested against deployed behavior.

This plan replaces the clone brief's task list with one adapted to this app. It adds what the brief
omitted: an explicit isolation step, cross-user verification, and the decisions only you can make.

---

## 1. Verified finding register

| # | Finding | Status in this repo | Evidence |
|---|---|---|---|
| 1 | Organization membership rebound through email match | **Confirmed, narrower than reported.** Emails are restricted to `VerifiedEmail` rows bound to the caller's own `gain_id`, so exploit needs a recycled/reassigned verified address. Still a silent rights transfer. Also: these are **read handlers that write**. | `base44/functions/getMyOrganizations/entry.ts:42`, `base44/functions/getMyOrgAccess/entry.ts:55`, verified-email gate at `:31` / `:38` |
| 2 | Org reads expose unpublished records and contact emails | **Confirmed.** Read rule admits anything not archived/removed (pending, unlisted). `contact_email` has no field-level read rule. | `base44/entities/Organization.jsonc` (read RLS; `contact_email`) |
| 3 | Resume signing skips applicant-ownership check | **Confirmed, and deliberate in the comment.** Manager path bypasses `callerOwnsPrivateFile`; `analyzeJobApplication` signs with only `canManageOrg`. `resume_url` is applicant-editable, so provenance is not established. | `getApplicationResumeUrl/entry.ts:44-55`, `analyzeJobApplication/entry.ts:33-37` |
| 4 | Payment fulfillment repeats on redelivery | **Confirmed.** `job_order` branch creates an order and increments credits with no dedupe. **The dedupe pattern already exists elsewhere in this repo** — use it as the template. | `stripeWebhook/entry.ts:342-360`; contrast `finalizePaidJobOrder/entry.ts:66-67` |
| 5 | Manual feed sync bypasses approval | **Confirmed.** Single-org branch checks membership only; bulk branch filters `careers_feed_status: approved`. | `syncOrgJobs/entry.ts:196-204` vs `:211` |
| 6 | Marketplace confirmation can restore a removed listing | **Confirmed, including a precedence bug.** Guard is `!org \|\| archived && !staleMarker`; any stale marker forces `listing_status: 'public'`. Identity filter tests `inactive`/`archived`, but the schema uses `active`/`suspended`/`deleted`. | `markMarketplaceListingFresh/entry.ts:9, 37-51`; `GAINIdentity.jsonc:29-37` |
| 7 | Managers cannot save org edits | **Confirmed — and this is a live functional break, not only a permission gap.** `Organization.update` is admin-only; three screens write directly. | `src/pages/OrgEdit.jsx:250`, `src/pages/EmployerBrandEdit.jsx:111`, `Organization.jsonc` update RLS |
| 8 | Employer screens lack JobApplication permissions | **Confirmed.** Read/update admit candidate, creator, admin only. Screen filters, updates status, notes and rating directly. | `src/pages/JobApplications.jsx:271, 315, 320, 325`; `JobApplication.jsonc` RLS |
| 9 | Publish gate skips `base44/shared` | **Confirmed.** Registry also lacks `CRM_DIRECT_URL`, `CRM_DIRECT_SECRET`, `ATS_PROVISION_URL`. | `scripts/security-publish-gate.mjs:16-33`; `security/secrets-registry.json` |

### Corrections to the clone report

1. **`crmDirectSend.ts` is currently inert, and the source looks redaction-damaged.** The guard is
   `if (url !== '******' || !secret) return not_configured` — a literal six-asterisk string compared to
   the URL. As written, the sender cannot post unless the env value is literally `******`. That is
   *safe* but it means the integration is silently dead. **Do not fix it by pasting a production URL.**
   It also hardcodes `source_app_id: '698df6f8e4033c78a98bc691'` — correct here, dangerous if ever
   copied to a clone. Line ~35.
2. **`updateOrgData` is not an org save path.** It is a one-off admin migration tool: it fetches a
   public `.docx` spec (hardcoded media URL containing this app's ID), runs `InvokeLLM`, and bulk-writes
   organizations. Do not extend it for manager editing, and consider retiring it plus
   `orgMigrationDryRun` before public release.
3. **`syncOrgJobs` contains unreachable code:** `const systemKey = null;` makes the system-key branch
   impossible; scheduled runs depend entirely on an admin session. Cleanup, not a vulnerability.
4. **Finding 7 and 8 are the product, not just the permissions.** Org managers cannot save a profile or
   see applications today. For an organization-facing platform this is the most practical blocker.

### Data facts (read-only, production, today)

- Organizations: **717** total · **329** public and approved · **387** unlisted · **12** pending approval · **1** archived/removed.
- Consequence for finding 2: tightening entity reads to public+approved hides **388 records** from
  ordinary users. Managers must keep access through the function path, not the entity.

---

## 2. Decisions I need before code

Each has a recommended default; reply "defaults" to accept all.

- **D1 — Manager-editable organization fields.** Recommend: identity/description (`tagline`, `about`,
  `logo`, `cover_image`, `website`, `primary_location`, `social_*`), service footprint
  (`states_served`, `geography_*`, `languages_served`, `client_focus`, `issue_focus`,
  `program_tactic_focus`, `org_values`), operations (`hiring_status`, `currently_seeking`,
  `accepts_volunteers`, `offers_*`, `team_size*`, `availability_status`, `pricing_*`), media
  (`portfolio_photos`, `portfolio_videos`, `press_mentions`, `culture_video_url`), links
  (`donate_url`, `scheduling_link`, `annual_report_url`, `rate_sheet_url`), and `contact_email` /
  `show_contact_email`. **Protected:** `status`, `listing_status`, `verification_*`, `is_verified`,
  `featured`, `hidden_from_gainpower`, `claim_status`, `claimed_by_*`, `slug`, `org_name`,
  `membership_*`, `modules`, all `*_credits` / `job_*` / `stripe_*` / `crm_*`, `ein`,
  `fec_committee_id`, `state_filings_url`, counters.
- **D2 — What "public" means.** Recommend `listing_status = public` **and** `status = approved`.
- **D3 — Contact email visibility.** Recommend hidden from general readers unless
  `show_contact_email = true`; always visible to that org's managers and platform admins.
- **D4 — Legacy `org_type` values.** Recommend keeping `academic`, `company`, `nonprofit`,
  `political` in the schema and adding them to the shared taxonomy as documented legacy mappings.
- **D5 — Talent-in-transition intake.** The handler is right (it requires a member profile, line 74);
  the regression fixture is stale. Recommend fixing the test, not the handler.
- **D6 — CRM direct sync.** Recommend leaving it disabled and removing the dead path, or making it
  fail closed with an explicit `disabled` reason. No production URL in source, ever.

---

## 3. Sequencing

**Phase 0 — establish truth (no code).** Record this app's identity and which outbound integrations
are live; list every workflow that sends email or calls CRM/ATS/hub-sync; decide D1–D6. Confirm what
"preview against the Test database" actually does for function invocations before relying on it for
isolation.

**Phase 1 — close the boundary (T1, T4, T5, T3).** Low blast radius, highest cross-tenant risk.

**Phase 2 — restore authorized work (T2, T6, T7).** Same architecture as Phase 1's write side; this is
what makes the org product function.

**Phase 3 — money (T8).** After the write paths exist, so credit grants land in one place.

**Phase 4 — make the tooling tell the truth (T9) and verify cross-user.**

---

## 4. Tasks (one per message)

Every task begins with: `Standing rules still apply.` Standing rules: do not publish; do not write,
backfill or delete data without approval; no outbound calls to Stripe/CRM/ATS/email/hub-sync, even as a
test; do not change secrets; do not loosen any permission rule; change only what the task needs; never
report a test as passed unless it was run.

### T1 — Membership binding
```
REQUIRED: Never replace a non-empty gain_id with a different one. Link a legacy membership only when its
gain_id is empty and its email is a verified VerifiedEmail of the caller. A conflicting row grants no
access, is not returned, and is not modified.
Apply to getMyOrganizations:42, getMyOrgAccess:55, and every function that matches OrgMembership by
user_email (markMarketplaceListingFresh.canManage, syncOrgJobs:193, others found by search).
Move the backfill write out of read handlers into an explicit admin-only function; reads must not write.
TEST: row bound to GAIN_A, caller GAIN_B with same email -> unchanged, no access.
TEST: unbound row + verified email -> linked once. Unverified email -> no link.
```

### T2 — Resume provenance
```
FIRST: report how many existing applications have a resume_url with no PrivateFileOwner row for the
applicant, and how the apply flow records ownership today. Do not backfill. Wait.
REQUIRED: Bind each application's resume to an applicant-owned upload at submission and update.
Before signing, for any caller including org managers, require that the file belongs to the
application's candidate_email. Apply the same check in analyzeJobApplication.
TEST: application pointing at another person's file -> manager 403, nothing signed.
TEST: applicant's own file -> own-org manager 200; other-org manager 403.
```

### T3 — Organization read privacy
```
FIRST: confirm with the data that tightening reads to public+approved hides 388 organizations
(717 total, 329 public+approved, 387 unlisted, 12 pending) and list the surfaces that would lose them.
Wait for approval.
REQUIRED: Entity read = admin OR (listing_status public AND status approved). contact_email field read =
admin OR show_contact_email true. Manager access to their own org comes from the membership-checked
function path, not the entity.
TEST: unrelated user cannot read a pending or unlisted org, or a hidden contact_email.
TEST: manager still reads their own org through the function; admin reads everything.
```

### T4 — Removed listings
```
REQUIRED: A manager may undo only automatic staleness archiving. Reject when listing_status is removed,
archived or suspended, or when status is suspended/archived without a staleness marker -> 409, nothing
written. Fix the precedence bug in the current guard. Use the schema's actual identity statuses
(active, suspended, deleted); suspended and deleted cannot act.
TEST: removed org with an old staleness marker -> 409, no write.
TEST: auto-archived org -> restored to public. Suspended identity -> 403.
```

### T5 — Feed approval
```
REQUIRED: Every sync path, manual included, requires careers_feed_status = approved and an available
organization with an active sync entitlement.
TEST: pending feed invoked with org_id -> rejected, no Job created.
SEPARATELY: report the unreachable systemKey branch; do not change its behavior in this task.
```

### T6 — Authorized organization save
```
FIRST: propose the final field allowlist per D1 and wait for approval.
REQUIRED: Create one backend function (not updateOrgData — that is a retired migration tool) that
checks canonical membership for the org and writes only allowlisted fields. OrgEdit, EmployerBrandEdit
and OrgPhotoEditOverlay call it. Entity update stays admin-only. Protected fields rejected with 403.
TEST: manager saves an allowed field; manager cannot change a protected field; other org's manager
refused; admin allowed.
```

### T7 — Employer application access
```
REQUIRED: Managers can list applications for their own organization and change status, notes and
rating only, through an authorized backend path. No other fields. Notes and ratings stay hidden from
applicants (field-level read rules). Entity-level rules keep candidate/admin read.
TEST: applicant, own-org manager, other-org manager, admin — four cases, correct visibility each.
```

### T8 — Payment replay
```
REQUIRED: Each checkout session is fulfilled once, including concurrent delivery and retry after
partial failure. Use the pattern already in finalizePaidJobOrder:66-67 as the template, and state what
guarantees uniqueness on this platform — if nothing does, say so and propose the anchor record
(e.g. a ledger row keyed by stripe_session_id created before side effects).
Review every branch: job_order, buy_credits, digital_resource, event tickets, ad placement,
feature_job, individual/org membership, receipts.
TEST: same event delivered twice, mocks only -> one order, one credit grant, one receipt.
TEST: two concurrent deliveries -> one fulfillment, one clean rejection.
```

### T9 — Tooling truth
```
a) Scan base44/shared in the publish gate. Report missing registry names; add no values.
b) Add the four legacy org_type values to the shared taxonomy as documented mappings; update the test
   to accept legacy values. Wait for approval of the mapping.
c) Fix the talent-in-transition regression fixture (handler is correct: profile required, line 74).
d) Resolve the crmDirectSend '******' guard per D6; remove the hardcoded app ID in favor of config.
THEN run npm run verify:full and report results, including anything still failing.
```

### T10 — Cross-user verification
```
With synthetic accounts on the clone/test data only, demonstrate for each fixed path:
applicant, another member, own-org manager, other-org manager, platform admin, suspended identity,
unlisted org, administratively removed org.
Report a matrix of expected vs actual. No production data, no real email, no real payment.
```

---

## 5. Verification

| Command | Proves | Current state |
|---|---|---|
| `npm run verify` | static + build | passes |
| `npm run verify:full` | build + regression scripts | passes with warnings |
| `npm run test:taxonomy` | schema vs shared taxonomy | **failing** (four legacy values) |
| `node scripts/talent-transition-regression.mjs` | intake contract | **failing** (stale fixture) |
| `npm run security:gate` | secrets registry vs code | passes; does not scan `base44/shared` |
| `npm run security:full` | sentinel scan | 0 critical, 1,576 review flags |
| `npm run typecheck` | types | run per change |

A passing build is not evidence of handler authorization. Every task above carries handler-level
negative tests for that reason.

---

## 6. Definition of ready for public

1. Each finding closed by a test that fails before the fix and passes after.
2. Cross-user matrix (T10) demonstrated on the clone; no reliance on RLS alone.
3. No live outbound integration enabled without a verified destination and an explicit decision.
4. Org managers can save their profile and work applications (findings 7, 8).
5. Duplicate payment delivery produces one fulfillment.
6. Taxonomy and intake tests green or consciously waived with a written reason.
7. `AGENTS.md`, `SECURITY_PROTOCOL.md`, `PRODUCTION_READINESS.md`, `DEVELOPER_HANDOFF.md` reconciled
   with what the code actually does; one-off migration tools retired.
8. Rollback point recorded before the first deploy.

---

## 7. Out of scope

Content, SEO, marketing, pricing decisions, and the demo-data question. This plan is authorization,
privacy, payment integrity, and the two broken employer workflows.
