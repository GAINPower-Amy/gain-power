# 🔒 Mandatory Pre-Publish Security Gate

Before publishing or deploying ANY new site, page, or feature, the builder MUST verify ALL of the following. If any check fails or cannot be verified, BLOCK the publish and report the failure — never publish insecure code.

## 1. Trust-boundary enforcement (backend functions / serverless handlers)
- No backend function reads attacker-controllable data directly from the request body and uses it in a privileged operation (sending email, writing records, calling external APIs) without re-reading the canonical record from the database by id.
- Email recipients, webhook targets, and integration payloads must come from validated stored records — never from caller-supplied input.
- Add an auth check where privileged actions are exposed; reject anonymous calls.

## 2. Injection / XSS sanitization
- No user-authored or external HTML is passed to `dangerouslySetInnerHTML`, `innerHTML`, markdown renderers, or email bodies without sanitization (DOMPurify or equivalent allowlist).
- No user input is interpolated into SQL, shell, URL schemes, or HTML without escaping/parameterization.
- Any field that can contain rich text (descriptions, bios, posts, comments) must be sanitized at render time on EVERY sink.

## 3. Row-level security (RLS) / authorization
- Every entity that stores user data has an RLS or authorization policy defined. No entity ships with open read or open write unless that is an explicit, documented product decision.
- Writes (create/update/delete) are scoped to the owner, org membership, or admin role — never world-writable.

## 4. Secrets management
- No API keys, tokens, or passwords are hardcoded in source. All secrets are registered via the platform secret store and referenced by env var name only.
- No `Deno.env.get()` / `process.env` reference to an unregistered secret.

## 5. Dependency & input validation
- All external input is length-limited and type-validated before storage or processing.
- Rate limiting and honeypot/bot checks exist on public form submission endpoints.

## 6. Verification before publish
- Run the app's security scan / vulnerability scanner and confirm zero high or critical findings unresolved.
- Where automated verification is available, exercise each changed flow end-to-end and assert the security control holds (e.g., a malicious payload in a rich-text field does NOT render as executable HTML).

## Output format
Produce a per-check PASS / FAIL / NOT-AUTO-VERIFIED summary before declaring the site ready to publish. If you cannot run a check, say so explicitly — do not silently assume it passed.