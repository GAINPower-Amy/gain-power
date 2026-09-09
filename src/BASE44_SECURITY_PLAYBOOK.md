# Base44 Security & Anti-Abuse Playbook
_App-agnostic standard for all APC / GAIN Power Base44 apps. v1.1 — 2026-09-09 (added §4.5 mission-alignment layer)._
_This is the portable version of gainpower.app's ANTI_SPAM_AND_PLATFORM_TRUST_PLAN.md. Drop this file into the `src/` of any Base44 app and it becomes the working standard for that app. Any Claude session can execute the audit in §5 against any appId._

---

## 0. Principles

- **Never block by geography or IP alone.** Score signals, add friction, route edge cases to a human. Legitimate users exist everywhere.
- **Secure by default, not by sweep.** Rules are enforced when entities and functions are created. Audits exist to catch drift, not to be the security model.
- **Make spam unprofitable, not impossible.** Spammers want links and reach. Remove the payoff (held links, probation, no feed placement) and imperfect defenses are enough.
- **The manual-review queue is a feature.** Human approval scales fine if the machine does triage first (verification, scoring, rate limits).
- **No real PII in prototypes.** Synthetic data only, flagged for bulk deletion (`is_beta: true` pattern, `@<app>demo.test` emails).
- **Mission fit is a screening axis, not just bot-ness.** Every community app defines what it's *for*; admission and content screening test relevance to that mission. Screen on mission and behavior, never ideology interrogation. Off-topic-but-harmless ≠ off-mission.

## 1. Entity rules (apply to every entity, every app)

- Explicit RLS on all four operations — create, read, update, delete. No entity ships without them.
- `read: true` requires a one-line justification in the schema description ("public directory content, approved records only" etc.). If you can't write the line, it isn't public.
- Public-readable entities with a moderation state must gate read on that state: `read: {"$or": [{"data.status": "approved"}, {"created_by_id": "{{user.id}}"}, {"user_condition": {"role": "admin"}}]}`.
- Every internal field (`admin_notes`, `spam_signals`, `internal_*`, idempotency markers, tokens, Stripe IDs) gets field-level RLS on day one:
  `"rls": {"read": {"user_condition": {"role": "admin"}}, "write": {"user_condition": {"role": "admin"}}}`
- User-owned writes bind to identity at create: `create: {"$and": [{"created_by_id": "{{user.id}}"}, {"data.<owner_email_field>": "{{user.email}}"}]}` — never trust a client-supplied owner field alone.
- Update rules check ownership of the *record's* identity field (e.g. `data.sender_email == {{user.email}}`), not mere membership in a parent container.
- Remember the platform quirk: `update_entity_schema` replaces the whole schema. Read current schema first, resend complete properties. (Field/entity RLS is preserved when omitted, but don't rely on memory — read first.)

## 2. Backend function rules (Deno functions)

- Identity comes from `base44.auth.me()` or a signed header — **never from a body field** (no `body.event`, `body.role`, `body.is_admin`, `body.user_email` as authorization).
- System/automation invocations authenticate via a secret header checked against an env var (`x-<app>-system-key` vs `Deno.env.get('SYSTEM_FUNCTION_KEY')`). Constant-time comparison in production.
- `asServiceRole` only after the auth gate, and only for the specific operation that needs it.
- All secrets via `Deno.env.get` — zero literals in code. Webhooks verify signatures (Stripe: `constructEventAsync`).
- Validation endpoints (coupon/code/invite lookups) are exact-match only, require auth, return one generic error for all failure modes, and return only the fields the UI displays. Enumeration is a leak even when each record seems harmless.
- Client code never queries a locked entity directly for validation — it calls the function.

## 3. Public form hardening (any signup, application, waitlist, contact form)

In priority order; 3a–3d are backend-only and Claude-buildable in any app:

- **3a. Email verification before the queue.** Nothing enters human review until the address is confirmed.
- **3b. Disposable-email blocklist.** Reject throwaway domains at submission with a friendly message.
- **3c. Rate limits on public endpoints.** Per-IP hourly caps (default: 5 submissions/IP/hour). Rate limiting ≠ IP banning. Log overflows.
- **3d. Signal scoring for the review queue.** Score each submission (disposable-adjacent domain, burst patterns, gibberish names, empty free-text, missing profile links) into an admin-only field, displayed as a column in the review UI with reasons. Suspicious = flagged, never auto-rejected.
- **3e. Honeypot + timing check.** Hidden field + reject sub-3-second completions. (Form change: visual editor bucket.)
- **3f. CAPTCHA where volume warrants.** Cloudflare Turnstile — free, privacy-respecting, globally humane. On public forms only, never on login.

## 4. Content & abuse layer (any app with user-generated content)

- **Probation window** for new accounts (default 7 days / first 3 posts): content held from global surfaces, links stripped or nofollowed.
- **Per-account rate caps** on create paths (defaults: 10 posts, 30 comments, 20 DMs, 15 connection/contact requests per hour). Generous for humans, fatal for bots.
- **AI screen on probation-account content, two axes:** spam-likelihood AND mission-germaneness. Four buckets, four handlings: `germane` → publish; `off_topic_benign` → publish (community glue); `off_mission_commercial` → hold for moderation; `spam` → hold + log. The model classifies only — it never rewrites user content.
- **Report → moderation loop:** report affordance on all UGC feeding a moderation queue; repeat-reported accounts re-enter probation.
- **Security event log entity:** failed function auth, rate-limit hits, spam holds, admin destructive actions. Admin-read-only.

## 4.5 Mission-alignment layer (any values-based community app)

- **Written values/mission statement + affirmation at signup** (an `agreed_to_values` field). Short, plain language: who this is for, what belongs here, what doesn't. It becomes the citable basis for every moderation decision — enforcement references a document the member agreed to.
- **Relevance scoring at the gate.** Application/signup scoring carries two axes: `{spam_score, relevance_score, reasons[]}` in an admin-only field, shown in the review UI. High spam → flag. Low relevance + low spam → a distinct "curious newcomer" flag defaulting toward welcome, not suspicion — lumping newcomers with bots kills community growth.
- **Why this doubles as spam defense:** bots can fake an email address; they can't fake a coherent, specific answer about work in the community's domain. Mission-fit questions are the most bot-hostile friction that's simultaneously the most human-friendly.
- **Self-attestation + operator-issued verification** for org/vendor values claims: entities attest, the platform verifies, the badge is platform-issued (never self-granted).

## 5. The monthly sweep (runnable by any Claude session against any appId)

Prompt template: _"Run the Base44 security sweep from BASE44_SECURITY_PLAYBOOK.md §5 against app <appId>. Log findings to src/SECURITY_SWEEP_YYYY-MM-DD.md with HIGH/MEDIUM/LOW severity, a PASSED section, and remediation buckets (Claude-fixable now vs. owner decision required)."_

Checklist:
1. **Entity RLS:** every entity has all four rules; list every `read: true` and check its justification; moderation-gated entities gate read on status.
2. **Field-level RLS:** grep schemas for `admin_notes|internal|token|secret|stripe_|api_key|spam_signals` — each needs admin read+write field RLS.
3. **Function auth:** grep functions for `body.event|body.role|body.is_admin|body.user_email` used as authorization; verify every `asServiceRole` sits behind an auth gate; verify system-key patterns.
4. **Secrets:** grep for key-looking literals (`sk_live`, `sk_test`, `whsec_`, long hex/base64 constants); all secrets via `Deno.env.get`.
5. **Routes:** every admin-ish page wrapped in its role gate; no confidential pages inside plain ProtectedRoute; no private links in public navs/footers.
6. **Client entity reads:** grep `src/` for direct `entities.X.filter/list/get` against entities that should be locked (coupons, codes, applications) — each is a candidate for a validation function.
7. **PII hygiene:** query for records missing the synthetic-data flag / demo-email pattern; flag any real names/emails.
8. **Webhooks:** signature verification present on every inbound webhook.
9. Diff against the previous sweep file; carry forward open items explicitly.

## 6. New-app bootstrap checklist

When spinning up any new Base44 app, before real features:
- [ ] Copy this file into `src/`.
- [ ] Define role model (admin / moderator / member) and the `AdminOnly`-style route wrappers.
- [ ] Create a SecurityLog (or SpamLog + PublicRequestLog) entity, admin-locked.
- [ ] Set `SYSTEM_FUNCTION_KEY` env var; adopt the signed-header pattern for any automation.
- [ ] Seed-data convention: `is_beta: true` + `@<app>demo.test` emails.
- [ ] Public forms get 3a–3c on day one.
- [ ] If it's a community app: write the values/mission statement and add the affirmation field before opening signups (§4.5).
- [ ] Schedule the first monthly sweep.
