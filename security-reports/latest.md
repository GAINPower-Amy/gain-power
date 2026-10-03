# GAIN Security Sentinel

Generated: 2026-10-03T11:35:13.272Z

Mode: changed

Scanned files: 19

- CRITICAL: 0
- HIGH: 27
- MEDIUM: 1
- LOW: 0

- **HIGH** `base44/functions/createManagedOrganization/entry.ts:11` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/createManagedOrganization/entry.ts:12` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/createManagedOrganization/entry.ts:18` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/createManagedOrganization/entry.ts:48` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/createManagedOrganization/entry.ts:68` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/createManagedOrganization/entry.ts:68` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `base44/functions/createManagedOrganization/entry.ts:69` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/createManagedOrganization/entry.ts:69` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `base44/functions/createManagedOrganization/entry.ts:73` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `base44/functions/getPublicContent/entry.ts:1` `SERVICE_ROLE_NO_TRUST_GATE` — Service-role function has no obvious authenticated-user, signed-caller, or public-abuse trust gate.
- **HIGH** `base44/functions/getPublicContent/entry.ts:88` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `src/components/shared/OrgCard.jsx:64` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/components/shared/OrgCard.jsx:72` `UPDATE_REVIEW` — Update operation: verify ownership/org authorization and protected fields.
- **HIGH** `src/components/shared/OrgCard.jsx:82` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `src/components/shared/OrgCard.jsx:83` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/Layout.jsx:133` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/OrgEdit.jsx:195` `UPDATE_REVIEW` — Update operation: verify ownership/org authorization and protected fields.
- **HIGH** `src/pages/OrgProfile.jsx:247` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/OrgProfile.jsx:297` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/OrgProfile.jsx:322` `DELETE_REVIEW` — Delete operation: verify authorization and canonical-record deletion policy.
- **HIGH** `src/pages/OrgProfile.jsx:325` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `src/pages/OrgProfile.jsx:325` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/OrgProfile.jsx:328` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/OrgProfile.jsx:335` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `src/pages/OrgProfile.jsx:336` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **HIGH** `src/pages/OrgProfile.jsx:347` `UPDATE_REVIEW` — Update operation: verify ownership/org authorization and protected fields.
- **HIGH** `src/pages/OrgProfile.jsx:350` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **MEDIUM** `src/Layout.jsx:106` `REDIRECT_REVIEW` — Redirect assignment. Confirm destination cannot be attacker-controlled.
