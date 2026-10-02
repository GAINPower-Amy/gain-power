# Anti-Spam & Platform Trust Plan
_Drafted 2026-09-09 from Amy's voice memo. Companion to SECURITY_SWEEP_2026-08-17.md._

## The two problems, stated precisely

1. **Spam at the gate and in the content.** gainpower.org is under constant bot pressure — accounts created to post off-topic commercial junk. The goal is NOT to wall the site off: legitimate international collaborators, curious newcomers, and people exploring progressive work should get in with reasonable friction.
2. **Trust in Base44 as a platform.** Scans keep surfacing holes; Amy wants to keep using Base44 but stop the leak-fix-leak cycle.

Design principle for everything below: **never block by geography or IP alone.** Score signals, add friction for suspicious patterns, and route edge cases to human review — which is exactly what the existing three-tier application flow was built for.

---

## Layer 1 — The Gate (application & onboarding)

What already exists and stays:
- Three-tier flow: instant (referral/access code) → fast-track (.org emails + domain allowlist) → **manual review for everyone else**. The manual-review tier IS the international-applicant path: no IP bans, a human decision.
- AccessCode + AdminDomainAllowlist admin tooling.

Additions, in priority order:

**1a. Email verification before the queue.** No application enters the review queue until the email is confirmed. Kills the cheapest bot pattern (fake-email flooding) and keeps Amy's queue human-sized. _Build: backend function + verification token entity; Base44-buildable now._

**1b. Honeypot + timing check on the Apply/Waitlist forms.** A hidden field bots fill and humans never see, plus reject submissions completed in under ~3 seconds. Invisible to real people anywhere in the world. _Build: form change (visual editor or Polito) + server-side check in processAccessApplication._

**1c. Disposable-email domain blocklist.** Reject known throwaway domains (mailinator, guerrillamail, etc.) at submission with a friendly "please use a lasting email" message. Legit international users have real addresses. _Build: static list in processAccessApplication, admin-editable later._

**1d. Signal scoring, not blocking.** Compute a spam-likelihood score per application (disposable-adjacent domain, burst of applications from same IP range, gibberish name patterns, empty/copy-paste why_join, no LinkedIn). Show the score + reasons as a column in AdminApplications so manual review takes seconds per applicant instead of minutes. Suspicious ≠ rejected; suspicious = flagged for the human. _Build: scoring in processAccessApplication writing to a `spam_signals` admin-only field; AdminApplications UI column via visual editor._

**1e. Rate limiting on public endpoints.** Cap applications/waitlist signups per IP per hour (e.g., 5). Rate limiting is not IP banning — a real person applies once; a bot farm hits the cap. Log overflows to SpamLog. _Build: PublicRequestLog already exists as the substrate._

**1f. CAPTCHA — decision needed.** Cloudflare Turnstile is free, privacy-respecting, and works globally (no "click the fire hydrants" hostility to non-US users). Recommended on Apply + Waitlist only, not on login. _Decision: Amy — see bottom._

## Layer 2 — Content defenses (for whatever gets through)

**2a. New-member probation window.** For the first 7 days / first 3 posts (tunable): posts and comments from new accounts enter a "pending" state visible to the author but held from the global feed until auto-released or moderator-cleared; links in content are stripped or nofollowed. Spammers monetize links — remove the payoff and the account is worthless to them. _Build: `probation_until` on MemberProfile + status gate on Post/Comment create; feed queries filter._

**2b. Posting rate limits.** Caps per account per hour on posts, comments, DMs, and connection requests. Generous for humans (nobody sends 30 connection requests an hour), fatal for bots. _Build: backend check on create paths._

**2c. AI spam screen on new-account content.** Backend function scores each post/comment from probation-window accounts (LLM call: commercial-spam likelihood, off-topic-solicitation likelihood). High score → held for moderation + SpamLog entry; low score → publish. Note this is the same AI-screening muscle the Polito brief already promises for candidate screening (§3.9). _Build: Deno function; anti-hallucination rule applies — the model classifies, never rewrites content._

**2d. Report + moderation loop.** AdminModeration queue and moderator role already exist; add a visible "report" affordance on posts/comments/profiles that feeds it. Repeat-reported accounts auto-enter probation. _Build: Report entity + UI buttons (visual editor)._

**2e. Public access model: teasers, login for details (decided + implemented 2026-09-09).** Browse/index pages (jobs, directory, people, events, posts, thought leadership, resources) and marketing pages stay public — they are the shop window. Detail pages (job detail, member profiles, post detail, event detail, article detail) render a `MemberGate` interstitial for logged-out visitors: an in-place "members can view this" card with Join + Sign In CTAs, so shared links convert instead of stranding. **Deliberate exception: org profiles (/org/:slug) stay fully public** — the inviteOrgManager claim emails link straight to them and public visibility is the core "why list your org" pitch. Base44 App Visibility stays on **Public (no login)**; login enforcement lives in the app (Private would kill the waitlist/apply front door; "Public (login required)" is deprecated and gates on Base44 accounts, not GAIN approval).

_Caveat / production follow-up:_ MemberGate is page-level. Entities with `read: true` (jobs, orgs, approved posts) remain directly queryable by logged-out clients, so a determined scraper can still pull full records. The production-grade version is a teaser data model: public reads return teaser fields only (title, org, location, summary), full records require auth — via field-level RLS or a public teaser-serving backend function. Add to the Polito brief as a rebuild requirement.

## Layer 2.5 — Values alignment & germaneness (added 2026-09-09)

GAIN Power is a values-shared community for the progressive / pro-democracy professional ecosystem. Membership and content screening should test for **mission fit**, not just bot-ness. Design rule: screen on mission and behavior, never ideology interrogation — an affirmation plus relevance scoring, not a political quiz. Off-topic-but-harmless content (career milestones, community chat) is glue, not a violation; the target is off-*mission* content.

**V1. Community Values Statement + affirmation at the gate.** A short, plain-language statement of what this community is for (pro-democracy, progressive ecosystem, inclusive, professional) with a required affirmation checkbox on Apply — alongside the existing code-of-conduct and NDA agreements (`agreed_to_values` field on AccessApplication). Draft statement below for Amy's edit. This also becomes the citable basis for moderation decisions: enforcement references a document everyone agreed to.

**V2. Mission-relevance dimension in signal scoring (extends 1d).** The application score gains a second axis: spam-likelihood AND mission-relevance, using democracy_involvement, why_join, organization, current_role, and linkedin_url. Output per application: `{spam_score, relevance_score, reasons[]}` in the admin-only `spam_signals` field. High spam → flag. Low relevance + low spam → "curious newcomer?" flag — Amy explicitly wants these people in, so the queue distinguishes them from bots rather than lumping them together. This is also the strongest spam defense in the whole plan: bots can fake an email, not a coherent answer about their democracy work.

**V3. Germaneness axis in the content AI screen (extends 2c).** The screen classifies probation-account content into four buckets with different handling: `germane` → publish; `off_topic_benign` → publish (community glue); `off_mission_commercial` (MLM, generic B2B sales, unrelated promotion) → hold for moderation; `spam` → hold + SpamLog. Anti-hallucination rule stands: classify only, never rewrite.

**V4. Org directory values attestation.** The brief already promises a Democratic & Progressive values filter for consulting/vendor orgs (§3.3). Implement as self-attested field + the existing admin-controlled verification badge architecture: orgs attest, GAIN Power verifies, badge is GAIN-issued. Slots into the existing org taxonomy spec as a discovery field.

**Community Values Statement (APPROVED by Amy 2026-10-02 — canonical text below; revisions require Amy's sign-off):**

> GAIN Power is a professional community for people who power progressive change — campaign staff, organizers, advocates, nonprofit professionals, consultants, and the vendors who serve them. We share a commitment to democracy, to progressive values, and to building a political ecosystem where underrepresented communities lead. This is a working community: what we post, sell, and promote here serves that mission. We welcome newcomers who are curious about this work. We don't welcome those who would use this space to sell unrelated products, harvest contacts, or work against the values that bring us together. By joining, you affirm that you're here for this mission and agree to our Code of Conduct.

---

## Layer 3 — Base44 platform trust (getting off the leak-fix-leak treadmill)

The August sweep is now fully closed except H3 (see decisions). The pattern going forward:

**3a. Secure-by-default rules — enforced at creation time, not found in scans.**
- Every new entity ships with explicit RLS on all four operations; `read: true` requires written justification in the schema description.
- Every `admin_notes`-style field gets field-level read+write admin RLS on day one (the pattern is now consistent across MemberProfile, FeatureRequest, TechnologyProduct, AwardNomination, AccessApplication).
- Backend functions never trust client-supplied role/identity/automation flags — auth comes from `base44.auth.me()` or a signed system-key header (the inviteOrgManager pattern, now fixed).
- Service-role writes only in backend functions, never reachable by unvalidated client input.

**3b. Monthly sweep cadence.** Repeat the SECURITY_SWEEP audit monthly (same scope: all entity RLS, field RLS on sensitive fields, function auth, exposed routes, secrets, PII). Findings logged to dated `src/SECURITY_SWEEP_YYYY-MM-DD.md`. Any Claude session can run it; the checklist is the August file's scope line.

**3c. Security event logging.** SpamLog and PublicRequestLog exist; extend logging to failed auth on backend functions, RLS denials where surfaced, and all admin destructive actions. This is also a Polito brief requirement (§3.12), so building the habit now transfers.

**3d. Production build inherits all of this.** The Polito brief mentions "spam detection and security logging" in one line (§3.12). This document should become an appendix/exhibit to the brief so the production platform gets Layers 1–3 as requirements, not afterthoughts — same move as making the brief Exhibit A in the contract.

---

## Decisions — status as of 2026-09-13

**DECIDED (1–4 delegated to Claude by Amy, 2026-09-13):**
1. **H3 → export and hold (a).** All 34 real applications (queue grew from 15 since the August sweep) exported to CSV (delivered to Amy) and imported into the GAINiverse CRM as Individuals tagged "GAIN Power Waitlist" (9 already existed — matched by email; one "Fake Org" test record skipped; one accidental Nicolás Macri duplicate marked ZZ-DUPLICATE for Amy to delete). Waitlist form STAYS OPEN; future applications get periodically swept to the CRM the same way. Remaining execution for the build session: purge AccessApplication records + the 7 real MemberProfiles from the prototype (no record-delete via MCP — use a one-off admin backend function or the dashboard; export is done, so deletion is safe any time). Outreach to waiting applicants (oldest: Darcy Burner, April) is Amy's call.
2. **Turnstile → yes**, Apply + Waitlist forms only, never login. Needed from Amy before that piece ships: a free Cloudflare Turnstile site key + secret key (env var).
3. **Probation → approved as proposed:** 7 days / first 3 posts / links stripped, content held from global feed.
4. **Rate limits → approved as proposed:** 5 applications per IP/hour; per-account hourly caps 10 posts / 30 comments / 20 DMs / 15 connection requests.

**DECIDED 2026-10-02:**
6 (moved up). **Curious-newcomer stance — CONFIRMED by Amy:** low-relevance + low-spam applicants get a distinct "curious newcomer" flag and default toward approval. Not treated as suspicious.

**DECIDED 2026-10-02:**
5. **Community Values Statement — APPROVED AS-IS by Amy** (draft in Layer 2.5/V1, no edits, no added partisan-boundary disclaimer line). `agreed_to_values` field added to AccessApplication same day. Remaining: Apply form checkbox (visual editor) wired to the field; statement page/link. Amy may still revise wording any time before production launch — if she does, update here and the Apply copy together.

**ALL SIX DECISIONS NOW CLOSED. Build sequence below is unblocked.**

## Build sequence (once decisions land)

1. 1a email verification + 1c disposable blocklist + 1e rate limits (backend, Claude-buildable)
2. 1d + V2 signal scoring with spam AND relevance axes + AdminApplications score column (backend Claude / UI visual editor)
3. 2a probation + 2b rate limits + 2c/V3 four-bucket AI screen (backend, Claude-buildable)
4. V1 values affirmation field + Apply form checkbox; V4 org attestation field per taxonomy spec (schema Claude / form visual editor)
5. 1b honeypot + 2d report buttons (visual editor / Polito bucket)
6. 3b first monthly sweep: October 2026
