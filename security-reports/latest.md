# GAIN Security Sentinel

Generated: 2026-10-27T20:42:33.341Z

Mode: changed

Scanned files: 2

- CRITICAL: 0
- HIGH: 10
- MEDIUM: 0
- LOW: 0

- **HIGH** `src/pages/OrgProfile.jsx:246` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/OrgProfile.jsx:296` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/OrgProfile.jsx:321` `DELETE_REVIEW` — Delete operation: verify authorization and canonical-record deletion policy.
- **HIGH** `src/pages/OrgProfile.jsx:324` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `src/pages/OrgProfile.jsx:324` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/OrgProfile.jsx:327` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/OrgProfile.jsx:334` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `src/pages/OrgProfile.jsx:335` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/OrgProfile.jsx:346` `UPDATE_REVIEW` — Update operation: verify ownership/org authorization and protected fields.
- **HIGH** `src/pages/OrgProfile.jsx:349` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
