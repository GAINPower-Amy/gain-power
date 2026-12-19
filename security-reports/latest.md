# GAIN Security Sentinel

Generated: 2026-12-19T05:29:53.682Z

Mode: changed

Scanned files: 1

- CRITICAL: 0
- HIGH: 11
- MEDIUM: 0
- LOW: 0

- **HIGH** `src/pages/JobDetail.jsx:85` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/JobDetail.jsx:142` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/JobDetail.jsx:151` `DELETE_REVIEW` — Delete operation: verify authorization and canonical-record deletion policy.
- **HIGH** `src/pages/JobDetail.jsx:154` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `src/pages/JobDetail.jsx:154` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/JobDetail.jsx:209` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `src/pages/JobDetail.jsx:214` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/JobDetail.jsx:377` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `src/pages/JobDetail.jsx:382` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/JobDetail.jsx:444` `DANGEROUS_HTML` — Potential XSS surface. Confirm sanitization and trusted source.
- **HIGH** `src/pages/JobDetail.jsx:451` `DANGEROUS_HTML` — Potential XSS surface. Confirm sanitization and trusted source.
