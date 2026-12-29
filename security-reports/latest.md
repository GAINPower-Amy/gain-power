# GAIN Security Sentinel

Generated: 2026-12-29T04:28:55.811Z

Mode: changed

Scanned files: 11

- CRITICAL: 0
- HIGH: 6
- MEDIUM: 1
- LOW: 0

- **HIGH** `base44/functions/postToSlack/entry.ts:14` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/postToSlack/entry.ts:16` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/postToSlack/entry.ts:70` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `src/components/admin/signups/useSignupRoster.js:60` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/Layout.jsx:180` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/AdminFeedback.jsx:66` `UPDATE_REVIEW` — Update operation: verify ownership/org authorization and protected fields.
- **MEDIUM** `src/Layout.jsx:119` `REDIRECT_REVIEW` — Redirect assignment. Confirm destination cannot be attacker-controlled.
