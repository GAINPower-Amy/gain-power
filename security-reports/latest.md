# GAIN Security Sentinel

Generated: 2026-12-29T12:36:57.375Z

Mode: changed

Scanned files: 5

- CRITICAL: 0
- HIGH: 2
- MEDIUM: 0
- LOW: 0

- **HIGH** `src/components/admin/feedback/NewBugForm.jsx:27` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `src/components/admin/feedback/NewBugForm.jsx:34` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
