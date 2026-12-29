# GAIN Security Sentinel

Generated: 2026-12-29T04:15:18.549Z

Mode: changed

Scanned files: 4

- CRITICAL: 0
- HIGH: 2
- MEDIUM: 1
- LOW: 0

- **HIGH** `src/Layout.jsx:178` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/OrgEdit.jsx:266` `UPDATE_REVIEW` — Update operation: verify ownership/org authorization and protected fields.
- **MEDIUM** `src/Layout.jsx:117` `REDIRECT_REVIEW` — Redirect assignment. Confirm destination cannot be attacker-controlled.
