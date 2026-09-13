# GAIN Security Sentinel

Generated: 2026-09-13T07:44:12.436Z

Mode: changed

Scanned files: 1

- CRITICAL: 0
- HIGH: 8
- MEDIUM: 0
- LOW: 0

- **HIGH** `base44/functions/submitRecommendation/entry.ts:26` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/submitRecommendation/entry.ts:31` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/submitRecommendation/entry.ts:32` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/submitRecommendation/entry.ts:45` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/submitRecommendation/entry.ts:45` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `base44/functions/submitRecommendation/entry.ts:70` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/submitRecommendation/entry.ts:70` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `base44/functions/submitRecommendation/entry.ts:74` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
