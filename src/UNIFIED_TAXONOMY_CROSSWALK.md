# Unified Taxonomy Crosswalk & Governance

**Status:** v1.0 — audit and crosswalk from full schema + data review, September 11, 2026
**Owner:** Amy Pritchard (tag governance owner TBD — open item carried from org taxonomy spec)
**Companion docs:** `src/ORG_DIRECTORY_TAXONOMY_SPEC.md` (org side), `src/MEMBER_ROLE_TAXONOMY_AND_REGISTRATION_SPEC.md` (member side)

---

## 1. The core declaration

**The `MarketplaceTag` entity is GAIN Power's canonical taxonomy registry.** One registry, many surfaces.

The registry already exists and is substantial: **500+ active tags across 20 families**, with the exact machinery needed for cross-entity consistency:

- `tag_family` — the axis (issue_expertise, job_function, career_level, constituency_expertise, geography, language_capability, employer_type, career_world, employment_rhythm, capability, political_market, client_experience, delivery_type, creative_format, engagement_model, professional_role, provider_type, technology_function, technology_integration, specialty)
- `applies_to` — which entity types a tag serves (organization / individual / technology_product / gig / job)
- `aliases` — machine-readable crosswalk to legacy enum values and synonyms
- `parent_tag_slug` / `service_category_slug` — hierarchy
- `taxonomy_version`, `sort_order`, `status` — governance plumbing

The marketplace side (ProviderService, ProviderTagAssignment, Gig) already consumes it via `marketplace_tag_slugs`. The problem is that **the rest of the platform grew parallel vocabularies that drifted** instead of referencing it.

## 2. The rule going forward

1. **Every classification axis has exactly one canonical vocabulary**, and it lives in (or is mirrored into) the MarketplaceTag registry.
2. **Entity-level enums are allowed** (they're better UX for required single-selects and compliance-critical fields), but each enum value must map 1:1 to a registry tag via that tag's `aliases` array. The enum is a *projection* of the registry, not a sibling.
3. **New values enter the registry first**, then propagate to entity enums. Never the reverse.
4. **Workflow enums are exempt** — status, review_status, claim_status, rsvp_status etc. are operational state, not taxonomy. They stay entity-local.
5. **Anti-hallucination applies to classification**: assigning tags to jobs, orgs, or members is self-reported or admin work. The `ProviderTagAssignment` pattern (`classification_status`: verified/inferred/self_reported/needs_review + `classification_source`) is the template for any automated-assist classification — inferences are always labeled, never silently written.
6. **`org_type` / `legal_structure` remain the compliance spine.** They drive conditional field visibility platform-wide and are never replaced by tags — `employer_type` and `client_experience` tags are discovery lenses layered on top, mapped but not merged.

## 3. Crosswalk by axis

### 3.1 Issues — MOSTLY ALIGNED (fixed 2026-09-11)
| Surface | Vocabulary | State |
|---|---|---|
| MarketplaceTag `issue_expertise` | 28 tags (24 + 4 added today) | **Canonical** |
| Organization.`issue_focus` | 22 enum values | Canonical enum projection; every value now has a registry counterpart |
| Resource.`issue_tags` | ~~17~~ → 22 values | **Fixed today**: extended additively to match org list (was missing the 5 values added in the Sept 5 sweep) |
| MemberProfile | none (free-text `interest_tags`) | **Gap** — member issue field ships with the role taxonomy build, using the same 22-value list |
| Job.`tags` | free strings, all empty | Covered by 3.2 job classification |

Registry tags added today with aliases to enum values: `issue-expertise-campaign-finance`, `issue-expertise-rural-and-agriculture`, `issue-expertise-disability-rights`, `issue-expertise-youth-children-and-families`.

**Pending (needs Amy's OK — record updates):** add `aliases` to the ~20 pre-existing issue_expertise tags mapping to their enum spellings (e.g. Climate ← `climate_action`, Health Care ← `healthcare`, Labor ← `labor_workers_rights`, LGBTQ+ Equality ← `lgbtq_rights`, Democracy ← `democracy_reform`). Registry-only issues (Energy, Environment, Transportation, Consumer Protection, Civil Rights, National Security, AI) have no org enum counterpart — decide whether to add them to `issue_focus` or keep them marketplace-only.

### 3.2 Job function — BUILT BUT DISCONNECTED (highest-priority gap)
| Surface | Vocabulary | State |
|---|---|---|
| MarketplaceTag `job_function` | 26 tags (jobfn-*) | **Canonical** — the job taxonomy we spent weeks on lives here |
| Job.`job_function` | **free-text string, 100% null in data** | Every imported career_center job is unclassified |
| Job.`tags` | free array, 100% empty | Same |
| SalaryReport.`job_function` | 7-value ad hoc enum | Partial subset with different spellings |
| MemberProfile | none | Ships with member role build |

**Fix plan:** (a) add `job_function_slugs` (array of registry slugs) to Job — additive; keep the legacy free field until migration; (b) classification pass over existing jobs (admin/assisted, labeled per rule 5 — never silent AI writes); (c) expand SalaryReport to the jobfn list with aliases for its 7 legacy values; (d) job alerts, job board filters, Democracy Career Coach matching, and the ProgressiveATS syndication payload all key on jobfn slugs. **Without this, every downstream job feature is filtering on nothing.**

### 3.3 Career level / experience
| Surface | Vocabulary | State |
|---|---|---|
| MarketplaceTag `career_level` | 8 tags (Intern → Executive) | **Canonical** |
| MemberProfile.`experience_level` + AccessApplication.`experience_level` | 5 values (entry/mid/senior/director/executive) | Consistent with each other ✓ but needs alias mapping into career_level (entry ← Entry-Level/Assistant + Associate/Coordinator; mid ← Manager; senior ← Deputy Director; director ← Director; executive ← Executive) |
| Job | none | Add `career_level_slug` with the job classification pass |

### 3.4 Employment type / rhythm
Job.`employment_type` (5: full_time/part_time/contract/fellowship/intern) is the standard HR axis; MarketplaceTag `employment_rhythm` (8: Cycle-Based, Session-Based, Term-Limited/Grant-Funded, Permanent…) is the *political* axis and a core ProgressiveATS differentiator (surge hiring, election-year timelines). These are two axes, not one — keep both, jobs should carry both, and the ProgressiveATS requisition spec should adopt employment_rhythm from day one.

### 3.5 Org type / employer type / client type
Four related vocabularies, deliberately distinct roles:
- Organization.`org_type` (17 enum) — **compliance spine**, drives conditional fields. Unchanged.
- MarketplaceTag `employer_type` (~25) + `career_world` (5 groupings) — **career discovery lens** for job seekers. Crosswalk table needed (e.g. org_type `party_committee` → emptype-party-committees-and-coordinated; `labor_union` → emptype-labor-unions).
- MarketplaceTag `client_experience` (24) — who a *vendor has served*. Overlaps employer_type in content but answers a different question; keep separate.
- Recommendation.`client_type` + ProviderClientRelationship.`client_type` (17 each) — should be verified against client_experience tag list and alias-mapped (Phase 2).

### 3.6 Constituencies
Organization.`target_constituencies` (24 enum) vs MarketplaceTag `constituency_expertise` (~20). Content overlaps ~80% with wording drift (bipoc vs Black/Latino/AAPI/Indigenous granular tags; registry adds Arab American, Jewish, Muslim; org adds black_women, low_propensity_voters, students, small_business_owners, general_public). **Fix:** alias-map the overlap; add the org-only values as registry tags; **deprecate the legacy free-text `constituencies_served` array** on Organization (drift risk with the enum sibling).

### 3.7 Geography
Organization.`geography_scope` (9) vs MarketplaceTag `geography` (6). The registry's 6 are a coarser band of the org's 9 (org adds state/district/county/city granularity below Local). Alias-map: national↔National, multi_state↔Multi-State, regional↔Regional, international↔International, {state}↔State, {district,county,city,local}↔Local. State lists (`states_served`, member `work_states`, Job locations) should share one US-state constants file: **create `src/data/us_states.js` if it doesn't exist and import everywhere** (visual-editor/code task). Member geographic scope (new member spec §2.3) uses the same bands: domestic ≈ national, global ≈ international, specific states → states list.

### 3.8 Languages
Organization.`languages_served` (13 enum) ↔ MarketplaceTag `language_capability` (19 as of 2026-10-02 — English and Hindi tags added to close the 13-language crosswalk; plus service capabilities: Translation, Transcreation, Cultural Competency, In-Language Creative/Organizing). Alias-map the 13; the 4 service tags stay marketplace-only. Member profiles should adopt the same 13-language list.

### 3.9 Member roles (new — from member taxonomy spec)
The registry's `professional_role` family is currently creator-economy-specific (Podcaster, UGC Creator…). The new self-defined member roles (consultant, party staff, union staff, union leadership, donor, activist, freelancer, trainer, press) should land as either an expanded `professional_role` family or a new `member_role` family — **Amy's call**, folded into the role-list confirmation already pending. Each role tag alias-maps to its parallel org_type per the people↔org table in the member spec.

### 3.10 Values booleans on profiles — DRIFT, FOLD INTO MEMBER BUILD
MemberProfile and Organization carry hardcoded `values_*` boolean flags (values_pro_democracy, values_reproductive_freedom, values_union_friendly, values_climate_action, values_racial_justice, values_gender_equity) used in profile scoring (`src/lib/profileScore.js`, `src/utils/profileCompletion.js`) and People/Directory filters. This is a fourth issue-adjacent vocabulary. When the member role build happens, decide: keep as a small fixed "values" checklist (it's a values-alignment signal, not issue expertise — arguably fine) or map to issue_expertise slugs. Either way, document the choice here.

### 3.11 Content categories — LOW PRIORITY, ACKNOWLEDGED DRIFT
Training.category (8), ThoughtLeadership.category (8), Guide.category (9), QA.category (9), Tip.category (8) are similar-but-not-identical ad hoc lists. Harmonize into one `content_category` family when the LMS rebuild happens (project brief §3.6); not worth churn before then.

### 3.12 Deprecation list (legacy free-text fields to retire)
- Organization: `categories`, `tags`, `tactics_programs` (superseded by `program_tactic_focus`), `constituencies_served` (superseded by `target_constituencies`)
- Job: `organization_type` (free text — derive from the org record), `job_function` (free text — superseded by `job_function_slugs` after migration)

Retirement = stop writing in UI first, migrate any real values, then remove at production rebuild. Never silent-delete data in the prototype.

## 4. Governance

1. **Name a tag governance owner** (open since org spec). Until named: Amy approves all vocabulary changes.
2. **Change protocol:** propose → add/update MarketplaceTag record (with aliases, applies_to, taxonomy_version) → propagate to entity enums additively → UI forms follow. Enum removals only at production migration.
3. **Slug conventions** (existing, now codified): family prefix per tag (`issue-expertise-*`, `jobfn-*`, `seniority-level-*`, `employment-type-*`, `emptype-*`, `world-*`, `capability-{category}-{family}-*`). Keep them.
4. **ProgressiveATS inherits this registry.** The syndication API payload carries jobfn / career_level / employment_rhythm / issue slugs so both products speak one language from MVP. Flag for Polito Digital discovery: the registry migrates to production as a first-class service, not a lookup table per product.
5. **Airtable/Copper imports** map to registry slugs at ingest via aliases — extend `aliases` rather than fuzzy-matching at query time.

## 5. Prioritized work queue

| P | Item | Type | Status |
|---|---|---|---|
| — | Extend Resource.issue_tags to full 22-value list | schema (additive) | ✅ Done 2026-09-11 |
| — | Add 4 missing issue_expertise registry tags w/ aliases | data (additive) | ✅ Done 2026-09-11 |
| 1 | Alias backfill on existing issue/constituency/geography/language tags | record updates | ✅ Done 2026-10-02 (61 tags aliased across 5 families; Amy approved) |
| 1 | Job classification: add `job_function_slugs` + `career_level_slug` to Job schema; classify existing jobs | schema + admin workflow | ✅ Done 2026-09-14/2026-10-02 (jobfn + career level applied w/ anti-hallucination labels; ~42 in needs_review queue; 44 jobs intentionally level-less) |
| 2 | experience_level ↔ career_level alias mapping | record updates | ✅ Done 2026-10-02 (entry spans both junior tags per §3.3) |
| 2 | org_type ↔ employer_type crosswalk table (registry aliases) | record updates | ☐ |
| 2 | Member issue/language/geography fields use registry lists | schema | ☐ Part of member role build |
| 2 | SalaryReport.job_function → jobfn list | schema (additive) | ☐ |
| 3 | Add org-only constituencies to registry; deprecate constituencies_served | data + UI | ☐ |
| 3 | member_role vs professional_role family decision | Amy decision | ☐ |
| 3 | Content category harmonization | schema | ☐ Defer to LMS rebuild |
| 3 | UI forms hardcode option lists (OrgEdit, AdminContentTemplates ISSUE_TAGS, etc.) — new enum values invisible until forms updated; move to shared constants or registry-driven options at rebuild | code / visual editor | ☐ |
| 3 | Shared US-states constants file | code | ☐ |

## 6. Open questions for Amy

1. ~~Approve the bulk alias backfill~~ ✅ Approved and run 2026-10-02.
2. Registry-only issues (Energy, Environment, Transportation, Consumer Protection, Civil Rights, National Security, AI): add to Organization.issue_focus, or keep marketplace-only?
3. Member roles: expand `professional_role` family or create a `member_role` family?
4. Job classification of the existing imported jobs: admin-manual, or AI-assisted with `needs_review` labeling per the ProviderTagAssignment pattern?
5. Confirm the tag governance owner.
