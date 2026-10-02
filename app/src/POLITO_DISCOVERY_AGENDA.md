# Polito Digital Discovery Agenda

**Status:** v1.0 draft — 2026-10-02, assembled from the May 2026 project brief + all decisions and requirements accumulated since
**Owner:** Amy Pritchard
**Purpose:** Single consolidated agenda for the rebuild scoping session(s) with Polito Digital. The May brief (`GAIN_Power_Project_Brief_PolitoDigital.docx`) remains the scope document; this is the delta — what's been decided, built, or learned since, plus every open question in one place. Intended use: Amy reviews/edits, then this goes to Polito ahead of the discovery session.

**Companion exhibits (should travel with the brief):**
- `src/ANTI_SPAM_AND_PLATFORM_TRUST_PLAN.md` — trust & safety requirements (brief §3.12 covers this in one line; this doc is the real spec)
- `src/BASE44_SECURITY_PLAYBOOK.md` v1.1 — security patterns the production build must inherit
- `src/UNIFIED_TAXONOMY_CROSSWALK.md` — taxonomy governance (see §B)
- `src/ORG_DIRECTORY_TAXONOMY_SPEC.md`, `src/MEMBER_ROLE_TAXONOMY_AND_REGISTRATION_SPEC.md` — directory & member model
- `src/DIRECTORY_VS_MARKETPLACE_MODEL.md` — marketplace vs directory conceptual boundary

---

## A. Architecture (brief §12, expanded)

1. **Backend architecture:** stay on Base44 BaaS, extend it, or rebuild on a different stack. Context Polito needs: prototype is functional blueprint; GCP has been informally favored for BigQuery analytics fit, but Amy is deferring the final infra call until a technical lead is hired — Polito should present options, not assume a decision.
2. **Shared identity / SSO** between GAIN Power and ProgressiveATS: provider, shared DB, or other (brief §8.2).
3. **Data migration from gainpower.app:** simpler than the brief implies — all prototype data is synthetic by policy (real applications/profiles were exported to CRM and purged; real users onboard only at production launch). Migration = schemas + taxonomy registry + content, not user data.
4. **Teaser data model (NEW rebuild requirement):** the prototype's MemberGate is page-level only; entities with public read remain scrapeable. Production must serve teaser fields publicly (title, org, location, summary) and full records behind auth — field-level RLS or a teaser-serving API layer. (Anti-spam plan, Layer 2 caveat.)
5. **Analytics platform selection** (brief §12) — both products.

## B. Shared taxonomy service — headline addition since the brief

The `MarketplaceTag` registry (500+ tags, 20 families, aliases, hierarchy, versioning) is now the platform's canonical taxonomy, fully alias-mapped to entity enums as of 2026-10-02 (issues, constituencies, geography, languages, career levels; jobs classified with anti-hallucination labels).

**Discovery asks:**
1. The registry migrates to production as a **first-class shared service** consumed by both GAIN Power and ProgressiveATS — not a per-product lookup table. The ProgressiveATS syndication payload carries jobfn / career_level / employment_rhythm / issue slugs so both products speak one language from MVP (crosswalk §4).
2. UI forms stop hardcoding option lists — all selects become registry-driven (prototype has drift: OrgEdit, AdminContentTemplates, etc.).
3. Shared constants where enums are genuinely static (e.g., one US-states file).
4. Governance protocol (crosswalk §4) carries over: new values enter the registry first; enum removals only at migration.

## C. Trust, safety & security requirements

1. Anti-spam plan Layers 1–3 become production requirements, not afterthoughts: tiered access (instant/fast-track/manual review — the manual tier IS the international path, no IP bans), probation windows, rate limits, signal scoring on two axes (spam AND mission-relevance, with the approved curious-newcomer default-approve stance), four-bucket content screen, Turnstile on public forms, honeypot + report buttons (currently in the "Polito bucket").
2. Community Values Statement (approved 2026-10-02) gates registration with `agreed_to_values` affirmation; it is the citable basis for moderation.
3. Security event logging platform-wide (failed auth, RLS denials, admin destructive actions) — brief §3.12, specified in anti-spam plan §3c.
4. Security playbook patterns (coupon-style enumeration checks, field-level RLS on admin notes/PII, admin-gated routes, no client-trusted authorization fields — see the `inviteOrgManager` spoofing fix) inherited as build standards, with the monthly sweep protocol.

## D. Anti-hallucination platform rules (non-negotiable, platform-wide)

1. All automated classification is labeled (`classification_status` + `classification_source`, the ProviderTagAssignment pattern); inferences are never silently written.
2. AI screens classify; they never rewrite user content.
3. AI never auto-populates profile/org data; placeholders are explicitly marked as placeholders.
4. Applies to brief §3.9 (candidate screening) and §3.11 (AI features) — same muscle, same rules.

## E. Job board ↔ ProgressiveATS integration

1. Syndication payload spec (see B.1). Status sync both directions per brief §8.1.
2. **`employment_rhythm` is a day-one ATS differentiator** (Cycle-Based, Session-Based, Term-Limited/Grant-Funded, Permanent…): the political-hiring axis alongside standard employment_type. Jobs carry both axes; requisitions adopt rhythm from MVP (crosswalk §3.4). This is a concrete answer to the brief's "differentiation from Rippling" question.
3. Rippling feature-comparison session still needed (brief §12).

## F. Scope reconciliation — wireframe vs brief (from `src/NAVIGATION_WIREFRAME_ISSUES.md`)

Prototype features NOT in the brief — Amy to decide add-to-scope vs prototype-only, in discovery:
- Services / gig marketplace (Fiverr-style; distinct from RFP marketplace and digital products)
- Swipe Jobs (mobile discover) + PWA install flow
- Ecosystem Map
- AI Resume Review + Career Path (brief lists Career Agent, Interview Simulator, Salary Benchmarking only)
- Newsletters nav section; Programs (RootsCamp, Career Fairs, MPX)

Brief features with no nav home — decide placement:
- Digital Marketplace public browse page (§3.8)
- Org comparison tool (§3.3)
- Saved lists & bookmarks (§3.2)

Also: enumerate the full admin page list before handoff (wireframe admin spec ends in "etc.").

## G. Monetization & Stripe

1. GAIN Power has an existing Stripe account; prototype connects via Base44 native onboarding (in progress). Production needs the full architecture: membership subscriptions (3 tiers per brief §3.10), job posting products (18 products defined, discount logic lives in `createPaymentIntent` / `finalizePaidJobOrder`), digital resource sales with secure fulfillment, webhooks with signature verification (already the prototype pattern).
2. ProgressiveATS billing is separate Stripe (brief §7); pricing model TBD in discovery.

## H. Vendor evaluations needed (brief §12, unchanged)

LMS video delivery (host vs Vimeo/Wistia), resume parsing, e-signature (DocuSign/HelloSign/other), analytics, transactional email.

## I. Democracy University boundary

Legally separate organization. Hard data firewall: trainer recruitment handoff happens off-platform (email or click-off link), no data sync. Handoff mechanism + entity name still need Amy's confirmation — flag so the LMS build doesn't assume integration.

## J. Process & asks (brief §§9–11, reaffirmed)

Agile two-week sprints; discovery before build; staging before production; Polito to bring architecture recommendation, team structure, Phase 1 timeline + estimate, Phase 2 ROM, comparable case studies.

## K. Open items on Amy's side (may land during discovery; don't block on them)

- Final 15-role member list sign-off; `member_role` vs `professional_role` family naming
- Registry-only issue tags: add to org enum or keep marketplace-only
- Tag governance owner
- RFP nav positioning (under Directories vs Jobs)
- Explicit self-reported freelance-availability field
- Phase 2 markers: impact framework (nullable placeholder fields recommended now), PAC/527/FEC verification, marketplace trainer portal
