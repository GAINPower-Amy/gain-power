# src/MARKETPLACE_VENDOR_EXPERIENCE_SPEC.md — Vendor Marketplace Experience Spec

**Status:** Interpreted from Amy's 2026-09-22 voice memo (Otter.ai transcript). One confirmed bug fixed and two schemas extended (additive, see §4) as part of this pass. Remaining items are open for Amy's review — see §5.

**Source framing (from the memo, corrected 2026-09-22):** "One part Capterra, one part The Knot's marketplace" (theknot.com/marketplace — mistranscribed as "a knot" by Otter; Thumbtack and TaskRabbit also named as acceptable reference points). Capterra = structured, comparable directory of vendors by category. The Knot = category browse → short-list favorites → photo-heavy vendor storefronts → "reach out and ask about availability, pricing, and experience," with reviews front and center. Thumbtack/TaskRabbit lean more toward a structured post-a-job/get-quotes flow. Net effect on scope: the photo/video portfolio work below matters even more than first written (it's the centerpiece of a Knot-style vendor page, not a nice-to-have), and "request pricing" is the primary contact CTA to design around rather than one of several equally-weighted request types. Reviews are already well covered (`Review`, `Testimonial`, `Recommendation`, `SkillEndorsement`) and don't need new schema work. Amy also flagged: earned-media links (news clips, podcast appearances), and a broken side-by-side comparison.

---

## 1. What's already built toward this vision

- **Structured comparison ("Capterra" half):** `ServicesHub.jsx` lets a member build a shortlist (up to 4) of providers or products and compare them side by side via `MarketplaceCompare.jsx`. The comparison is context-aware — it infers a shared service/category and pulls in category-specific criteria (`marketplaceDecisionFramework`), tags, and trust signals rather than a generic table.
- **Standardized RFP ("Thumbtack" half, project-based):** `StandardSolicitation` is exactly the "standard RFP" Amy asked for — a reusable template (scope prompts, common questions, rubric criteria) that a solicitation can adopt so proposals come back comparable. `RFP` → `RFPResponse` (broadcast/public) and `RFPRequest` → `RFPResponse` (direct-to-shortlist) cover both a posted RFP and a "send this brief to the vendors I've shortlisted" flow. This is live in `RFPPortal.jsx` / `RFPCreate.jsx` / `RFPDetail.jsx`.
- **Direct contact/quote ask (lightweight, per-listing):** `ProviderService` has `request_quote_enabled`, `contact_enabled`, and `buy_now_enabled` flags, backed by `ServiceInquiry` as the actual message record.
- **Procurement workflow:** `ProcurementProject` / `ProcurementVendor` let an org track vendors through a pipeline (shortlisted → RFP sent → interviewing → selected), separate from the public RFP tools — this is what `ProcurementProjectDetail.jsx` renders.

## 2. Bug found and fixed: broken "Compare Side-by-Side"

**Root cause:** `ProcurementProjectDetail.jsx`'s "Compare Side-by-Side" button navigated to `createPageUrl("ConsultantCompare")` — a page that does not exist anywhere in the app (no `ConsultantCompare.jsx` file, no route). Clicking it produced a blank/404 destination, which matches "I can click compare, but I don't see them actually looking at them side by side."

**Fix applied:** the button now navigates to `MarketplaceCompare` (mode `organization`) with the same vendor IDs — the same comparison engine `ServicesHub` already uses, so procurement-project vendors get the full context-aware comparison table instead of nothing.

**Side note for later cleanup (not fixed, flagging only):** `src/pages/OrgCompare.jsx` also exists (advocacy-org-oriented comparison fields) but is not linked from anywhere in the app — an orphaned page. Worth a decision at some point: retire it, or repurpose it for the advocacy/electioneering directory's own comparison needs (distinct taxonomy from vendors, per `ORG_DIRECTORY_TAXONOMY_SPEC.md`).

## 3. Gaps identified against the Capterra/Thumbtack vision

### 3.1 Structured request types (Thumbtack-style)
`ServiceInquiry` was a single generic contact form — no way to distinguish "I want a quote," "I want your pricing," and "I want to check your references" at the data level, even though `ProviderService` already exposes a `request_quote_enabled` flag on the UI side. Reference-checking in particular is a distinct workflow from a quote ask (it points at people, not price) and is closer in spirit to the `RecommendationVerification` pattern already built for endorsements.

### 3.2 Photo and video portfolio
`Organization` had one video field (`culture_video_url`, a single "meet the team" video) and no photo gallery. `CaseStudy` supports `media_files` but is framed as case studies (challenge/solution/result), not a general portfolio browse. Amy wants providers to show off actual work samples — photos and video — independent of a written case study.

### 3.3 Earned media (news clips, podcast appearances)
No field anywhere in the schema captured "we were covered by X" or "our founder was on this podcast." Social links (`social_bluesky`, `social_twitter`, etc.) don't cover this — it's third-party recognition, not the org's own channel.

## 4. Schema changes applied (2026-09-22, additive only, no data touched)

**Organization:**
- `portfolio_photos` (array of `{url, caption}`) — self-reported work-sample/photo gallery
- `portfolio_videos` (array of `{url, caption}`) — self-reported video gallery, distinct from the existing single `culture_video_url`
- `press_mentions` (array of `{title, url, outlet_name, mention_type: news|podcast|video|other, published_date}`) — self-reported earned media

**ServiceInquiry:**
- `inquiry_type` (enum `quote_request | pricing_request | reference_check | general`, default `general`) — lets a request from a provider's page be labeled at creation time instead of guessed from free text

**ANTI-HALLUCINATION:** all new fields are self-reported only, per the standing rule — nothing here is auto-populated or inferred. `press_mentions` and portfolio fields carry no verification status; they read the same way `about` or `website` do today (org-supplied, unverified).

Both changes are purely additive — verified against the pre-change schema before applying, existing fields, `required`, and RLS blocks are untouched.

## 5. Open for Amy's review (not yet built)

- [ ] **UI for the new fields** — visual editor work to add portfolio photo/video upload and a press-mentions repeater to `OrgEdit.jsx` / `OrgPremiumEdit.jsx`, and to render them on `OrgProfile.jsx`. Schema is ready; no form exists yet.
- [ ] **`ServiceInquiry` UI** — provider-facing inbox (`VendorDashboard.jsx`?) and the inquiry form itself need to set/display `inquiry_type`. Right now the field exists but nothing writes or reads it.
- [ ] **Reference-check flow** — decide whether `reference_check` on `ServiceInquiry` is enough, or whether it should route into something closer to `RecommendationVerification` (i.e., actually contacting a named reference, not just messaging the vendor and hoping they forward references). Amy's memo implies the requester wants to *reach* references, which is a bigger workflow than a labeled message.
- [ ] **OrgCompare.jsx** — retire or repurpose (see §2 side note).
- [ ] **Where portfolio/press content is weighted in comparison** — should `MarketplaceCompare.jsx` surface "has portfolio" / "recent press" as a comparison row? Not required to ship the fields, but worth deciding since the memo ties portfolio richness directly to the comparison experience.

## 6. Anti-hallucination note

All of the above is a literal interpretation of the voice memo plus what already exists in the codebase — nothing here is invented feature scope beyond what Amy described or what's needed to wire it up. Open items in §5 are flagged as open, not silently assumed.
