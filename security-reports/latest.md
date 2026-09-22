# GAIN Security Sentinel

Generated: 2026-09-22T21:40:59.182Z

Mode: changed

Scanned files: 1

- CRITICAL: 0
- HIGH: 2
- MEDIUM: 0
- LOW: 0

- **HIGH** `base44/functions/getPublicContent/entry.ts:1` `SERVICE_ROLE_NO_TRUST_GATE` — Service-role function has no obvious authenticated-user, signed-caller, or public-abuse trust gate.
- **HIGH** `base44/functions/getPublicContent/entry.ts:86` `SERVICE_ROLE_REVIEW` — Service-role usage requires explicit trust/auth verification, canonical reload, authorization, and allowlisted writes.
