# GAIN Security Sentinel

Generated: 2026-09-20T15:41:46.469Z

Mode: changed

Scanned files: 1

- CRITICAL: 0
- HIGH: 4
- MEDIUM: 1
- LOW: 0

- **HIGH** `base44/functions/syncCareerCenterJobs/entry.ts:44` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/syncCareerCenterJobs/entry.ts:102` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/syncCareerCenterJobs/entry.ts:110` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/syncCareerCenterJobs/entry.ts:110` `UPDATE_REVIEW` — Update operation: verify ownership/org authorization and protected fields.
- **MEDIUM** `base44/functions/syncCareerCenterJobs/entry.ts:21` `SECRET_REVIEW` — Secret access present. Confirm secret is never returned or logged.
