# Member Role Taxonomy & Registration Gating Spec

**Status:** Draft v1.1 — structured from Amy's Otter dictation, September 11, 2026. **Front-door subset implemented 2026-09-11** (see §9): practitioner status, role multi-select, geographic scope, identity-validation framing, and press pass request are live on the Apply/waitlist form, backend whitelist, and admin review queue. Per-role visibility toggles, member-profile fields, and directory filters remain for the member build.
**Owner:** Amy Pritchard
**Companion docs:** `src/ORG_DIRECTORY_TAXONOMY_SPEC.md` (org-side taxonomy), `src/ANTI_SPAM_AND_PLATFORM_TRUST_PLAN.md` (trust & gating layer)

---

## 1. Purpose

GAIN Power should function as **a directory of democracy practitioners** — the member side of the same taxonomy discipline already built for the org directory. At signup, people **self-define their roles**, and how people show up in this space becomes structured, filterable data.

Core principle: **people categories parallel organization categories.** A person is "party staff," an org is a "party organization." The two taxonomies should mirror each other so directory search, matching, and the ProgressiveATS talent-network integration can traverse both sides cleanly.

---

## 2. Role Self-Definition (Multi-Select, Per-Role Visibility)

Rules:

- Members choose their own roles at registration and can edit them later.
- **Multi-select** — a person can hold several roles simultaneously (e.g., consultant + donor + trainer).
- **Per-role visibility toggle** — each selected role can be marked public or private. Private roles are visible to the member and platform admins only, never in directory search or on the public profile.

### 2.1 Role categories (people ↔ org parallel)

| Person role | Parallel org category | Notes |
| --- | --- | --- |
| Consultant | Consulting firm | Affiliated with a firm |
| Freelancer / independent consultant | — | Individual not attached to a firm: freelance writer, graphic designer, photographer, etc. Consider a freelancer sub-specialty field. |
| Party staff | Party organization | |
| Nonprofit staff | Nonprofit organization | |
| Advocacy staff | Advocacy organization | |
| Union staff | Union | Employed staff |
| Union leadership | Union | **Elected** leadership — distinct from staff |
| Donor | — | Any giving level; aspirationally everyone checks this |
| Activist / volunteer | — | Works outside politics, gives time to the space |
| Trainer | Democracy University | Special handling — see §6 |
| Journalist / press | — | Special handling — see §5 |

*Open item:* confirm the full enumerated list with Amy before schema build — the dictation is illustrative ("any number of things"), not exhaustive.

### 2.2 Practitioner status (required, single-select)

Separate from roles, every member declares one engagement level:

1. **Full-time** political practitioner / democracy professional
2. **Aspiring** political practitioner / democracy professional
3. **Activist / volunteer** — day job outside politics and democracy, contributes time

This is the field that lets the platform distinguish professionals from community supporters without excluding either.

### 2.3 Geographic scope of work (required)

- Domestic (US)
- Global / international
- Specific states only → multi-select state list

Mirrors the org directory geography fields; needed for directory filtering and ProgressiveATS candidate sourcing.

---

## 3. Registration Gating & Identity Validation

Registration is where community quality is enforced. GAIN Power is an **open-door community** — the explicit contrast is with the many closed-door spaces in the sector — but open-door ≠ unvetted.

### 3.1 Identity validation (required)

Every applicant must provide at least one verifiable identity signal, e.g.:

- A public LinkedIn profile
- Their name listed on an organization or campaign website
- (Extend list as patterns emerge — treat as an admin-reviewable evidence field, not an automated check, consistent with the admin-controlled trust-signal principle.)

### 3.2 Who is not welcome

- **"Armchair trollers"** — people whose engagement with politics is trash-talking politicians and operatives on Reddit/X/Facebook. No path in.
- **Bots** — the anti-spam plan is the enforcement layer here.
- **Voyeurs** — people who want to observe without participating or identifying themselves route to the press pass path (§5) or are declined.

### 3.3 Values alignment

GAIN Power is a **values community**: the values are **democracy and truth**. Transparency is a feature — nothing on the site is or should be secret — but truthfulness and good-faith participation are conditions of membership.

> **⚠️ Feeds open decision #5 (Community Values Statement).** Amy's dictation includes partisan boundary language ("Republicans aren't really welcome… maybe Never-Trumper Republicans"). The Values Statement draft needs Amy's explicit call on how this is phrased publicly — the platform's standing guardrail is that it serves progressive/democracy professionals without engaging in partisan politics itself, so the public-facing language should likely be framed as values alignment (democracy, truth, progressive ecosystem) rather than party ID. **Do not publish partisan-exclusion language without Amy's sign-off.**

> **Relates to open decision #6 (curious newcomer flag):** aspiring practitioners and activists/volunteers are explicitly welcome — the practitioner-status field (§2.2) gives the anti-spam system a structured way to default these applicants toward approval rather than treating low professional footprint as spam signal.

---

## 4. Directory Implications

- Member directory becomes filterable by role, practitioner status, and geographic scope — the person-side equivalent of the org directory's taxonomy filters.
- Private roles are excluded from all directory queries and public profile rendering (RLS at the field/record level, consistent with the `admin_notes` pattern).
- Freelancers surface in vendor/RFP discovery alongside consulting firms — an independent individual is a legitimate procurement match.

---

## 5. Press Pass System

Journalists are welcome, but under a distinct, labeled status:

- Journalists must **request a press pass** rather than register as regular members.
- Press members are **visibly identified as neutral press** throughout the platform.
- Press profiles carry **press credentials** (outlet, beat, credential evidence) — this is their validation path.
- Press members are **not contactable for work or advice** — they are inside to observe and report, not to participate in the marketplace. Exclude from talent search, RFP matching, and ProgressiveATS sourcing.
- Rationale: nothing on the platform is secret; press presence is fine. The requirement is honest identification, not exclusion.

Implementation sketch: `press` as a special account type or role with (a) an admin-approved request workflow, (b) a visible badge (admin-controlled, like verification badges), (c) hard exclusions from marketplace/talent surfaces.

---

## 6. Democracy University Trainer Recruitment (Data Firewall)

GAIN Power can recruit trainers for **Democracy University**, but the two are **legally separate organizations** — Democracy University is a project of a 501(c)(3) [transcript: "RC three" — confirm exact entity with Amy]. Data firewalls between them must stay up.

Rules:

- Members can indicate trainer interest on GAIN Power, but **actual trainer signup happens on Democracy University's own system**.
- Mechanism: either (a) a triggered email invitation, or (b) a click-off link out to Democracy University's signup. **No data sync, no shared records.**
- GAIN Power stores at most the fact that a member expressed trainer interest — nothing from the Democracy University side flows back.

> **Open decision for Amy:** email invitation vs. click-off link (or both).

---

## 7. Schema & Build Notes (for implementation session)

- Likely fields on the member profile entity: `roles` (array of enum), `role_visibility` (per-role map or parallel array), `practitioner_status` (enum, required), `geographic_scope` (enum), `work_states` (array), `identity_validation` (evidence text/URL, admin-verified flag), `press_pass_status` (enum: none/requested/approved), `trainer_interest` (boolean).
- Per standing rules: no AI-generated/auto-filled profile content; all seed/test records use `@gainpowerdemo.test` + `is_beta: true`; verification and press badges are admin-controlled only.
- Read the full current schema before any `update_entity_schema` call (full-replacement semantics).
- Registration flow UI changes require the Base44 visual editor / builder AI — not MCP schema tools alone.

---

## 8. Open Questions for Amy

1. Final enumerated role list (§2.1) — confirm and extend. **A provisional 15-value list is now live at the front door** (consultant, freelancer_independent, campaign_staff, party_staff, nonprofit_staff, advocacy_staff, government_staff, union_staff, union_leadership, trainer, donor, activist_volunteer, student_aspiring, journalist_press, other); extend additively.
2. Public phrasing of values alignment / partisan boundary (§3.3) — blocks Values Statement (open decision #5).
3. Democracy University trainer handoff mechanism: email, click-off, or both (§6).
4. Confirm Democracy University's fiscal sponsor entity name ("RC three" in transcript).
5. ~~Should press pass requests launch with v1 registration or follow as fast-follow?~~ **Resolved 2026-09-11: launched at the front door** — selecting Journalist/Press on Apply reveals a required credentials field; `press_pass_requested` is derived server-side and badged in the admin queue. The full press account type (visible platform badge, marketplace exclusions) remains member-build work.

## 9. Front-door implementation record (2026-09-11)

- **AccessApplication schema (additive):** `practitioner_status` (enum), `roles` (array enum, 15 provisional values), `geographic_scope` (enum), `work_states` (array), `press_pass_requested` (bool, server-derived), `press_credentials` (string). Also formalized `tier`, `domain_triggered`, and `client_ip` (admin-only field RLS) which the submit function was already writing.
- **`submitAccessApplication` function:** whitelist extended with server-side enum validation; press flag derived from role selection, never trusted from the client; work_states only persisted when scope = specific_states.
- **`src/pages/Apply.jsx`:** practitioner-status select, role pill multi-select (required, client-validated), geo scope + conditional states input, press credentials panel, and the LinkedIn field relabeled as the identity-verification ask ("Verify it's you") per §3.1.
- **`src/pages/AdminApplications.jsx`:** review queue now shows a color-coded practitioner-status badge, PRESS PASS REQUEST badge (credentials on hover), role chips, geo scope + states, and a "Verify identity ↗" link on the evidence URL.
- **Vetting model:** practitioner_status gives the curious-newcomer signal for anti-spam decision #6 (aspiring/activist ≠ spam); roles + geo make relevance legible at a glance; identity link makes the §3.1 validation check one click. Existing pending applications (pre-change) simply lack the new fields — the admin UI renders them gracefully.
- **Checkpoint:** "Front-door vetting fields" saved in Base44 for rollback.
