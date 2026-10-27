# GAIN Power Security Protocol

This file is a standing development rule for GAINPower.app. Security is part of every feature and every refactor; it is not a separate cleanup phase.

## Non-negotiable invariants

1. **Base44 native authentication is the approved sign-in path (Amy approved October 27, 2026).** Native email/password, email verification through OTP, native password recovery, and Base44 Google sign-in are permitted. Auth0/GAIN ID SSO is removed from the user-facing login flow for now. Preserve permanent internal `gain_id` values and server-side identity links; these are CRM identifiers, not a requirement to use Auth0. Verification, pending approval, protected roles and organization-claim authorization remain required. Use dedicated Base44 test identities for adversarial role testing.
2. **Person = `gain_id`. Email is not identity.** Email is a credential/contact/verification method only.
3. **GAIN stewards the canonical Organization record.** Claiming grants management rights; it does not transfer ownership of the canonical record.
4. **Staff relationship != organization management permission.** Employment/founder/consultant relationships and admin/editor permissions are separate.
5. **Archived/removed records stay unavailable until explicit admin restoration.** They must not become public, claimable, importable, enriched, recommended, or silently recreated.
6. **The browser is untrusted.** Frontend hiding, disabled buttons, route guards, and client-side validation are UX, not authorization.
7. **RLS and backend authorization are both required for sensitive workflows.** Neither replaces the other.
8. **Service role never means trusted input.** Service-role functions must authenticate/verify the caller or trusted external event, reload canonical records, verify authorization, and allowlist writable fields.
9. **Public data is allowlisted.** Do not expose a raw entity simply because most fields appear harmless.
10. **Fail closed.** Missing identity, ambiguous permission, unknown organization state, stale ownership, invalid payment state, or incomplete verification must block privileged action.

## Mandatory workflow for every meaningful change

### Before editing

- Read the existing files and identify the trust boundary touched by the change.
- Identify the canonical entities/functions involved.
- Ask which actor types can reach the workflow: anonymous visitor, authenticated person, organization manager, admin, webhook/automation, or service role.
- Identify adjacent paths that could achieve the same result.

### While editing

- Do not introduce direct browser writes to sensitive entities unless explicitly reviewed.
- Never trust caller-supplied `gain_id`, ownership, organization role, publication/moderation status, price, payment state, verification state, or admin state.
- Prefer backend functions for privileged writes.
- In service-role functions, construct safe write objects from an allowlist; do not spread caller-controlled request objects into writes.
- Reload canonical records server-side before checking permissions/state.
- Preserve archived/removed-record protections.
- Keep organization directory records separate from Marketplace service/product listings.
- Treat user-generated HTML/Markdown, redirects, uploads, URLs, iframes, and external links as hostile input.

### After editing

Run:

```bash
npm run verify
```

This performs a build, the changed-files Security Sentinel scan, and the shared platform security regression scan (approved native authentication paths, protected roles/claims, secrets, sensitive payment fields, RLS, and admin/export surfaces).

For a release, broad permission change, new entity, new service-role function, payment change, public endpoint, webhook, organization-management change, or identity change, also run:

```bash
npm run verify:full
```

Do not checkpoint or call the work complete with unresolved CRITICAL findings. HIGH findings require review and either remediation or a documented intentional exception.

## Security review checklist

For every new or modified entity:

- Who may create it?
- Who may read it?
- Who may update it?
- Who may delete it?
- Which fields need stricter field-level RLS?
- Can a public or organization-scoped reader see admin notes, emails, phones, billing, CRM, Stripe IDs, tokens, moderation data, claims, or internal metadata?

For every new or modified backend function:

- Is authentication required? If not, what cryptographically/trustfully verifies the external caller?
- Is the permanent GAIN identity resolved server-side?
- Is organization access verified server-side using canonical membership/access data?
- Are organization and other canonical records reloaded server-side?
- Are caller-controlled fields allowlisted?
- Can the request spoof `gain_id`, `org_id`, email, role, status, price, publication, verification, or ownership?
- Are archived/removed records rejected?
- Are duplicate/replayed requests safe?
- Are inputs bounded/validated?
- Are errors safe to expose?

For every public/anonymous function:

- Is rate limiting needed?
- Is idempotency needed?
- Are origin/redirect rules constrained?
- Are spam/honeypot/moderation controls needed?
- Can the endpoint be used to send email, trigger automations, enumerate data, or create expensive work?

For every payment/webhook flow:

- Server determines amount/product/beneficiary.
- Webhook signature is verified.
- Fulfillment is idempotent.
- Refunds append/reconcile financial history.
- External processor identifiers remain private unless deliberately needed.

## Security regression rule

Whenever a change adds or modifies an entity, backend function, role, relationship, public endpoint, upload, payment operation, organization-management capability, identity capability, or external integration, scan for **alternate paths that bypass protections implemented elsewhere**.

The key question is not only "is this new code safe?" but also:

> **What other route could a malicious or confused user use to produce the same protected result?**

## Required completion report

Every meaningful development pass should report:

- What changed.
- What trust boundaries changed.
- Which security checks ran.
- What vulnerabilities were found/fixed.
- What security risks remain.

A passing build does not mean the feature is secure.