# GAIN Security Sentinel

Generated: 2026-12-29T04:50:52.956Z

Mode: changed

Scanned files: 8

- CRITICAL: 0
- HIGH: 32
- MEDIUM: 0
- LOW: 0

- **HIGH** `base44/functions/processAccessApplication/entry.ts:19` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/processAccessApplication/entry.ts:27` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/processAccessApplication/entry.ts:48` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/processAccessApplication/entry.ts:48` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `base44/functions/processAccessApplication/entry.ts:63` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/processAccessApplication/entry.ts:63` `UPDATE_REVIEW` — Update operation: verify ownership/org authorization and protected fields.
- **HIGH** `base44/functions/processAccessApplication/entry.ts:66` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/processAccessApplication/entry.ts:66` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `base44/functions/processAccessApplication/entry.ts:78` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/processAccessApplication/entry.ts:78` `UPDATE_REVIEW` — Update operation: verify ownership/org authorization and protected fields.
- **HIGH** `base44/functions/processAccessApplication/entry.ts:83` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/processAccessApplication/entry.ts:85` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/processAccessApplication/entry.ts:85` `UPDATE_REVIEW` — Update operation: verify ownership/org authorization and protected fields.
- **HIGH** `base44/functions/processAccessApplication/entry.ts:90` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/processAccessApplication/entry.ts:93` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/processAccessApplication/entry.ts:97` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/processAccessApplication/entry.ts:97` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `base44/functions/processAccessApplication/entry.ts:108` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/processAccessApplication/entry.ts:108` `UPDATE_REVIEW` — Update operation: verify ownership/org authorization and protected fields.
- **HIGH** `base44/functions/processAccessApplication/entry.ts:116` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/processAccessApplication/entry.ts:116` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `base44/functions/processAccessApplication/entry.ts:128` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/processAccessApplication/entry.ts:128` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `base44/functions/processAccessApplication/entry.ts:138` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/processAccessApplication/entry.ts:138` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `src/pages/AdminMembers.jsx:46` `UPDATE_REVIEW` — Update operation: verify ownership/org authorization and protected fields.
- **HIGH** `src/pages/AdminMembers.jsx:63` `UPDATE_REVIEW` — Update operation: verify ownership/org authorization and protected fields.
- **HIGH** `src/pages/AdminMembers.jsx:81` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `src/pages/AdminMembers.jsx:89` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `src/pages/AdminMembers.jsx:110` `UPDATE_REVIEW` — Update operation: verify ownership/org authorization and protected fields.
- **HIGH** `src/pages/AdminOrgs.jsx:52` `UPDATE_REVIEW` — Update operation: verify ownership/org authorization and protected fields.
- **HIGH** `src/pages/AdminOrgs.jsx:61` `DELETE_REVIEW` — Delete operation: verify authorization and canonical-record deletion policy.
