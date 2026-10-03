# Five-sector organization taxonomy — 2026-10-03

This supersedes the two-directory grouping described in DIRECTORY_VS_MARKETPLACE_MODEL.md and the 17-type references in UNIFIED_TAXONOMY_CROSSWALK.md. Organization remains canonical; Marketplace ProviderService / TechnologyProduct records remain separate.

## Classification
- Sector (single): government, political, nonprofit, business, media.
- Organization Type (single): subtype within the selected sector. The registry and labels are src/lib/organizationTaxonomy.js; schema enums preserve every legacy type ID.
- Functions / Activities (multiple): existing program_tactic_focus. Expanded with grantmaking, philanthropy, education, journalism, publishing, public administration.
- Issue Focus: existing issue_focus. No political alignment inferred from sector.
- Legal Status: existing legal_structure, independent of sector. Added government_entity, llc, corporation, sole_proprietorship, unincorporated.
- Geography, constituencies, ownership, values, political alignment, and services retain their existing fields.

Labor, charitable philanthropy, nonprofit education/research, NGOs, faith groups, and grassroots groups are under Nonprofits. Public educational/research institutions can be Government; commercial institutions can be Business. Media is a discovery sector independent of tax/ownership status. Creative/media services agencies remain Business.

Political party/committee, candidate campaign, PAC, ballot measure, and electoral organizations belong to Political. Official government caucuses and official offices belong to Government; a campaign caucus is Political. Do not classify a campaign as government based on a mention of government or a link to a government website.

## UI
Directory Home and navigation offer all five sectors. Existing DirectoryNonprofits search/filter/card/compare code is reused through sector-specific wrappers. DirectoryConsultants keeps its existing marketplace redirect; ServicesHub remains the separate services marketplace. Organization editor and admin enrichment both require a sector and a compatible type. Type options narrow with sector; changing sector clears an incompatible type.

## Migration and review
617 unique Organization records inspected. 565 assigned explicit sectors using existing unambiguous type mappings and confirmed existing metadata:
- Government: 5
- Political: 142
- Nonprofit: 266
- Business: 151
- Media: 1

Five existing government records received government subtypes: Congressional Progressive Caucus; NYC Campaign Finance Board; Harris County Commissioner Rodney Ellis's office; Rep. LaMonica McIver's office; New York State Attorney General's office.
WETA's existing public broadcasting/journalism metadata maps to Media → Broadcasting / Public Media. Waverley Street Foundation's existing philanthropy/grantmaking metadata maps to Nonprofit → Foundation.

52 records have no explicit sector. Legacy academic/training records retain prior browsing placement until ownership is reviewed. Other/unknown records are not guessed from names. Existing campaign/official-office conflicts also enter review. AdminOrgs → Needs Classification lists these and links to OrgEdit.

No names, jobs, links, publication states, claims, memberships, or legal status were changed by data migration. Backup: scripts/migrations/five-sector-before.json. Code rollback checkpoint: Before five-sector directory taxonomy. Data rollback is separate from the code checkpoint: restore org_type from the backup and unset sector for records whose prior sector was null.

## Access and verification
The edited Organization schema contained legacy creator/contact-email edit permissions, contrary to SECURITY_PROTOCOL.md and PRODUCTION_READINESS.md. Updated read/update rules use the OrgMembership query pattern already used by other schemas, scoped to auth_user_ids and approved manager roles. Archived/removed records stay blocked for managers; GAIN admins retain override. Creation/deletion and protected field rules are unchanged. Platform tests no longer flag the two critical Organization authorization findings.

Public directory reads use getPublicContent's explicit Organization field allowlist. Bounded pagination (100 per request) filters lifecycle before pagination, prevents archived/removed entries and duplicates, and uses stable ID ordering. New public fields: sector and created_date. No private CRM, billing, or contact fields were added.

23 targeted taxonomy/directory checks pass, including cross-sector routing, missing classification, pagination, private-field stripping, malicious lifecycle filters, removed records, and the abuse gate.
Build and required security regression checks pass; full release gate is blocked by existing unregistered GAIN_PARTNER_SECRET. Existing Advertisement public-read HIGH finding (purchaser_email and stripe_session_id) remains outside this change. Generic HIGH service-role/CRUD review flags on changed files were inspected: auth/identity and allowlisted writes remain in createManagedOrganization; enforcePublicAccess and public projection remain in getPublicContent; existing admin/manager operations retain data-layer rules.

Signed-in visual QA and live adversarial manager/non-manager RLS tests remain required. The preview browser redirected to Base44 sign-in, so no successful visual test or broader launch readiness is claimed.
