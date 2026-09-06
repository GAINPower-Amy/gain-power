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