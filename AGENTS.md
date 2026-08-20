# GAINPower.app Agent Instructions

Before making any meaningful code, schema, permission, identity, organization, public-endpoint, payment, webhook, or integration change in this repository:

1. Read `SECURITY_PROTOCOL.md`.
2. Inspect the existing implementation before editing.
3. Preserve the GAIN security invariants in `SECURITY_PROTOCOL.md`.
4. After the change, run `npm run verify`.
5. For broad or sensitive changes, run `npm run verify:full`.
6. Do not call work complete with unresolved CRITICAL Security Sentinel findings. Review HIGH findings before checkpointing.
7. In the completion report, state what security checks ran and what risks remain.

Security is part of the definition of done for every feature.
