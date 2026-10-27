# Direct CRM migration — stage 1

Approved scope: GAINiverse master, Democracy University, and GAIN Power. Airtable is not an intermediary for the three CRM writer functions.

## Implemented
- Source-bound HMAC authentication and a versioned allowlisted observation contract.
- CRMDirectControl, CRMSourceLink, CRMDirectReceipt in the master; admin/owner-only access.
- Reuse of Individual, Organization, ContactEmail and Engagement. No existing canonical IDs, authentication, email preferences or financial records are replaced.
- Durable CRMDirectOutbox in each source app with admin-only access; retry up to five pending items every 15 minutes, at most ten attempts per item. Blocked items and uncertain matches require administrator inspection.
- Eight DU relationship workflows and two GAIN Power profile/organization workflows retain their create/update triggers and are enabled.
- Master App Sync includes delivery receipts and administrator linking of reviewed existing records. Frontend changes remain in the editor; no full-site publish was performed.

## Integrity and recovery
The master serializes new direct observations using a conditional single-row update. It never automatically expires the mutex. An interrupted write-ahead receipt/link stays held for inspection rather than replaying a potentially completed create. Inspect any processing receipt and function logs before manually clearing a stale control lock; do not clear an active lock. Existing-identity/email candidates are reviewed, not automatically merged. Source changes are retained as observations rather than overwriting canonical profile corrections. Email changes require review. Removed/archived source records are excluded.

## Validation
- 13 receiver regressions and 12 mapping/outbox regressions passed locally with synthetic data.
- Signed live receiver pilot applied; identical retry returned the same receipt and canonical record.
- Unsigned receiver request: 403. Conflicting replay: 409. Forged source app: rejected.
- Anonymous review endpoint: 403. Anonymous receipt listing returned an empty list.
- DU pilot workflow completed and its queued delivery recovered.
- GAIN Power pilot completed both member and organization steps; both outboxes delivered. A concurrent request returned receiver_busy and subsequently delivered on retry.
- Both scheduled retry workflow definitions completed manual runs.
- Ten source workflow descriptions were updated without changing trigger definitions.

## Whole-app checks and limitations
Hub build and changed-page lint pass. Existing whole-app lint/typecheck errors remain outside this patch.
DU verify passes: CRITICAL 0; one HIGH in existing ProsView featured updates was reviewed against admin-only featured/status field RLS.
GAIN Power build passes, but verify:full is NOT clean. Sentinel flags one existing gainPartnerProfile caller gain_id lookup. That endpoint verifies a partner secret and projects approved visible profiles, but the scanner finding remains; it was not suppressed or hidden. Separate platform checks identify five existing Auth0-only migration failures in Login/Register paths; 34 of 36 existing security regressions pass. These authentication paths were not changed because this approved scope preserves authentication. The full application release gate remains blocked. Do not describe this migration as full application security clearance.

## Rollback
Disable the eight DU/two GAIN Power CRM workflows and both Direct CRM Retry Queue workflows before restoring code, to avoid unintentionally reactivating old Airtable writers. The pre-stage checkpoints are 6ae008fe853a6df71b37f5c1 (master), 6ae00900af9f9124ad5c097a (DU), and 6ae009040383750bf6f6dfc6 (GAIN Power). Code checkpoints do not restore/delete contact data. Keep receipts, crosswalks and source queues for reconciliation. No Airtable history was deleted or backfilled.

The other five satellite sites, historical backfill, Substack/LinkedIn imports and network-wide preference enforcement remain outside this first-stage cutover.
