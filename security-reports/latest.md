# GAIN Security Sentinel

Generated: 2026-12-31T03:36:22.606Z

Mode: changed

Scanned files: 5

- CRITICAL: 0
- HIGH: 6
- MEDIUM: 0
- LOW: 0

- **HIGH** `src/components/admin/tasks/SuggestionPanel.jsx:41` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `src/pages/AdminTasks.jsx:89` `UPDATE_REVIEW` — Update operation: verify ownership/org authorization and protected fields.
- **HIGH** `src/pages/AdminTasks.jsx:90` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `src/pages/AdminTasks.jsx:100` `CREATE_REVIEW` — Create operation: verify ownership, identity, org scope, status, and RLS.
- **HIGH** `src/pages/AdminTasks.jsx:106` `UPDATE_REVIEW` — Update operation: verify ownership/org authorization and protected fields.
- **HIGH** `src/pages/AdminTasks.jsx:113` `DELETE_REVIEW` — Delete operation: verify authorization and canonical-record deletion policy.
