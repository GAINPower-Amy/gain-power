# GAINPower.app Agent Instructions

Before making any meaningful code, schema, permission, identity, organization, public-endpoint, payment, webhook, or integration change in this repository:

1. Read `SECURITY_PROTOCOL.md`.
2. Inspect the existing implementation before editing.
3. Preserve the GAIN security invariants in `SECURITY_PROTOCOL.md`.
4. After the change, run `npm run verify`.
5. For broad or sensitive changes, run `npm run verify:full`.
6. Do not call work complete with unresolved CRITICAL Security Sentinel findings. Review HIGH findings before checkpointing.
7. In the completion report, state what security checks ran and what risks remain.

Security is part of the definition of done for every feature.


## Imagery Policy: No AI-Generated Images

**This is a hard, site-wide rule.** No AI-generated images may appear anywhere on GAINPower.app — not on pages, components, entity records, share cards, banners, emails, or placeholders.

Scope:
- Do **not** call the `GenerateImage` / `GenerateVideo` Core integrations, any text-to-image or image-to-image AI model, or any "generate image from prompt" capability to produce an asset for the site. Treat those integrations as removed from the toolkit for visual asset creation.
- All images must come from one of these sources only: real stock photography (e.g. Unsplash), a user-uploaded file, an organization-provided logo/photo/video, or an original asset built in-app (SVG, CSS, icons).
- Member and org avatars come from member/org records. Default/empty-state placeholders must be a plain silhouette, initials block, or neutral icon — never an AI-generated face or scene.
- Note: the `generateImage` functions in `ContentSocialShare.jsx`, `NominationSocialShare.jsx`, and `WinnerSocialShare.jsx` use **html2canvas** to snapshot a DOM card into a PNG. That is a UI capture tool, not AI generation, and is allowed.
- If a request asks to "generate an image" or add imagery, default to sourcing a real stock photo or an upload — do not reach for the AI image generator.

## Production-Readiness Control

Before changing any P0/P1 surface, read `PRODUCTION_READINESS.md` in addition to `SECURITY_PROTOCOL.md`.

Treat these systems as launch-critical:
- Authentication / GAIN ID
- People profiles and private profile fields
- Jobs / job publishing / applications
- Organization records / claims / memberships
- Marketplace listings / recommendations
- Admin moderation and privileged actions

Do not introduce a new entity, route, role, workflow, or parallel taxonomy when an existing one can be reused safely.

For medium or large changes, first identify:
1. files/entities/functions affected,
2. permissions touched,
3. dependent core workflows,
4. rollback point,
5. regression tests required.

If a requested change conflicts with an open P0/P1 item in `PRODUCTION_READINESS.md`, preserve security and data integrity over feature speed.


## Mandatory Security Guardrails (non-negotiable)

These two rules exist to prevent the two classes of critical findings that have
repeatedly surfaced in the security scan: open permissions (RLS gaps) and
exposed/unregistered secrets. They apply on EVERY change, not as a cleanup pass.

### Rule 1 — No new entity ships without an `rls` block

When creating or editing any entity in `base44/entities/*.jsonc`, the `rls` key
MUST be defined in the SAME edit that creates or modifies the schema. Never
leave an entity at the platform default (all authenticated users read/create/
update/delete everything).

- Default any person-scoped record to owner-scoped access:
  `read`/`update` = `{ "$or": [{ "created_by_id": "{{user.id}}" }, { "data.user_email": "{{user.email}}" }, { "user_condition": { "role": "admin" } }] }`.
- Publish public records (jobs, posts, events, orgs) with a `read` rule that
  exposes only `status: "published"` (or `listing_status: "public"`), plus owner
  + admin access to their own drafts.
- Restrict `create`/`update`/`delete` to the owner, org admins via
  `OrgMembership` query, or platform admins — never open to all authenticated users.
- Before declaring an entity change done, answer: who reads it, who writes it,
  who deletes it? If the answer is "everyone," that is the defect to fix.

### Rule 2 — No `Deno.env.get()` reference before the secret is registered

- Every environment variable referenced in a backend function MUST be registered
  first via `set_secrets` (or already present in the app's registered secrets).
- NEVER hardcode a third-party API key in source (e.g. `const API_KEY = "sk_..."`).
- The only exception is platform-injected runtime variables that are not real
  secrets (`SYSTEM_FUNCTION_KEY`, `BASE44_APP_URL`); these are safe to read but
  will appear as scanner false positives — do not "fix" them by removing the read.
- Before declaring a backend-function change done, confirm every env var it reads
  is in the registered secrets list.