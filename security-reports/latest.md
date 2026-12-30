# GAIN Security Sentinel

Generated: 2026-12-30T20:56:33.018Z

Mode: changed

Scanned files: 5

- CRITICAL: 0
- HIGH: 1
- MEDIUM: 2
- LOW: 0

- **HIGH** `src/components/membership/IndividualMembershipPanel.jsx:84` `EMAIL_IDENTITY_REVIEW` — Email is referenced. Confirm it is contact/credential evidence, not permanent identity or ownership.
- **MEDIUM** `src/components/membership/IndividualMembershipPanel.jsx:96` `REDIRECT_REVIEW` — Redirect assignment. Confirm destination cannot be attacker-controlled.
- **MEDIUM** `src/pages/Pricing.jsx:57` `REDIRECT_REVIEW` — Redirect assignment. Confirm destination cannot be attacker-controlled.
