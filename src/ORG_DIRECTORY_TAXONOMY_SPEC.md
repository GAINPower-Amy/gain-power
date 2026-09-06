# Organization Directory Taxonomy — UI & Form Logic Spec

**Status:** Schema changes applied 2026-09-05 via MCP (all additive). This file specs the UI/form logic that must be implemented in the Base44 visual editor. Companion to the full taxonomy reference doc (maintained outside the repo).

**Scope:** The advocacy/electioneering organization directory (nonprofit_advocacy, party_committee, pac_super_pac, voter_education_registration, labor_union, coalition_table, academic_institute org types). This is distinct from the consultant/vendor taxonomy.

**ANTI-HALLUCINATION:** Do not auto-populate any of the new fields. All values are self-reported by orgs or entered by admins. No inferred or generated content.

---

## 1. Schema changes applied (reference)

New enum values on existing fields:
- `legal_structure`: + `hybrid_pac`, `527`, `fiscally_sponsored_project`, `association`
- `org_type`: + `coalition_table`, `academic_institute`
- `issue_focus`: + `multi_issue`, `technology_ai_privacy`, `rural_agriculture`, `disability_rights`, `youth_children_families`
- `program_tactic_focus`: + `voter_education`, `persuasion`, `election_protection`, `canvassing`, `phone_banking`, `texting_p2p`, `relational_organizing`, `ballot_measure_campaigns`, `public_opinion_research`, `tv_streaming_ads`, `digital_ads`, `radio_audio`
- `target_constituencies`: + `black_women`, `union_members`, `low_propensity_voters`

New fields:
- `affiliated_org_ids` (array) — links c3/c4/PAC entity families
- `org_family_name` (string) — shared family name grouping affiliated entities in search
- `fiscal_sponsor_name` (string)
- `community_size` (enum incl. `prefer_not_to_say`)
- `impact_definition` (string, open-ended)
- `reports_metrics_publicly` (boolean)
- `currently_seeking` (array: staff / volunteers / donors_funders / coalition_partners / vendors_consultants / board_members)
- `profile_last_verified` (date-time)
- `seeking_last_confirmed` (date-time)
- `ein` (string, digits only) — permanent join key for verification
- `verified_legal_structure`, `verification_source`, `verification_checked_at` — what the external source says, recorded separately from self-reported `legal_structure` (admin-write RLS)

---

## 2. Form logic (visual editor work)

### 2.1 Issue discipline rule
- `issue_focus`: max 3 selections, OR `multi_issue` alone.
- Selecting `multi_issue` clears/disables all other issue options.
- Selecting a 4th issue is blocked with helper text: "Pick up to 3 core issues — programs you actively resource — or choose Multi-issue."

### 2.2 Compliance layer — electoral tactics conditional on legal_structure
Tactic availability is legally constrained by tax status. Show/hide and validate:

| legal_structure | Electoral fields behavior |
|---|---|
| `501c3`, `fiscally_sponsored_project` (c3 sponsor) | HIDE: `endorses_candidates`, `donates_to_candidates`, `makes_independent_expenditures`. If `electoral_focus` selected, restrict to `nonpartisan` / `issue_advocacy_only`. Soft warning if partisan tactics selected in `program_tactic_focus`. |
| `501c4`, `501c5`, `501c6`, `association` | Show all; helper text: partisan activity cannot be primary activity. |
| `federal_pac`, `state_pac`, `hybrid_pac`, `527` | Show all. |
| `federal_superpac` | Show all EXCEPT `donates_to_candidates` (Super PACs cannot contribute directly). |

Soft warning copy (c3 selecting partisan tactic): "501(c)(3) organizations must remain nonpartisan. Double-check this selection — partisan electoral tactics belong on an affiliated c4 or PAC listing."

### 2.3 Entity families
- One listing per legal entity. `affiliated_org_ids` links family members; `org_family_name` groups them in search results and renders a "Part of the [family name] family" strip on profiles with links to siblings.
- Electoral tactics live on the c4/PAC listing, not the c3.

### 2.4 Scale fields
- `budget_scale`, `team_size`, `community_size` all optional; absence displays as "Not disclosed." `community_size` includes explicit `prefer_not_to_say`.

---

## 3. Data freshness (automations + UI)

### Decay tiers
- **Tier 1 (stable, annual verify):** legal_structure, affiliated_org_ids, primary_location, founding_year
- **Tier 2 (cycle-paced):** geography, issues, constituencies, tactics, scale bands — flag "May be outdated" at 18 months since `profile_last_verified`; never auto-delete
- **Tier 3 (volatile, 90-day expiry):** `currently_seeking`, `hiring_status` — auto-expire 90 days after `seeking_last_confirmed`

### Rules
1. **Tier 3 auto-expiry (automation):** if `seeking_last_confirmed` > 90 days ago → clear `currently_seeking`, set `hiring_status` to `unknown`. Expired values flip off; never display stale claims.
2. **Freshness badge (UI):** show "Updated [profile_last_verified]" on every public profile. Derived status: Fresh (<12mo) / Aging (12–18mo) / May be outdated (18mo+).
3. **Search ranking:** fresh profiles rank higher in directory search.
4. **Reconfirmation flow:** any org admin confirming "everything's still accurate" sets `profile_last_verified` and `seeking_last_confirmed` to now. Must be a ≤2-minute flow via direct link.

### Nudge sequence (automations)
- 10 months since `profile_last_verified` → reminder email
- 12 months → second reminder
- 18 months → apply "May be outdated" flag
- Annual reconfirmation push window: November–January (post-election)

---

## 4. IRS/ProPublica verification (built 2026-09-05)

Backend function: `base44/functions/verifyOrganization/entry.ts` (admin-only).

**Per-org flow:** admin adds org → call `{action: "search", query: name}` → returns up to 10 ProPublica candidates (name, EIN, subsection, city/state, income) → admin picks the match → call `{action: "confirm", org_id, ein}` → writes ein + verified fields, marks verified, returns mismatch flag and suggested budget_scale from latest 990 revenue.

Rules encoded in the function:
- `verified_legal_structure` records what the IRS says; self-reported `legal_structure` is auto-filled only when empty, never overwritten. Mismatches are flagged for admin review.
- `suggested_budget_scale` is returned, never auto-written (anti-hallucination).
- PAC/Super PAC/527/state PAC orgs are rejected with code `FEC_REQUIRED` — FEC API verification is Phase 2 (needs an FEC API key stored as a secret).
- Batch mode = loop the same confirm call over the seed list once EINs are matched.

Visual editor work needed: admin "Verify org" panel on org profiles — search box, candidate picker, confirm button, mismatch/budget-suggestion display.

## 5. Open items
- [ ] Build form conditional logic (2.1, 2.2) in visual editor
- [ ] Entity family strip on org profile pages (2.3)
- [ ] Freshness badge + derived status display (3.2)
- [ ] Automations: 90-day Tier 3 expiry, nudge emails, 18-month flag
- [ ] Directory search: add filters for new fields (currently_seeking, community_size, org_family_name grouping); ranking boost for fresh profiles
- [x] Verification workflow: ProPublica function built (see section 4)
- [ ] Admin "Verify org" UI panel (visual editor)
- [ ] FEC verification for PACs/527s/party committees (Phase 2; needs FEC API key)
- [ ] Tag governance owner for issue/tactic/constituency vocabularies
