# Directory vs. Marketplace — Naming & IA Model

**Status:** Decision confirmed with Amy 2026-09-23 (voice memo + follow-up chat). This is the canonical model for how "directory" and "marketplace" concepts are named and organized across GAIN Power. Read this before touching any page copy, nav labels, or new schema related to providers, orgs, or listings.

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

## 5. Open — not yet executed

- Actual page copy/nav renames (ServicesHub → Democracy Directory, MarketplaceHome → Democracy Directory home, etc.) — pending Amy's go-ahead to execute
- Full page/entity inventory pass (Directory.jsx, DirectoryNonprofits/Campaigns/Consultants, OrgsHub, ConsultantDirectoryEmbed, DigitalMarketplace, SkillMarketplace) against this model — not yet audited
- URL/route renames (`/marketplace/*` paths) — TBD whether routes change or only display copy
- Whether `MarketplaceTag`, `MarketplaceCompare`, and other internal/code-level names get renamed too, or only user-facing copy (internal names are lower priority / higher risk to touch)
