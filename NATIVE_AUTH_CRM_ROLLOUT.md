# Authentication and CRM rollout — October 27, 2026

Amy approved Base44-native authentication in place of GAIN ID/Auth0 login. Native email/password, OTP verification, password recovery and Base44 Google login remain the credential paths. Auth0 buttons were removed. Existing internal gain_id identifiers, identity reconciliation, approval workflows, entity RLS and organization-claim permissions remain in place.

Code changes: Login/Register and safe return destinations; native-auth policy/tests; explicit authenticated CRM registration write projection; bounded ATS directory lookup with duplicate/visibility and blocked-viewer handling; duplicate import cleanup in OrgProfile. Resume implementations retained their uploader ledger; outdated tests now assert the ledger gate before signing and include foreign-file cases.

No provider credentials or authentication-console settings were changed. Amy is handling the Base44 SSO toggle. Removing the user-facing Auth0 option does not delete Auth0 accounts or Base44 user records.

Trust boundaries: native credential issuance stays with Base44; registration writes stay authenticated and own-user-only; ATS remains behind the existing partner secret and enabled-app gate. A caller's directory selector cannot grant profile access or write identity. Missing viewer organization now suppresses a profile with organization blocks. No automatic identity merging was added.

Review: Authenticated service-role use, database writes and existing email-based identity migration still produce generic Security Sentinel HIGH review triggers. They are not newly waived security controls. Manual cross-user and signed-in new-member testing remain outstanding; automated passes do not establish overall broader-launch readiness. See PRODUCTION_READINESS.md and the existing RLS guide.

Validation: native-auth negative fixtures and 17 redirect cases; private file-owner fixtures; ATS selector/duplicate/visibility/blocked-viewer fixtures; standard verification; full security scans; 36 shared security regressions; release gate. Final outcome is recorded in the completion report and saved checkpoint.

Rollback: previous checkpoint e567728dd25b44abc4be2e3d28e75afcd28b9ef5; restore only after reviewing any later unrelated changes. Do not restore an Auth0-only policy without an explicit architecture decision.
