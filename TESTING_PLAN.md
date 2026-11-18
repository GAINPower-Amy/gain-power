# GAIN Power — Testing Strategy & Plan

**Status:** Draft, based on a first full local run of the existing suites (2026-11-18)
**Scope:** How we test this app before and after it touches production, and what the first run actually found.

---

## 1. The strategy, in one paragraph

Version control gives us a disposable copy of the **code**. It does not give us a disposable copy of the **data**. So testing splits into two halves that are funded and run differently: a static/contract layer that lives in the repo and runs on every push with zero risk, and a live layer that must run against an isolated backend because this app's runtime is Base44-hosted, writes to real records, sends real email, and charges real cards. The static layer is cheap and should be permanent. The live layer needs a target we own before it can be automated at all.

---

## 2. Constraints we established

### 2.1 What a repo clone does and does not give us

| | Git repo clone | Base44 app clone |
|---|---|---|
| Pages, components, design | Yes | Yes |
| Backend functions, logic | Yes | Yes |
| Entity schemas (table definitions) | Yes | Yes |
| **Records (the actual data)** | **No** | **No — starts empty** |
| App users | No | No — they sign up fresh |
| Integrations | No | Copied, but must be **reconnected** |

Source: Base44 docs on cloning — code only, empty database, integrations need reconnection, users are not copied.

**Consequence:** a repo clone still points at this app's one live backend. Cloning the repo does not isolate a test run. Only a Base44 app clone creates a second, empty backend.

### 2.2 Why the external Playwright harness does not port cleanly

The harness was built on assumptions this stack does not satisfy:

- **It expects to boot the app locally.** The backend is not in the repo — entities, functions, auth, and the database live on Base44's runtime. There is no emulator.
- **It expects declarative access rules to load.** Access control here is row-level security embedded in entity schemas, not a rules file with comparable semantics.
- **It expects to seed and reset fixtures.** There is no reset between runs against a live backend.
- **It expects side effects to be isolated.** They are not: submissions create records, `SendEmail` sends, workflows post to Slack and Gmail, Stripe is live.

Porting it is real work, not repointing a config value.

### 2.3 The two traps that make naive browser testing lie

1. **The waitlist gate.** Nearly every route redirects to `/waitlist` for visitors who are not signed in and outside the launch window. A smoke run that does not authenticate will "pass" while testing the waitlist forty times.
2. **Real side effects.** A persona run or a fuzz pass against production means real emails to real people, real records, real Slack messages, and potentially real charges — with no undo.

### 2.4 Ownership prerequisite

This app is owned by another user; the current editor is a collaborator. Creating the isolated clone (and therefore enabling the live test layer) may require the owner.

---

## 3. What the first run found

Commands run on 2026-11-18, in the app workspace, against current `main`.

### 3.1 Result summary

| Suite | Command | Result |
|---|---|---|
| Production build | `npm run build` | **PASS** — exit 0, `dist/` emitted |
| Security chain | `npm run security:full` | **PASS** — 36/36 checks, plus platform scan (below) |
| Publish gate | `npm run security:gate` | **PASS w/ warning** — 4 passed, 0 blocking |
| Lint | `npm run lint` | **FAIL** — 50 errors |
| Typecheck | `npm run typecheck` | **FAIL** — many errors |
| Directory taxonomy | `npm run test:taxonomy` | **FAIL** — stale expectation |
| Talent in Transition | `node scripts/talent-transition-regression.mjs` | **FAIL** — stale test, surfaces a policy question |

### 3.2 Build

Clean. Two warnings only:

- `caniuse-lite` browsers data is ~14 months stale (`npx update-browserslist-db@latest`).
- Tailwind: `duration-[250ms]` is ambiguous and matches multiple utilities.

### 3.3 Security

**Publish gate:** all 11 environment-backed configuration names used by backend code are registered; no known credential rotations outstanding; zero CRITICAL in both `security-reports/latest.json` and `security-reports/platform-latest.json`.

**Open warnings:**

- `latest.json` carries **1,546 HIGH review findings** awaiting triage. Not every generic review flag is exploitable, but the queue has never been worked down. This is the single largest unknown in the security picture.
- Platform scan: 0 CRITICAL, 0 HIGH, **59 MEDIUM**. Of those, ~55 are a single heuristic (`ADMIN_EXPORT_SURFACE`) firing on admin surfaces. That heuristic explicitly says route-hiding is not the control — the underlying entity RLS and backend authorization are — so these are noise only if RLS has actually been verified per entity.
- **4 findings worth real review** — `CLIENT_PRIVILEGED_WRITE` where client code updates a protected authorization/status field:
  - `src/pages/AdminDashboard.jsx:251`, `:252`, `:253`, `:259`
  - `src/pages/AdminJobs.jsx:31`

**Staleness:** the platform's last security scan is **out of date** — the app changed since it ran. It currently reports 1 open finding: *169 backend functions can be called by anyone* (severity: low). That count is expected for a large function surface, but each one should be individually confirmed to enforce its own auth or to be intentionally public.

### 3.4 Lint — 50 errors, all mechanical

Every error is `unused-imports/no-unused-imports`. Examples: `src/pages/UserDashboard.jsx:7` (Heart, FolderOpen, Share2, Bell, Zap), `src/pages/WhyListYourOrg.jsx:5` (HeartHandshake, ShieldCheck). All auto-fixable with `npm run lint:fix`.

Not a correctness risk — but a permanently red lint means nobody reads lint, so real errors hide in the noise.

### 3.5 Typecheck — red, and apparently always has been

Representative failures:

- `Property 'children' does not exist on type 'IntrinsicAttributes & RefAttributes<any>'` — repeatedly, across `VendorDashboard.jsx`, `WhyListYourOrg.jsx` and others. Suggests components typed in a way that discards props.
- `Type '{ title: string; description: string; }' is missing … 'image', 'imageAlt'` — `VideoHub.jsx:43`, `WhyListYourOrg.jsx:55`, `Writing.jsx:141`. Share-image props are optional in practice but required in the type.
- `src/utils/syncShareImage.js:7` — `Property 'UploadPublicFile' does not exist on type 'CoreIntegrations'`. The SDK type and the actual integration surface disagree.

`typecheck` is defined in `package.json` but is **not** part of `security:full`, `verify`, or CI — which is why it drifted.

### 3.6 Directory taxonomy regression — stale test

The code legitimately carries legacy `org_type` aliases; the test's hardcoded canonical list omits them:

```
+ 'academic'      (in code, not in test)
+ 'company'
+ 'nonprofit'
+ 'political'
```

The Organization schema confirms these are deliberate legacy values. **The test is out of date, not the code.** Fix the expectation.

### 3.7 Talent in Transition regression — stale test, but it surfaced a real question

The test asserts a public intake POST returns `200`. It returns `400`.

Cause, traced through the handler:

```ts
// submitTalentTransitionInterest/entry.ts
if (!member_profile_id) return reply({ error: "A GAIN Power member profile is required to submit this request." }, 400);
```

Validation itself is fine — the payload passes. The failure is that the handler now requires the submitter to have a linked `MemberProfile`, and the test only mocks `SiteFeedback`, so no profile resolves and every submission 400s.

**The open question:** `/talent-in-transition` is deliberately open to logged-out visitors, but the backend now rejects anyone without a member profile. Either:

- **(a)** the gating is intentional and the page should say so up front, or
- **(b)** public submissions are broken in production right now and nobody has noticed.

This must be settled before any browser-based test of that page is trusted.

### 3.8 Packaging defect

`eslint` is declared **twice** in `package.json`:

- `dependencies`: `"eslint": "^8.57.0"`
- `devDependencies`: `"eslint": "^9.19.0"`

Conflicting majors. This will break CI installs or produce non-deterministic lint results. Pick one (9.x, matching `@eslint/js`) and remove the other.

### 3.9 Not yet run

| Script | Why it matters | Blocker |
|---|---|---|
| `scripts/tenant-isolation-live.mjs` | The actual cross-tenant RLS proof | Needs live credentials + a second test account |
| `scripts/native-auth-policy.mjs` | Auth policy invariants | Not in any npm script; run standalone |
| `npm run check:colors` | Site colour token consistency | Not in any npm script |
| `npm run security:inventory` | Refreshes the elevated-function inventory | Run standalone to regenerate |

---

## 4. The testing plan

### 4.1 Layered model

Each layer has a different cost, a different blast radius, and a different owner. The rule is simple: **push as much coverage as possible down to the lowest layer.**

| Layer | What it proves | Touches production data? | Sends email / charges cards? | Where it runs |
|---|---|---|---|---|
| **L0 — Static** | Code compiles, lints, types, and security invariants hold | No | No | Repo + CI |
| **L1 — Contract** | Backend functions validate, reject, and isolate fields correctly | No (mocked) | No | Repo + CI |
| **L2 — Isolated live** | Real UI flows work against a real backend | Only the clone's empty DB | No — credentials not connected | Base44 app clone |
| **L3 — Human E2E** | A person can actually complete a journey | Yes | Yes | Preview / staging |
| **L4 — Production smoke** | The deployed app is up and correct | Read-only | No | Production, manually |

### 4.2 L0 — Static layer (do this first, permanently)

**Goal:** every push is verified without touching anything.

| Check | Command | Gate |
|---|---|---|
| Build | `npm run build` | Must pass |
| Lint | `npm run lint` | Must pass (fix the 50 first) |
| Typecheck | `npm run typecheck` | Advisory until cleaned, then blocking |
| Security chain | `npm run security:full` | Must pass |
| Publish gate | `npm run security:gate` | Must pass |
| Taxonomy | `npm run test:taxonomy` | Must pass (fix expectation first) |
| Talent in Transition | `node scripts/talent-transition-regression.mjs` | Must pass (after 3.7 is decided) |
| Colour tokens | `npm run check:colors` | Advisory |

**Work to get here:**

1. `npm run lint:fix` — clears all 50.
2. Remove the duplicate `eslint` entry from `package.json`; resolve to 9.x.
3. Update the taxonomy test's expected `org_type` list to include the legacy aliases.
4. Decide 3.7, then update the intake test to mock `MemberProfile` (if gating is intentional) or remove the gate (if it is not).
5. Triage `typecheck`: fix the share-image prop types and the `UploadPublicFile` typing first, since those are real type/reality mismatches. Decide whether the `children` errors indicate a component typing pattern worth fixing properly or suppressing.
6. Add all of the above to `.github/workflows/security.yml` (or a sibling `verify.yml`).

**Definition of done:** `npm run verify:full` green, and CI runs it on every push.

### 4.3 L1 — Contract layer (highest value per hour)

The existing `scripts/talent-transition-regression.mjs` already demonstrates the pattern worth standardising: transpile the function, run it in a `vm` context with mocked entities, and assert on status codes, field isolation, rate limits, and error leakage. It proves things a browser cannot — that `role: 'admin'` in a request body does not become an admin record.

**Extend this pattern to the high-consequence functions:**

| Function | Assert |
|---|---|
| `submitAccessApplication` | Rejects without consent flags; cannot self-approve; captures IP/geo server-side only |
| `submitAccessApplication` → `processAccessApplication` | Approval cannot be triggered by the applicant |
| `stripeWebhook` | Rejects unsigned payloads; idempotent on replay |
| `stripeCheckout` / `stripeOrgCheckout` | Price and plan come from server config, never from the request |
| `updateMyMemberProfile` | Cannot write admin-only fields (`status`, `advisor_status`, `referral_points`, CRM fields) |
| `submitSpotlight` | Cannot self-approve (`status` stays `pending`) |
| `submitStoryPitch` | Cannot write `admin_notes`; cannot set own status |
| `submitContactForm` | Honeypot + rate limit enforced; no record on reject |
| `hubSync` | Secret required; no unauthenticated writes |
| `boardJobFeed` / `gainPartnerJobs` | Secret required |
| `secureResourceDownload` | Ownership enforced before signing a URL |
| `getApplicationResumeUrl` | Only the owning org/admin can retrieve |

**Definition of done:** every function that writes a record or moves money has at least one contract test proving its rejection paths.

### 4.4 L2 — Isolated live layer (the disposable target)

This is the only layer that can exercise real UI end to end without risking production.

**Setup (one time):**

1. Owner creates a **Base44 app clone** — code only, empty database, integrations disconnected.
2. Seed the minimum fixtures the flows need. Export from the Data page (`Export`), then import into the clone (`Import`). Do not export personal data; build synthetic fixtures where possible.
3. Point the ported harness (or the Testing Agent) at the clone's URL.
4. Do **not** reconnect Gmail, Slack, or Stripe in the clone. Their absence is the safety mechanism — a send attempt fails loudly instead of emailing a stranger.

**What to cover:**

- Sign-up → OTP → session
- Access application → pending → admin approval → member access
- Member profile create/edit → directory visibility
- Job post → publish → appears in Jobs → apply
- Org claim → approval → org dashboard
- Event create → RSVP
- The `/talent-in-transition` public intake (per the 3.7 decision)

**Note:** because the clone has no real integrations, any flow whose success depends on an external send will fail here by design. Test those at L1 (contract) or L3 (human), not L2.

### 4.5 L3 — Human E2E (small, deliberate, scheduled)

Reserve for journeys where the judgement is the test — not for regression.

- Stripe checkout, end to end, with a real test card
- Email deliverability and rendering in an actual inbox
- Onboarding clarity with someone who has never seen the app
- Admin triage ergonomics (can a reviewer actually clear a queue?)

Run against a staging app clone, or against production with a **fixed, announced window** and a named person watching. Never as an unattended loop.

### 4.6 L4 — Production smoke (read-only)

After every publish, a short manual pass. No writes, no sends, no charges.

- Home loads for a signed-out visitor and for a member
- Login works (email/password + Google)
- Directory, Jobs, Events, People return data
- A profile page renders with its images
- `/talent-in-transition` and its program page render
- No console errors on the above
- Custom domains resolve: `gainpower.org`, `campaignprofessionals.org`, `gainpower.app`

---

## 5. Fix backlog from this run

| # | Item | Type | Priority |
|---|---|---|---|
| 1 | Decide 3.7 — is member-profile gating on public intake intentional? | **Decision** | **Blocker for L2** |
| 2 | Remove duplicate `eslint` from `package.json` | Defect | **High** — breaks CI |
| 3 | `npm run lint:fix` (50 unused imports) | Chore | High |
| 4 | Update taxonomy test's `org_type` expectation | Stale test | High |
| 5 | Update intake test to mock `MemberProfile` (or remove the gate) | Stale test | High, follows #1 |
| 6 | Triage the 1,546 HIGH review findings in `latest.json` | **Unknown risk** | **High** |
| 7 | Review the 4 `CLIENT_PRIVILEGED_WRITE` sites | Security | Medium |
| 8 | Re-run the platform security scan (currently stale) | Hygiene | Medium |
| 9 | Confirm each of the 169 public-callable functions enforces its own auth | Security | Medium |
| 10 | Fix `UploadPublicFile` typing in `src/utils/syncShareImage.js` | Type/reality mismatch | Medium |
| 11 | Fix share-image prop types (`VideoHub`, `WhyListYourOrg`, `Writing`) | Type | Low |
| 12 | Resolve the `children` / `RefAttributes` typing pattern | Type | Low |
| 13 | Refresh `caniuse-lite`; fix ambiguous `duration-[250ms]` | Chore | Low |
| 14 | Run `tenant-isolation-live.mjs` with a second account | Security proof | Medium — needs creds |

---

## 6. Definition of done

"Done" is defined at three scopes. A later scope cannot be claimed while an earlier one is unmet.

### 6.1 Done for a single change (a fix, a test, a feature)

- The thing it was meant to do **has been run and observed working** — not inferred from reading the diff.
- No previously passing test broke.
- If it touched a backend function: at least one contract test covers its **rejection** path (wrong role, missing consent, oversized body, replayed request).
- If it touched an entity or a field: that field's RLS is set **in the same change**.
- `npm run build` and `npm run lint` are green.
- If a stale test caught the change, that test is **updated in the same change**. A test is never deleted or weakened to make a suite pass — that converts a known failure into an unknown one.

### 6.2 Done for the test suite (L0 + L1 complete)

- `npm run verify:full` exits 0.
- Lint: **0 errors.** Typecheck: **0 errors**, and wired into CI (advisory first, then blocking).
- Every script in `scripts/` is either reachable from an npm script **and** run in CI, or documented as manual with the reason it cannot be automated. No orphan scripts.
- No test asserts on HTTP status alone. Every test that expects success also asserts on the **record written, the field stripped, or the content rendered**.
- Every function that writes a record or moves money has at least one rejection-path test.
- CI runs on every push and blocks merge on failure.
- A failing test names the file, the field, and the expected value — a failure that requires reading the test source to understand is not done.

### 6.3 Done for "safe to test production" — the gate

This is the gate for the L2 and L3 layers. Every line must be true before an automated run is pointed at a real backend:

- [ ] The intake policy decision (§3.7) is made, and **both** the code and the test reflect it.
- [ ] The **1,546 HIGH** review findings in `latest.json` are triaged: each closed, dismissed with a recorded reason, or ticketed with an owner.
- [ ] The platform security scan has been **re-run against current code** (it is currently stale), and the **169 public-callable functions** have each been individually confirmed to enforce their own auth or to be intentionally public.
- [ ] The 4 `CLIENT_PRIVILEGED_WRITE` sites are reviewed and confirmed gated by RLS, not by route-hiding.
- [ ] `tenant-isolation-live.mjs` has been run with a second account, proving one member cannot read another's records.
- [ ] The L2 target exists: a Base44 app clone, **empty database**, with Gmail, Slack, and Stripe **deliberately not connected**.
- [ ] A named owner exists for each layer, and a written answer to *"who is watching while L3 runs?"*
- [ ] A rollback path is written down: if a production test writes a bad record, who finds it, how, and who deletes it.
- [ ] The read-only L4 checklist (§4.6) is signed off after the most recent publish.

### 6.4 Explicitly not done

Commonly mistaken for finished. None of these is evidence:

- **"The build passes."** A build proves it compiles, not that it behaves.
- **"Zero CRITICAL findings."** 1,546 HIGH flags remain unread. Zero CRITICAL measures the scan's threshold, not the app's safety.
- **"The tests are green."** If they ran against an empty database or a mocked backend, they proved plumbing, not product.
- **"The harness runs end to end."** If it never authenticated, the waitlist gate means it tested the waitlist repeatedly and reported success.
- **"The regression suite is clean."** If a test was deleted or loosened to achieve that, the coverage went down while the report went up.

---

## 7. Sequencing

**Now (no dependencies):** items 2–5, 10–13 — clears every red light in L0 and makes `verify:full` meaningful.

**Then:** item 1, the intake decision. It is the only thing blocking a trustworthy L2 run of a public page.

**Then:** item 6, triaging the HIGH review queue. Until that is done, the security posture is unmeasured, not good — zero CRITICAL says nothing about 1,546 unread HIGH flags.

**Then:** stand up the app clone, port the harness, run L2.

**Ongoing:** L0 on every push; L4 after every publish.

---

## 8. Standing rules

1. **Never run an unattended automated loop against production.** No fuzzing, no persona sweeps, no repeated submissions.
2. **Never point a harness at production while Stripe is live and email is connected** unless the run is read-only by construction.
3. **A test that passes against an empty database is not a passing test** — assert on content, not just status 200.
4. **A passing smoke run that never authenticated proves nothing** because of the waitlist gate. Always assert on a known page marker, not on HTTP 200.
5. **When a regression fails, decide first whether the test or the code is stale.** Three of the four failures above were stale tests — but one of them exposed a live policy question.
6. **Lint and typecheck are only useful if they are green.** A permanently red check trains everyone to ignore it.
