# GAIN Security Sentinel

Generated: 2026-12-31T06:29:52.971Z

Mode: changed

Scanned files: 5

- CRITICAL: 0
- HIGH: 11
- MEDIUM: 1
- LOW: 0

- **HIGH** `src/Layout.jsx:181` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/OrgProfile.jsx:263` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/OrgProfile.jsx:313` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/OrgProfile.jsx:338` `DELETE_REVIEW` — Delete operation: verify authorization and canonical-record deletion policy.
- **HIGH** `src/pages/OrgProfile.jsx:341` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `src/pages/OrgProfile.jsx:341` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/OrgProfile.jsx:344` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/OrgProfile.jsx:351` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `src/pages/OrgProfile.jsx:352` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/OrgProfile.jsx:363` `UPDATE_REVIEW` — Update operation: verify ownership/org authorization and protected fields.
- **HIGH** `src/pages/OrgProfile.jsx:366` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **MEDIUM** `src/Layout.jsx:120` `REDIRECT_REVIEW` — Redirect assignment. Confirm destination cannot be attacker-controlled.
