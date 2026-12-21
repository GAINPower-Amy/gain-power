# GAIN Security Sentinel

Generated: 2026-12-21T03:27:51.936Z

Mode: changed

Scanned files: 1

- CRITICAL: 0
- HIGH: 10
- MEDIUM: 0
- LOW: 0

- **HIGH** `src/pages/OrgProfile.jsx:250` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/OrgProfile.jsx:300` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/OrgProfile.jsx:325` `DELETE_REVIEW` — Delete operation: verify authorization and canonical-record deletion policy.
- **HIGH** `src/pages/OrgProfile.jsx:328` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `src/pages/OrgProfile.jsx:328` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/OrgProfile.jsx:331` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/OrgProfile.jsx:338` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `src/pages/OrgProfile.jsx:339` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/OrgProfile.jsx:350` `UPDATE_REVIEW` — Update operation: verify ownership/org authorization and protected fields.
- **HIGH** `src/pages/OrgProfile.jsx:353` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
