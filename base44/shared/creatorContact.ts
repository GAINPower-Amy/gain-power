// Records no longer expose the creator's email (`created_by`). Anything that needs
// to reach the person who created a record resolves the address here, server-side,
// from `created_by_id`. The address is only ever used to address a message; it is
// never returned to a client or copied onto another record.

export async function creatorEmail(base44, record) {
  const id = typeof record?.created_by_id === 'string' ? record.created_by_id.trim() : '';
  if (!id) return '';
  try {
    const user = await base44.asServiceRole.entities.User.get(id);
    return String(user?.email || '').toLowerCase().trim();
  } catch {
    // A deleted or legacy creator id simply resolves to no address.
    return '';
  }
}