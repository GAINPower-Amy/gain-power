# Directory vs. Marketplace — Naming & IA Model

**Status:** Decision confirmed with Amy 2026-09-23 (voice memo + follow-up chat). This is the canonical model for how "directory" and "marketplace" concepts are named and organized across GAIN Power. Read this before touching any page copy, nav labels, or new schema related to providers, orgs, or listings.

## 0. Platform positioning (2026-09-24) — read this before anything else

**GAIN Power is a multisided marketplace, job-board first.** The job seeker ↔ employer loop is the original, core relationship that bootstraps everything else on the platform — every other side (directory browsing, provider/consultant marketplace, RFPs, Democracy University training, events) is an expansion built outward from that core, not a peer replacing it. Whatever else gets built, the job board stays the anchor, not one feature among many.

This is the underlying reason §3's decision already makes sense: `Organization` is modeled as a single universal employer concept (every legal-status type — nonprofit, PAC, campaign, company — flows into the same entity and the same job-board attachment) precisely because the job board is the core loop everything else radiates from. It should also inform prioritization going forward: job-board-adjacent work (e.g. the JobProducts/Stripe checkout fix already done this session) sits closer to the core than directory/marketplace IA cleanup, which matters but is an expansion layer, not the anchor.

---

## 1. The core rule

**Marketplace = money is actually paid through GAIN Power.** That's the entire dividing line. Everything else — browsing, contacting, submitting an RFP, requesting a quote or pricing, getting hired off-platform for a full retainer engagement — is **Democracy Directory**, no matter how serious or high-dollar the engagement is.

This deliberately keeps "marketplace" small. Amy expects few orgs to actually transact on-platform and wants the product to reflect that honestly rather than branding the whole provider-browsing experience as a marketplace when it mostly isn't one.

## 2. What's Directory vs. what's Marketplace

| | Democracy Directory | Marketplace |
|---|---|---|
| **What it is** | Every org and person profile; browsing, contact, RFPs, quote/pricing requests | The narrow subset where GAIN actually processes payment |
| **Scope** | Universal — every org, every person, every `ProviderService` regardless of pricing model | `ProviderService` with `buy_now_enabled = true`, and all `Gig` listings |
| **Payment** | Off-platform, always (even for a $500k retainer via RFP) | On-platform checkout (confirmed 2026-09-23: Gigs are paid through GAIN, matching the existing `packages`/`price`/`order_count` schema — this is a true TaskRabbit-style on-platform transaction, not just a connection) |
| **Who's in it** | Companies, nonprofits, PACs, campaigns, party committees, individuals — anyone with a profile | Companies/orgs selling ongoing services or products directly (`ProviderService.buy_now_enabled`), and individuals/very small firms selling short-term, one-off project work (`Gig`) |
| **Brand name** | **Democracy Directory** | "Marketplace" reserved narrowly for buy-now/Gig checkout flows only |

**Gig vs. ProviderService are not redundant** — they were initially flagged as a possible consolidation target, but they serve genuinely different engagement patterns and should stay as separate entities:
- `ProviderService` = ongoing/project work, retainer/hourly/custom-proposal pricing, contact-first or request-a-quote — the Capterra/Knot side.
- `Gig` = discrete, short-term, packaged, buy-now — the TaskRabbit/Thumbtack side, for individuals and very small firms.

## 3. Legal structure fork — already correctly modeled, no changes needed

Amy's description of the org-type fork ("they're either a c3, a c4, a PAC... or an LLC, S-Corp... and can only have one") is already fully and correctly implemented:
- `Organization.legal_structure` (required, single-select): `501c3`, `501c4`, `501c5`, `501c6`, `federal_superpac`, `federal_pac`, `hybrid_pac`, `state_pac`, `527`, `fiscally_sponsored_project`, `association`, `other_nonprofit`, `for_profit`, `other`
- `Organization.org_type` (required, single-select) includes `party_committee` and `candidate_campaign` as distinct values alongside vendor/company types
- Every org, regardless of legal status, is a potential employer and flows into the same job-board attachment — this is why they're a single entity rather than split by type.

No schema work required here. This section exists in the spec only to confirm the decision and prevent a future session from re-litigating it.

## 4. Confirmed violation of the rule (current state, as of 2026-09-23)

`ServicesHub.jsx`, `MarketplaceHome.jsx`, and `MarketplaceCompare.jsx` currently brand the **entire general provider-browsing experience** — which is mostly RFP/contact/quote-based, i.e., Directory by this rule — as "GAIN Marketplace": "Browse Marketplace," "Search Marketplace," "GAIN Marketplace · Context-aware comparison," etc. This applies the Marketplace label regardless of whether any given provider has `buy_now_enabled` on.

`Help.jsx` already contains language gesturing at the correct separation ("Marketplace services are listed separately from organization type") but the actual pages never implemented that separation.

**Confirmed rename (2026-09-23):** the general provider/org browsing experience — today's `ServicesHub`/`MarketplaceHome`/`MarketplaceCompare`, and likely the broader `Directory*` page family — becomes **Democracy Directory**. "Marketplace" branding is reserved strictly for `buy_now_enabled` `ProviderService` listings and `Gig` checkout flows.

## 5. Refined decision (2026-09-24 voice memo): marketplace is a FILTER, not a section

Amy: "I really want the directory and marketplace to be one where those selling on the site (marketplace) is just a filter." This supersedes the plan in §4 to simply rename ServicesHub/MarketplaceHome/MarketplaceCompare's copy. The actual target IA is **one unified browse/list experience** for orgs and providers, with a filter (e.g. "Sells on GAIN Power") that narrows to `buy_now_enabled` `ProviderService` listings and published `Gig`s. This is a bigger lift than a copy-only rename — it likely means merging the ServicesHub/MarketplaceHome query and filter UI into one page/list rather than keeping them as separate destinations that happen to share a name. Not yet executed.

Amy also reframed the top-level model slightly: **Organization is the single top-level concept** (she thinks of these like LinkedIn company pages). Everyone is an employer at that level (one global job search across all org types — already true today). Below that, the fork is legal/tax status (already correctly modeled — see §3). The "consultants/firms/freelancers/tech companies" category she once called "marketplace" is explicitly **not defined by whether they charge** — free and paid (on- or off-platform) providers all belong in the same bucket; only the on-platform-checkout subset is "marketplace," and now only as a filter, not a destination.

## 6. Resources — confirmed as a third, separate directory-like bucket

Amy explicitly separates "resources" (training programs, toolkits, other directories, anything useful to the community) from both the org directory and the provider/marketplace filter. Maps to existing `Training`, `Resource`, `Guide`, `Tool` entities — no schema gap identified, just confirms these should stay a distinct top-level section rather than being folded into the directory.

## 7. Freelancers/Gigs are disconnected from real people — confirmed gap

Amy: "we also have freelancers, and freelancers are people, right?" Confirmed by schema read (2026-09-24): `Gig.seller_email`/`seller_name`/`seller_title`/`seller_headshot` are plain denormalized strings with **no link field to `MemberProfile`**. A freelancer's Gig listing doesn't reflect profile updates, connections, or reviews on their real profile — it's an island. Proposed additive fix (not yet executed, pending go-ahead): add `seller_gain_id` (matching the `GAINIdentity.gain_id` pattern used elsewhere) to `Gig`, keep the existing display fields as a denormalized snapshot for performance/history.

## 8. Organization dedup — open, partially unresolved

Amy wants domain-based duplicate prevention ("can't have DNC and the Democratic Party, even if they have two domains") but her own example shows domain matching alone won't catch known-alias duplicates (same org, different domains, different common names). Needs a hybrid approach: domain match for the common case, plus some canonical-name/alias registry for known aliases — likely connects to the existing `MarketplaceTag` alias-backfill pattern already in progress. Not scoped or built yet.

## 9. Reviews — transparent, not anonymous; "org control" needs definition

Amy wants ratings/reviews/performance metrics to have "a Glassdoor element," but explicitly **not anonymous** — fully transparent, identified reviewers. **Confirmed 2026-09-24:** "control" means respond/flag/dispute only — reviews stay visible; orgs do not get edit/remove power over reviews about themselves. This should inform any future review-moderation UI (an org-facing response/flag action on `Review`/`Testimonial` records, not an edit or delete path).

## 10. Referral/lead-gen attribution — paid-tier feature

Amy wants to track and show how a hire/lead was referred through GAIN Power (to demonstrate lead-gen value), but explicitly **only for paid-tier orgs**. This is the same territory as the standing Phase 2 impact framework (win/loss record, cost-per-contact efficiency metrics) already in project memory — not a new initiative, but confirms it should be gated to paid membership rather than universal.

## 11. Complaint-submission tool — explicitly backlog

Amy flagged wanting a separate place to submit/investigate complaints about orgs or providers, but called it "vague" and "nice to have." Logged as backlog, not scoped.

## 12. GAIN Power vs. GAINiverse CRM — audit, not sync

Amy clarified this whole conversation is about the **GAIN Power platform**, not ProgressiveATS. Separately, she wants to understand what data overlaps between the GAINiverse CRM (internal, separate from the platforms) and GAIN Power/ProgressiveATS — explicitly **not** committing to syncing them, just wanting visibility into the overlap. Treat as a future field-mapping audit, distinct from any sync/integration work.

## 13. Possible mistranscription — needs Amy's confirmation

Memo said training is mostly delivered via "Christian University" — **confirmed 2026-09-24 as an Otter mistranscription. The real name is Democracy University** — GAIN Power's training/LMS delivery partner, part of the same branded family as Democracy Directory and Democracy Career Coach.

## 14. Not all jobs are hiring staff (2026-09-24)

Extends §0: an organization looking for tools, technology, products, or services is also filling a "job," conceptually, even though the fulfillment mechanic differs from a staff hire.

**Confirmed 2026-09-24: `Job` and `RFP`/`StandardSolicitation` stay separate systems, as already built.** No entity merge — `JobApplication` (resume/cover letter) and `Proposal`/`ProposalScore` (scoped pricing, rubric-scored) serve genuinely different fulfillment mechanics, and merging them would degrade both. Full unification was explicitly discussed and rejected.

**Not yet confirmed with Amy:** whether a lighter, IA-only version of this idea is still wanted — a single "Post a Need" entry point that branches to the right existing flow, one browsable feed showing both staff jobs and open RFPs (filterable by type), moving "GAIN Standard RFPs" out from under Directories and into Jobs & Careers in the nav, and a shared top-line "opportunities posted" count for messaging/analytics — all without touching the underlying entities. Proposed, not agreed to yet.

## 15. Unified directory browsing — granularity and people-comingling (2026-09-24, tentative)

**Confirmed via screenshot review:** "Firms & Freelancers" (`DirectoryConsultants.jsx`) and "Services Marketplace" (`ServicesHub.jsx`) already overlap in a confusing way — not identical data, but different granularities of the same population: DirectoryConsultants browses `Organization` records (8 org types) at the company level with full filtering/compare/RFP; ServicesHub browses individual `ProviderService` listings plus a narrow tech-vendor `Organization` slice plus individual `MemberProfile` freelancers. Neither is reliably "transactional" — same mislabeling as spec §4, now showing up in the nav itself.

**Direction discussed (tentative, not locked):** one unified list rather than a granularity toggle. What a firm or person specifically does (polling, digital ads, web design, etc.) becomes a filter/tag on their row — extending the existing "specialties" filter pattern already in `DirectoryConsultants` — rather than splitting company-level vs. service-level into separate browsing modes.

**Real constraint raised (2026-09-24):** `Organization` profiles are intentionally fully public (supports the org-claim funnel); `MemberProfile` detail is intentionally gated behind login (`MemberGate`) — a deliberate privacy protection, more consequential here than on a generic platform since much of this community does politically sensitive work. A literal one-list-of-interchangeable-rows design would force either stripping that gate off freelancers (undoing an intentional protection) or quietly special-casing person-rows anyway.

**Proposed resolution (tentative):** individuals appear in the unified list as a storefront card (title, category, price, rating, optional headshot — conceptually like a `Gig` listing) rather than their full `MemberProfile`. This preserves one browsable list and keeps the existing privacy gate untouched. Amy's "sure" (2026-09-24) reads as directionally acceptable rather than a fully locked decision — worth re-confirming before this is built, especially whether the underlying worry was privacy specifically or something closer to a trust/professionalism concern (solo freelancer vs. established firm parity) that this design doesn't fully address.

**Refined 2026-09-24 — the real dividing line is affiliation, not person-vs-org:** Amy is fine comingling firms and freelancers, but worried about individual staff *at* an already-listed firm also surfacing as their own separate directory rows (e.g. a 40-person firm's whole staff each getting an individual listing alongside the firm itself). The rule: a person gets their own standalone directory/provider entry only if they have **no active staff affiliation with a listed org** (checkable via existing `OrgMembership`/`PersonOrganizationRelationship` records) — true independents show up as themselves; firm staff are represented only through the firm's listing, not individually.

**Resolved 2026-09-24 — the exclusion is scoped by category, not blanket per-person:** example given — someone on staff at a polling firm who also freelances in graphic design on the side can be listed as a graphic design freelancer, but not as a polling freelancer. So the rule isn't "affiliated staff never get an individual listing" — it's "an individual's listing is suppressed only for categories where it would duplicate their affiliated firm's own listing." Concretely: gate a person's listing for category X on whether any org they're actively staff-affiliated with is *also* listed for category X (compare against that org's categories/specialties/`ProviderService` offerings) — not on affiliation status alone. Someone can be firm staff in one category and an independent listing in a genuinely different one.

**Confirmed 2026-09-24 — people can be job seekers, firms structurally can't:** a freelancer/individual can simultaneously be `open_to_work: true` (already a `MemberProfile` field) and have an active `Gig`/`ProviderService` listing — no conflict in the data model. `Organization` has no equivalent field at all; a firm posts `Job` records but is never itself a job seeker. Nothing to fix here — already true in the schema — but the unified directory card design needs to respect it: an individual's card can carry an "open to work" signal, a firm's card structurally never should.

**Refined 2026-09-24 — "open to work" and "offering freelance services" are genuinely different signals, but resolved without new schema:** `open_to_work` is a self-reported current status ("actively looking right now"); a listing existing doesn't necessarily mean the same kind of active availability. **Decided: no new field.** Reuse the listing's own `status` (`Gig.status`: draft/published/paused/denied) as the freelance-availability signal — a `published` listing means available, `paused` means not, with zero new toggles for the user to maintain. Chosen explicitly for UX simplicity over a dedicated field, which would need its own staleness/reminder handling (same problem the existing marketplace-freshness reminder system solves for org listings).

## 17. LMDB (poteris.co.uk) reference site — confirms unified-list direction (2026-09-24)

Amy referenced https://lmdb.poteris.co.uk/directory/ as a liked (if much simpler) reference. Relevant validation for §15:
- **One list, no toggle**: freelancers, studios, agencies and collectives all sit in one directory; "Practice type" is a filter facet, not a separate view. Directly validates the tags-on-one-row direction over a granularity toggle.
- **Uniform card at the list level**: every entry gets the same lightweight card (name, type, location, specialism tags, photo/avatar) regardless of whether it's a person or an org; only the detail page reached by clicking differs in depth. Refines §15's storefront-card idea — possibly cleaner than a separate card design for individuals: same card everywhere, different profile depth behind the click.
- **"Political focus" facet (Political specialist / Political experience / General practice)**: **confirmed 2026-09-24 — GAIN already has this.** `Organization.provider_market_position` (enum: `politically_specialized`, `politically_experienced`, `general_market_supplier`) already models exactly this spectrum. Gap: **it is not currently exposed as a filter anywhere** — `DirectoryConsultants.jsx`'s filter sidebar has specialties, geography, ownership, constituencies, tactics, and org type, but not `provider_market_position`. Low-risk addition whenever this gets built — field already exists, just needs a filter UI wired to it.
- Not adopted: LMDB has no compare tool, RFP flow, or transactional layer — GAIN's build stays more complex by design (compare, RFPs, quote requests, marketplace checkout).

## 18. Open — not yet executed (updated)

- Everything in §14, plus:
- Unified directory list design (per §15) — tentative direction only, not built, not fully locked

- Merge ServicesHub/MarketplaceHome/MarketplaceCompare into one filtered list (per §5) — pending scoping
- Full page/entity inventory pass (Directory.jsx, DirectoryNonprofits/Campaigns/Consultants, OrgsHub, ConsultantDirectoryEmbed, DigitalMarketplace, SkillMarketplace) against this model — not yet audited
- URL/route renames (`/marketplace/*` paths) — TBD whether routes change or only display copy
- Whether `MarketplaceTag`, `MarketplaceCompare`, and other internal/code-level names get renamed too, or only user-facing copy (internal names are lower priority / higher risk to touch)
- `Gig.seller_gain_id` link field (per §7) — pending go-ahead
- Foundation / academic institution legal-status coverage: confirm whether these need distinct `legal_structure` values or are adequately covered by existing values (a foundation is typically a 501c3 subtype; `org_type` already has `academic_institute`) — not yet confirmed with Amy
- Domain + alias-based org dedup (per §8) — not scoped
- Review "org control" definition — **resolved**: respond/flag/dispute only, reviews stay visible (see §9). Ready to scope a response/flag UI on `Review`/`Testimonial` whenever prioritized.
- Real name of the training/LMS delivery partner — **resolved: Democracy University** (per §13)
- `provider_market_position` filter UI (per §17) — field already exists, not yet exposed as a filter anywhere
