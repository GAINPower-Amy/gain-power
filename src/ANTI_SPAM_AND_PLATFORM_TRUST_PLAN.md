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

## Decisions needed from Amy

1. **H3 (carried over, now the ONLY open sweep item):** 15 real access applications + 7 real member profiles are in the prototype, some waiting since April. (a) export+delete and hold for launch, (b) approve as early beta users, or (c) close the waitlist form until launch?
2. **Turnstile on Apply/Waitlist?** (Recommended yes — free, global, invisible to most humans.)
3. **Probation window defaults:** 7 days / 3 posts / links stripped — approve or adjust?
4. **Rate limit defaults:** 5 applications per IP/hour; per-account hourly caps of 10 posts, 30 comments, 20 DMs, 15 connection requests — approve or adjust?

## Build sequence (once decisions land)

1. 1a email verification + 1c disposable blocklist + 1e rate limits (backend, Claude-buildable)
2. 1d signal scoring + AdminApplications score column (backend Claude / UI visual editor)
3. 2a probation + 2b rate limits + 2c AI screen (backend, Claude-buildable)
4. 1b honeypot + 2d report buttons (visual editor / Polito bucket)
5. 3b first monthly sweep: October 2026
