import { base44 } from "@/api/base44Client";

// Organization records are readable by platform admins and, for everyone else,
// only when the listing is public and approved. A manager whose organization is
// unlisted or still pending therefore gets it from the membership-checked
// function path instead of the entity — never from a broader read rule.

async function loadManagedOrganizations() {
  try {
    const res = await base44.functions.invoke("getMyOrganizations", {});
    return (res?.data?.organizations || []).map((item) => item.organization).filter(Boolean);
  } catch {
    return [];
  }
}

export async function loadManagedOrg({ id, slug, name } = {}) {
  const managed = await loadManagedOrganizations();
  if (id) return managed.find((org) => org.id === id) || null;
  if (slug) return managed.find((org) => org.slug === slug) || null;
  if (name) {
    const target = String(name).trim().toLowerCase();
    return managed.find((org) => String(org.org_name || "").trim().toLowerCase() === target) || null;
  }
  return null;
}

// Loads an organization for its own editor: the entity when the caller may read it
// (admin, or a published listing), otherwise the manager's own record.
export async function loadOrgForEditor(orgId) {
  if (!orgId) return null;
  // Managers load their own organization through the membership-checked path first:
  // it returns the complete record — contact email and membership dates included —
  // even when the listing is unlisted, still pending, or carries admin-only fields.
  const managed = await loadManagedOrg({ id: orgId });
  if (managed) return managed;
  const rows = await base44.entities.Organization.filter({ id: orgId });
  return rows[0] || null;
}