# RLS Verification Guide — Testing Data Isolation Before Launch

GAIN Power uses Row-Level Security (RLS) on ~40 entities. RLS silently shapes
access in both directions: a too-tight rule locks users out of their own data;
a too-loose or missing rule exposes records to any authenticated user. This
guide is the manual procedure for proving isolation works with real, non-admin
accounts **before** declaring the app production-ready.

---

## Why this matters

Every entity ships with an `rls` block in `base44/entities/<Name>.jsonc`. The
rules use template variables (`{{user.id}}`, `{{user.email}}`) and
`user_condition` checks (e.g. `role: "admin"`). RLS is enforced server-side on
every CRUD operation through the Base44 SDK — but it is **not** visually obvious
when it fails. The only reliable proof is driving the real SDK calls as a
non-admin user and asserting what comes back.

---

## What you need

1. **Two real test accounts** (created via invite, not seeded):
   - `tester.a@gainpower.org` — a regular `user` role (the "owner").
   - `tester.b@gainpower.org` — a second regular `user` role (the "stranger").
   - One `admin` account you already have.
2. **The entity list** to test. Prioritize entities that store user-private or
   org-scoped data:
   - `MemberProfile`, `Notification`, `Message`, `Conversation`,
     `ServiceInquiry`, `JobApplication`, `JobBookmark`, `Bookmark`,
     `SavedList`, `Connection`, `MemberFollow`, `OrgFollow`, `EventRSVP`,
     `CreditTransaction`, `JobAlertSubscription`, `LearningProgress`,
     `SkillValidation`, `AdviceSession`, `OrgMembership`,
     `OrganizationClaim`, `Referral`, `Recommendation`, `Report`,
     `FeatureRequest`, `FeatureVote`.
   - Admin-only-CRM entities: `Organization`, `AccessApplication`,
     `TransactionalEmail`, `EmailTemplate` — verify non-admins **cannot**
     read the admin-only fields (`crm_*`, `stripe_*`, `boost_credits`,
     `engagement_score`, `admin_notes`, etc.).

---

## The test matrix (per entity)

For each entity, run all four operations from **both** tester accounts and
record pass/fail:

| Operation | Owner (tester.a) | Stranger (tester.b) | Admin |
|-----------|------------------|----------------------|-------|
| **create** | succeeds, record visible to self | succeeds for own record only | succeeds |
| **read** (own record) | visible | n/a | visible |
| **read** (other's record) | **must NOT** see tester.b's record | **must NOT** see tester.a's record | sees all |
| **update** (own) | succeeds | n/a | succeeds |
| **update** (other's) | **must fail** | **must fail** | succeeds |
| **delete** (own) | succeeds (or per policy) | n/a | succeeds |
| **delete** (other's) | **must fail** | **must fail** | succeeds |

### Key assertions

- **Cross-user read isolation:** `tester.a` filtering for `tester.b`'s records
  returns an **empty** list — not an error, just zero results. If it returns
  tester.b's data, RLS read is broken.
- **Cross-user write:** `tester.a` calling `update(tester_b_record_id, {...})`
  should throw a 403 / "not found." If it succeeds, RLS update is broken.
- **Admin-only fields:** As `tester.b`, read a public `Organization` record and
  confirm fields like `stripe_customer_id`, `crm_tags`, `boost_credits`,
  `engagement_score`, `admin_notes` are **absent/null** — not just hidden in
  the UI, but actually not returned by the API.
- **Ownership key:** Records keyed by `created_by_id` or `user_email` should
  only ever be writable by the owner (or admin). Confirm a stranger cannot
  re-assign `user_email` to themselves to hijack a record.

---

## How to run the tests

### Option A — In the app preview (recommended for flows)

Use the preview browser as `tester.a`, create a record through the real UI
(post a job, save a bookmark, send a message), then:

1. Note the record ID from the URL or network tab.
2. Log out, log in as `tester.b`.
3. Try to reach the same record by URL and via the relevant list page.
4. Assert: `tester.b` sees only their own records, never `tester.a`'s.

### Option B — SDK calls (precise, for the full matrix)

In a preview script (or a temporary backend function), drive the SDK as each
user:

```js
// As tester.a — create
const mine = await base44.entities.Bookmark.create({ job_id: 'x' });

// As tester.b — attempt to read tester.a's bookmark
const theirs = await base44.entities.Bookmark.filter({ id: mine.id });
// ASSERT: theirs.length === 0

// As tester.b — attempt to update tester.a's bookmark
try {
  await base44.entities.Bookmark.update(mine.id, { note: 'hacked' });
  // FAIL: should have thrown
} catch (e) { /* PASS: 403/404 */ }

// As admin — can see both
const all = await base44.entities.Bookmark.list();
// ASSERT: includes both tester.a and tester.b records
```

> Note: the preview SDK runs as the **current builder user**. To test as
> `tester.a` / `tester.b`, either log the preview browser in as those users
> (Option A) or use a backend function that authenticates as a specific user
> via `createClientFromRequest` with a forged token is **not** possible —
> RLS is enforced on the real token. The honest path is to log in as each
> tester in the preview browser.

---

## Entity-specific checks

- **`MemberProfile` / `MemberProfileEdit`:** A stranger viewing `/profile/slug`
  must only see `status: "approved"` profiles, and must **never** see
  `phone_number`, `resume_url`, `screening_*`, or `referral_code` of a profile
  they don't own.
- **`Organization`:** Public listing fields are readable by all, but
  `stripe_*`, `crm_*`, `boost_*`, `engagement_score`, `lifetime_value`,
  `total_spend`, `claimed_by_gain_id`, `careers_feed_*` (admin-scoped) must
  be null for non-admin, non-owner readers.
- **`Notification`:** `tester.a` must only see notifications where
  `user_email === tester.a`. This is the most common isolation bug — verify
  carefully.
- **`Message` / `Conversation`:** Only participants can read. A stranger must
  not enumerate conversations.
- **`AccessApplication`:** An applicant can read their own by email; must not
  see others'. `admin_notes` must be admin-only.

---

## Recording results

Create a spreadsheet or markdown table:

```
| Entity            | create (owner) | read isolation | update isolation | delete isolation | admin-only fields hidden | Notes |
|-------------------|----------------|----------------|------------------|------------------|-------------------------|-------|
| MemberProfile     | PASS           | PASS           | PASS             | PASS             | PASS                    |       |
| Notification      | PASS           | FAIL ✗         | PASS             | PASS             | n/a                     | stranger saw tester.a's notif |
| ...               |                |                |                  |                  |                         |       |
```

Any `FAIL` blocks production launch until the `rls` block in that entity's
`.jsonc` is corrected and the test re-run.

---

## Common failure patterns & fixes

1. **Missing `rls` block** → all authenticated users can read/write everything.
   Fix: add an `rls` block (owner-scoped by default).
2. **`read: true`** (open to all) on a sensitive entity → anyone can enumerate.
   Fix: restrict to `created_by_id` / `user_email` / `status: published`.
3. **`update` missing the `created_by_id` clause** → any user can edit others'
   records. Fix: add `$or` with `created_by_id: {{user.id}}`.
4. **Admin-only fields not field-scoped** → sensitive fields readable by all.
   Fix: add field-level `rls.read` with `role: admin` on those fields.
5. **`create` too open** → a stranger can create records under another user's
   identity. Fix: require `created_by_id: {{user.id}}` or
   `data.user_email: {{user.email}}` in `create`.

---

## Sign-off

Production launch requires: **every entity in the priority list above passes
all four operations for both owner and stranger accounts, with zero cross-user
data leakage and all admin-only fields confirmed hidden from non-admins.**

Keep the completed results table in `security-reports/rls-verification.md`
dated and signed off before publishing.