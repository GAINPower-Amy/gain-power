# GAINPower.app Production Readiness Dashboard

## Profile and organization navigation cleanup — November 15, 2026

- Personal profile editing now has one entry point: MemberProfileEdit. CandidateProfile retains saved jobs and endorsement approvals and links to that editor; the second, partial profile form was removed. Existing routes and records are preserved.
- Desktop and mobile links use consistent destinations. OrgDashboard labels View Profile / Edit Profile, distinguishes employer branding, links to existing directory listings before creation, and handles loading/failure separately from an empty organization list.
- UI files affected: src/pages/CandidateProfile.jsx, src/pages/OrgDashboard.jsx, src/Layout.jsx. No entities, permissions, identity resolution, backend writes, or organization authorization changed. Existing bookmark and endorsement queries/actions are retained.
- Rollback: checkpoint "Before profile and organization navigation cleanup" (6af9ae382bbe9e02b89ce09e).
- Full verification found two secret-pattern false positives in public ActBlue embed IDs. Their visitor-visible iframe use was inspected; constants in src/data/programFundraising.js and their two consumers were renamed from FORM_TOKEN to FORM_EMBED_ID. No identifier value or form behavior changed.
- Full verification passed after that correction: 36/36 security regressions; platform scan 0 CRITICAL / 0 HIGH; release gate 0 blocking failures. Full Sentinel has 0 CRITICAL and 1,546 generic HIGH review findings across the existing app, so this is not a whole-platform security clearance.
- Reviewed findings in changed UI files: bookmark ownership remains enforced by created_by_id RLS; SkillValidation reads/updates remain scoped by member_email/admin RLS; existing email filters and endorsement approval behavior are retained, not redesigned. SkillValidation field-level protections and broader cross-user testing remain follow-up security work. Layout's existing access-application email lookup and preview redirect are unchanged.
- Signed-in browser testing of profile saving and organization management remains required before publication. Existing launch blockers below still apply.


## Current authentication decision — October 27, 2026

Amy approved Base44-native authentication in place of Auth0/GAIN ID sign-in. Native verification, recovery and member/organization approval boundaries remain required. Permanent internal gain_id values remain CRM identifiers. See NATIVE_AUTH_CRM_ROLLOUT.md for affected files, privacy checks and rollback. The earlier audit below is historical; its Auth0-only assumption is superseded. Manual cross-user RLS and signed-in onboarding tests remain outstanding, so this change does not declare the whole platform ready for broader launch.

**Audit date:** 2026-09-18  
**App:** GAIN Power  
**Base44 app id:** `698df6f8e4033c78a98bc691`  
**Purpose:** Living launch-readiness control document. Update this file when a blocker is fixed, a new blocker is found, or a core workflow changes.

## Executive status

**Overall: 🔴 NOT READY FOR WIDER PRODUCTION LAUNCH YET**

The application is substantially more mature than a prototype: it builds successfully, has a strong security protocol, has automated security regression checks, and the core Jobs / Organizations / Marketplace / People systems all exist.

However, launch should remain blocked until the organization-management authorization model is closed and adversarially tested. The current approved claim workflow is strong, but legacy/direct entity permissions can bypass it.

### What is already strong

- Production build succeeds.
- Security protocol, publish gate, RLS verification guide, anti-spam plan, and agent instructions already exist.
- Full automated run reports **0 CRITICAL** findings.
- Targeted security regression suite passes **36/36** checks.
- Auth architecture is designed around GAIN ID / Auth0.
- Organization claims are designed to require a completed personal profile, verified email, attestation, and admin review.
- Sensitive organization fields such as claim status, verification status, Stripe IDs, CRM fields, and membership fields have field-level restrictions.
- Job publication status is protected and normal users publish through the server-side `setJobStatus` workflow.
- Job detail rich text is sanitized with DOMPurify.
- The current router has **198 route declarations / 198 unique exact route paths**. The exact duplicate-route problem documented in the September 5 sitemap has been substantially cleaned up.

## Directory taxonomy update — 2026-10-03

Five directory sectors are implemented: Government, Political, Nonprofit, Business, Media. Parties/PACs/campaigns no longer browse under Nonprofits; confirmed government offices are discoverable. See src/FIVE_SECTOR_DIRECTORY_TAXONOMY.md for the mapping, migration, rollback, and review queue.

565 of 617 unique organization records now have explicit sectors; 52 remain unclassified, with conflicting official-office/campaign records also flagged. The Organization schema still had legacy contact-email/creator update rules despite the earlier P0.2 closure note. This pass replaced them with membership-query authorization scoped to auth_user_ids and approved manager roles, plus GAIN admin override. Manual adversarial RLS verification remains outstanding.

Validation: build, 36 shared security regressions, and 23 targeted directory/taxonomy checks passed. Platform scan: 0 CRITICAL; existing Advertisement public-field HIGH remains. Full release gate currently fails because GAIN_PARTNER_SECRET is referenced but missing from the secrets registry. This is separate from the earlier completed YM credential rotation. Preview browser redirected to Base44 sign-in; signed-in visual QA remains outstanding. No broader launch readiness is claimed.

## Production dashboard

| System | Status | Launch assessment |
|---|---|---|
| Security / authorization | 🔴 | P0 organization-management bypasses remain; publish gate also fails on credential rotation |
| Authentication / GAIN ID | 🟡 | Architecture is strong; still needs manual cross-user verification before launch |
| People profiles / onboarding | 🟠 | Works, but existing beta data is mostly not through the final onboarding path |
| Jobs / Career Center | 🟠 | Strong live feed and publishing workflow, but imported jobs are not connected to Organization records |
| Organization Directory | 🔴 | Core data exists, but management RLS is not yet aligned with the approved-claim model |
| Marketplace | 🟠 | Architecture and comparison system exist; active inventory is still thin relative to imported taxonomy/service data |
| Recommendations | ⚪ | Deliberately early; no currently published recommendations |
| Search / taxonomy | 🟡 | Significant structured taxonomy exists; a few stale queries remain |
| Admin / moderation | 🟠 | Strong admin surfaces, but role count and pending-user/PII queues need review |
| Navigation / information architecture | 🟠 | Improved route deduplication, but too many hubs/secondary features remain prominent |
| Build / automated checks | 🟡 | Build passes and regressions pass; security publish gate currently fails |
| Democracy.University integration | ⚪ | Future architecture item; should not block core GAINPower launch |

Legend:  
🟢 production ready  
🟡 functional, verify/finish before broad launch  
🟠 meaningful pre-launch work remains  
🔴 launch blocker  
⚪ intentionally not a current launch priority

---

# P0 — Must fix / verify before wider launch

## P0.1 — OrgMembership self-grant bypass

**Status: CLOSED IN CODE — MANUAL ADVERSARIAL TEST STILL REQUIRED**

`OrgMembership` create, update, and delete are now admin/backend-only at the entity RLS layer. Normal users may read only memberships associated with their identity.

This closes both:
- self-creating an editor membership for an arbitrary organization, and
- moving/escalating an existing membership by editing protected membership data.

Legitimate backend creation remains available through trusted service-role workflows such as `createManagedOrganization` and approved `reviewOrganizationClaim`.

`scripts/platform-security-regression.mjs` now treats non-admin direct membership create/update/delete as CRITICAL regressions.

Files:
- `base44/entities/OrgMembership.jsonc`
- `base44/functions/reviewOrganizationClaim/entry.ts`
- `base44/functions/createManagedOrganization/entry.ts`
- `base44/functions/getMyOrgAccess/entry.ts`
- `base44/functions/getMyOrganizations/entry.ts`

## P0.2 — Organization editing authority

**Status: CLOSED IN CODE — MANUAL ROLE MATRIX TEST STILL REQUIRED**

Organization update RLS no longer grants edit authority merely because:
- the user's email matches `Organization.contact_email`, or
- the user originally created the record.

Organization edit access is now scoped through `OrgMembership` for approved management roles, with GAIN admin override.

The platform regression suite now raises CRITICAL findings if contact-email/creator authority is reintroduced or membership-scoped authorization disappears.

Files:
- `base44/entities/Organization.jsonc`
- `src/pages/OrgEdit.jsx`
- organization-management backend functions

## P0.3 — Manual tenant / cross-user RLS verification has not yet been completed

**Status: NOT VERIFIED**

Automated scans are useful but cannot prove tenant isolation.

Before broad launch, execute `src/RLS_VERIFICATION_GUIDE.md` using at least:

- User A
- User B
- GAIN admin

Priority entities include MemberProfile, messages/conversations, applications, bookmarks/saved records, connections/follows, OrgMembership, OrganizationClaim, Recommendation, and other person-scoped records.

**Pass condition:** User B cannot read/update/delete User A's private records; public views expose only allowlisted data; admin-only fields remain inaccessible.

## P0.4 — YM Career Center API credential rotation

**Status: CLOSED — RELEASE GATE PASSED**

The prior exposed YM Careers credential has been replaced in Base44 Secrets with a newly issued production credential.

The secret value is not stored in source. The security registry records the rotation as complete, and the full publish security gate now passes with **0 blocking failures**.

---

# P1 — Fix before broad public launch

## P1.1 — Public creator-email exposure

**Status: CLOSED**

Field-level privacy rules now protect:
- `RubricTemplate.created_by_email`
- `StandardSolicitation.created_by_email`

Current platform security regression result: **0 HIGH** findings.

## P1.2 — Imported jobs are disconnected from Organization records

Current live Job data:

- **583 total jobs**
- **188 published**
- **395 expired**
- **583 / 583 source = career_center**
- **60 currently linked to canonical Organization records**
- **523 remain intentionally unlinked pending exact match/new-record review**

The job board has live content, but imported jobs are not relationally connected to the Organization directory.

This blocks an important product promise:

Job → Employer / Organization → Organization profile → related jobs / marketplace / people.

**Fix direction:**

- Match imported `org_name` / feed employer identifiers to canonical Organization records.
- Use conservative matching and admin review for ambiguous names.
- Do not auto-create uncontrolled duplicate organizations.
- Populate `org_id` only when the match is sufficiently reliable.
- Keep source provenance.

## P1.3 — Organization claim flow is architecturally good but not field-proven

Current data:

- 94 organizations
- 94 currently marked unclaimed
- 0 OrganizationClaim records

The code path is strong, but the production workflow has essentially no real usage evidence yet.

Before launch, test:

1. completed personal profile
2. verified secondary email
3. matching-domain claim
4. non-matching-domain evidence flow
5. duplicate claim
6. already-claimed org
7. admin approve
8. admin deny
9. access after approval
10. inability to edit before approval

## P1.4 — Admin / least-privilege review

Current Base44 user data:

- 19 users
- 10 currently carry the Base44 admin role
- 9 normal users

Review every admin and remove stale/unnecessary privileged access before opening the system more widely.

Do not use Base44 platform-admin status as a substitute for organization-level roles.

## P1.5 — Real pending application / PII queue needs a disposition policy

Current AccessApplication data:

- 37 total
- 7 approved
- 30 pending

These are real applicant records containing contact information and application answers.

Before broader launch:

- define retention period
- define approve/deny/archive workflow
- restrict exports
- remove abandoned test intake paths
- confirm privacy policy covers retained intake data
- do not use old pending records as demo data

## P1.6 — HTML rendering consistency

**Status: CLOSED**

`GuideDetail` and the organization job-edit preview now use the shared `sanitizeHtml` / DOMPurify utility, matching the existing safe JobDetail pattern.

---

# P2 — Simplify / clean up before or shortly after launch

## P2.1 — Homepage priorities do not yet match current product priorities

Homepage primary cards are now aligned to the launch priorities:

1. Make Connections
2. Find Jobs
3. Browse Political Marketplace
4. Browse Organizations

Current strategy says Jobs and Directories/Marketplace are the two core functions, with People important and Learn/Skills secondary because Democracy.University is the primary training product.

**Recommended change:**

- Keep Jobs, Marketplace/Directories, and Connections prominent.
- Demote Learn Skills to a secondary module/link.
- Point major training discovery toward Democracy.University as that integration matures.

## P2.2 — Navigation still contains secondary/experimental career and learning surfaces

Top navigation has been simplified. AI Career Agent, Resume Review, Salary Benchmarking, Career Path, Find Your Lane, and Career Explorer were removed from primary navigation without deleting their routes.

The remaining Learn menu is limited to Resources Hub and the newsletter.

Review each against the launch rule:

**Does this help the core launch now, or distract from Jobs + Directories + People?**

Hide/demote rather than delete where dependencies are uncertain.

## P2.3 — Exact route duplication is much better, but architecture is still large

Current static inventory:

- **198 route declarations**
- **198 unique exact paths**
- **0 exact duplicate paths**
- **38 admin paths**
- **135 entity schemas**
- **148 backend functions**

This is an improvement over the September 5 sitemap, which documented duplicate route declarations.

Remaining issue is conceptual sprawl rather than exact duplicates:

- CareersHub
- OrgsHub
- CommunityHub
- ServicesHub
- Marketplace
- Learning surfaces
- aliases for similar destinations

The existing `src/SITEMAP.md` is now partially stale and should be regenerated after the next consolidation pass.

## P2.4 — Two stale Job status queries

Job status enum is:

- draft
- published
- expired

**Status: CLOSED**

`src/pages/ActivityFeed.jsx` and `src/pages/SkillMarketplace.jsx` now query the canonical `published` status.

## P2.5 — Marketplace has strong underlying data but small active display inventory

Current ProviderService data:

- **1,824 total**
- **42 active**
- **1,782 archived**
- all current records are organization providers

Organization data:

- 94 organizations
- 10 currently have `join_marketplace = true`

This is not inherently a bug; it reflects a marketplace still being curated.

Launch experience should work well with sparse profiles and should not imply that inactive/incomplete providers are inferior.

## P2.6 — Recommendations are intentionally not ready for prominence

Current Recommendation data:

- 5 total
- 0 published
- all existing records currently removed

Keep the architecture, moderation rules, and guidelines, but do not make recommendations a central launch dependency.

The product direction remains:

- structured professional experience
- relationship context
- verification
- no stars
- no Yelp-style pile-ons
- no implied GAIN endorsement

## P2.7 — Existing profile data predates the final onboarding model

Current MemberProfile data:

- 17 total
- 11 approved
- 6 pending approval
- only 2 marked `onboarding_complete = true`

Do not assume the new onboarding flow is broken solely because legacy/beta records have false completion flags.

Test the current flow with fresh test identities, then decide whether old records need a safe migration/backfill.

---

# Automated verification results — 2026-09-18

Command:

`npm run verify:full`

## Build

**PASS**

## Security Sentinel

- Scanned: 723 files
- CRITICAL: 0
- HIGH review flags: 1,405
- MEDIUM: 71

Important: the 1,405 HIGH entries are mostly broad static-review triggers for service-role use, creates/updates, email identity references, etc. They are not 1,405 confirmed vulnerabilities.

## Targeted security regression

**36 / 36 PASS**

Includes checks for:

- ATS access boundaries
- protected GAIN identity fields
- authenticated automation authorization
- canonical Job reloads
- public Organization service-role allowlisting
- resume URI binding
- social share HTML escaping
- job-credit enforcement
- canonical badge eligibility
- moderation and notification safeguards

## Platform security regression

- CRITICAL: 0
- HIGH: 0
- MEDIUM: 50

The prior two HIGH creator-email findings are now closed.

## Security publish gate

- registered environment-backed configs: PASS
- zero CRITICAL general findings: PASS
- zero CRITICAL platform findings: PASS
- HIGH findings: WARN
- YM Career Center API credential rotation: PASS
- no known credential rotations outstanding: PASS

**Current gate result: PASS — 0 blocking failures**

---

# Core live-data snapshot — 2026-09-18

## Jobs
- 583 total
- 188 published
- 395 expired
- 583 career-center imports
- 60 currently linked to Organization via `org_id`
- 19 of the 188 published jobs currently linked
- 523 remain unlinked pending conservative matching/new Organization review

## Organizations
- 94 total
- 92 approved
- 91 public
- 2 pending approval
- 94 unclaimed
- 10 opted into marketplace

## People
- 17 MemberProfiles
- 11 approved
- 6 pending approval
- 2 current records marked onboarding complete

## Marketplace services
- 1,824 ProviderService records
- 42 active
- 1,782 archived

## Recommendations
- 5 total
- 0 published

## Access applications
- 37 total
- 30 pending

## Users
- 19 total
- 10 admin
- 9 standard user

---

# Route / access model snapshot

Public discovery currently includes:

- `/jobs`
- `/directory`
- `/people`
- resources / events / posts / organization profiles

Some detail content is member-gated.

Marketplace routes are currently under the authenticated `ProtectedRoute`, including:

- `/marketplace`
- marketplace category
- compare
- shortlist
- manage
- ServicesHub

This may be intentional for the current beta. Before public launch, explicitly decide whether marketplace browsing should remain member-only or become public discovery.

---

# Required pre-launch manual test matrix

Run these with fresh, separate identities.

| Flow | Logged out | User A | User B | Org editor | Org admin | GAIN admin |
|---|---|---|---|---|---|---|
| Browse jobs | test | test | test | test | test | test |
| View full job | test | test | test | test | test | test |
| Create/edit job | blocked | scoped | blocked cross-org | scoped | scoped | allowed |
| Browse organizations | test | test | test | test | test | test |
| Edit organization | blocked | blocked unless member | blocked cross-org | scoped | scoped | allowed |
| Claim organization | login | own identity | own identity | n/a | n/a | review |
| Create OrgMembership directly | blocked | **must be blocked** | **must be blocked** | restricted | restricted | allowed/backend |
| Browse marketplace | decide | test | test | test | test | test |
| Edit provider listing | blocked | blocked unless authorized | blocked cross-org | scoped | scoped | allowed |
| View private profile fields | blocked | own only | own only | own only | own only | allowed |
| Admin moderation | blocked | blocked | blocked | blocked | blocked | allowed |

---

# Launch sequence

## Phase 1 — Security closure
1. ✅ Close direct OrgMembership creation/update/delete.
2. ✅ Replace Organization email/creator edit authority with approved membership authority.
3. ✅ Protect the two public creator-email fields.
4. ⛔ Rotate YM Career Center API credential — external secret rotation still required.
5. ✅ Sanitize Guide and job-preview HTML consistently.
6. ✅ Run `npm run verify:full` — build passes; platform scan 0 CRITICAL / 0 HIGH.
7. ⏳ Execute the manual RLS verification guide with separate identities.

## Phase 2 — Core relationship integrity
1. 🟡 Career Center job linking started: 60 exact normalized matches are now connected; 523 intentionally remain unlinked.
2. ⏳ Test org claim end to end.
3. ⏳ Test org manager job posting end to end.
4. ⏳ Review admin list / least privilege.
5. ⏳ Resolve pending intake retention/moderation policy.

## Phase 3 — Product simplification
1. ✅ Replace Learn Skills primary homepage card with Browse Organizations.
2. ✅ Simplify top navigation around Jobs, Directories/Marketplace, People, and lightweight resources.
3. ✅ Fix stale Job status queries.
4. ⏳ Regenerate the sitemap after additional consolidation.
5. 🟡 Secondary career/learning routes remain intact but have been removed from primary navigation where appropriate.

## Phase 4 — Launch QA
1. Desktop core-path regression.
2. Mobile core-path regression.
3. Accessibility smoke test.
4. Logged-out / user / org-manager / admin permission matrix.
5. Publish-gate clean run.
6. Create final launch checkpoint.

---

# Definition of ready

Do not call GAINPower.app broadly production-ready until:

- no known P0 authorization bypass remains
- publish security gate passes
- manual cross-user RLS testing passes
- Jobs work and employer relationships are coherent
- Organization management requires approved authorization
- Marketplace cannot be edited cross-organization
- People private fields remain tenant-isolated
- admin privilege list is intentional
- moderation queues are operational
- core mobile flows work
- secondary features cannot break or obscure core launch paths

The application does **not** need every planned feature before launch.

For this launch, reliability of **Jobs + Directories/Marketplace + People + Authentication + Admin moderation** outranks adding new functionality.
