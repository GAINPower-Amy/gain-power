# GAIN Security Sentinel

Mode: changed

Scanned files: 1

- CRITICAL: 0
- HIGH: 2
- MEDIUM: 2
- LOW: 0

- **HIGH** `base44/functions/sendInstantJobAlerts/entry.ts:71` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit auth/trust verification, canonical reload, authorization, and allowlisted writes.
- **HIGH** `base44/functions/sendInstantJobAlerts/entry.ts:107` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit auth/trust verification, canonical reload, authorization, and allowlisted writes.
- **MEDIUM** `base44/functions/sendInstantJobAlerts/entry.ts:33` `SECRET_REVIEW` — Secret access present. Confirm secret is never returned/logged/exposed to client.
- **MEDIUM** `base44/functions/sendInstantJobAlerts/entry.ts:59` `SECRET_REVIEW` — Secret access present. Confirm secret is never returned/logged/exposed to client.
