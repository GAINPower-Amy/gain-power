# GAIN Security Sentinel

Generated: 2026-12-28T17:32:31.933Z

Mode: changed

Scanned files: 6

- CRITICAL: 0
- HIGH: 10
- MEDIUM: 0
- LOW: 0

- **HIGH** `src/pages/AdminModeration.jsx:63` `UPDATE_REVIEW` — Update operation: verify ownership/org authorization and protected fields.
- **HIGH** `src/pages/AdminModeration.jsx:72` `UPDATE_REVIEW` — Update operation: verify ownership/org authorization and protected fields.
- **HIGH** `src/pages/AdminModeration.jsx:78` `DELETE_REVIEW` — Delete operation: verify authorization and canonical-record deletion policy.
- **HIGH** `src/pages/AdminModeration.jsx:83` `UPDATE_REVIEW` — Update operation: verify ownership/org authorization and protected fields.
- **HIGH** `src/pages/RFPDetail.jsx:94` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/RFPDetail.jsx:113` `UPDATE_REVIEW` — Update operation: verify ownership/org authorization and protected fields.
- **HIGH** `src/pages/RFPDetail.jsx:114` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `src/pages/RFPDetail.jsx:115` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/RFPDetail.jsx:164` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `src/pages/RFPDetail.jsx:170` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
