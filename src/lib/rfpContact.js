// Browser mirror of base44/shared/rfpContact.ts. The two must agree: the server
// file decides what may enter a vendor email, this one decides what the
// vendor-facing screens render.
//
// NEW_RFP_SHARE_CONTACT_DEFAULT is the open decision about what a newly created
// RFP starts from — see the server file for the alternatives. It is set to
// preserve today's behaviour: shared unless the poster unchecks the box.
export const NEW_RFP_SHARE_CONTACT_DEFAULT = true;

// Contact fields are withheld from non-owners by field-level read rules on the
// entity, so a vendor's copy simply has no name or email. This reads the
// stored choice itself, which stays visible to everyone.
export function shareContactWithVendors(rfp) {
  const value = rfp?.share_contact_with_vendors;
  if (value === true) return true;
  if (value === false) return false;
  return NEW_RFP_SHARE_CONTACT_DEFAULT;
}