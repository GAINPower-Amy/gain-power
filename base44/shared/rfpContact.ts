// Whether the buyer's contact name and email may reach the vendors who are
// invited to an RFP or who respond to it.
//
// The poster owns this choice; it is stored as `share_contact_with_vendors` on
// the RFP record. Two policy decisions are deliberately left open and live
// here, so flipping either is a one-line change rather than a hunt across the
// app:
//
//   1. LEGACY_FALLBACK_SHARED — what a record with no saved choice means.
//      Existing RFPs predate the choice. Options:
//        true  → keep today's exposure; no record is touched (current setting).
//        false → hide contact details on old RFPs too, which is silently
//                narrower than what those posters agreed to.
//        (or)  run a one-off migration that writes an explicit value onto each
//              record, so the fallback stops mattering.
//
//   2. NEW_RFP_DEFAULT_SHARED — the value a newly created RFP starts from.
//      Options:
//        true  → shared unless the poster unchecks the box (current setting).
//        false → private unless the poster opts in.
//        (or)  no default at all: require a choice before publishing, while
//              still letting drafts save with the field absent.
//
// Both are set to preserve exactly today's behaviour, so this change alters
// nothing for existing records and never blocks a draft or a publish.
//
// The browser mirror is src/lib/rfpContact.js — the two must agree.

export const LEGACY_FALLBACK_SHARED = true;
export const NEW_RFP_DEFAULT_SHARED = true;

// The single decision function. Absent, null and non-boolean all fall back to
// the legacy policy rather than being read as "private".
export function shareContactWithVendors(rfp: any): boolean {
  const value = rfp?.share_contact_with_vendors;
  if (value === true) return true;
  if (value === false) return false;
  return LEGACY_FALLBACK_SHARED;
}

// The contact details a vendor-facing message may carry. Empty when the poster
// kept them private, so callers drop the whole block instead of printing blank
// labels or falling back to some other address.
export function vendorVisibleContact(rfp: any): { name: string; email: string } {
  if (!shareContactWithVendors(rfp)) return { name: '', email: '' };
  return {
    name: String(rfp?.contact_name || '').trim(),
    email: String(rfp?.contact_email || '').trim(),
  };
}