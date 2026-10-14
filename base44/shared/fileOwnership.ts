// Verifies that a private file URI was uploaded by (and therefore can be signed
// for) the authenticated user. The earlier pattern of comparing the URI to a
// user-writable field (MemberProfile.resume_url / DigitalResource.file_url) was
// circular — a user could point their own field at someone else's private file
// and have it signed. This module checks an authoritative ownership ledger
// (PrivateFileOwner) instead, so only the actual uploader can mint signed URLs.
import type { Base44Client } from "npm:@base44/sdk@0.8.44";

export function isPrivateUri(value: string): boolean {
  const u = String(value || "").trim();
  return u.startsWith("private/") || u.includes("mp/private/");
}

/**
 * Resolve the caller's GAIN identity (auth_user_ids → primary_user_id fallback)
 * and return their MemberProfile, or null when none exists.
 */
export async function resolveCallerProfile(base44: Base44Client, user: { id: string }) {
  let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
  if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id });
  const identity = identities[0];
  if (!identity?.gain_id) return { identity: null, profile: null };
  const profiles = await base44.asServiceRole.entities.MemberProfile.filter({ gain_id: identity.gain_id });
  return { identity, profile: profiles[0] || null };
}

/**
 * True only when a PrivateFileOwner record exists naming this user
 * (matched by email or gain_id) as the uploader of file_uri. Public URLs are
 * owned by definition (no signing risk), so return true for those.
 */
export async function callerOwnsPrivateFile(
  base44: Base44Client,
  user: { id: string; email: string },
  fileUri: string
): Promise<boolean> {
  const uri = String(fileUri || "").trim();
  // Public URLs are world-readable by design; no ownership assertion needed.
  if (!isPrivateUri(uri)) return true;
  const { identity } = await resolveCallerProfile(base44, user);
  const owners = await base44.asServiceRole.entities.PrivateFileOwner.filter({ file_uri: uri });
  if (!owners || !owners.length) return false;
  return owners.some((o: any) =>
    String(o.owner_email || "").toLowerCase() === String(user.email || "").toLowerCase() ||
    (identity?.gain_id && o.gain_id === identity.gain_id)
  );
}

/**
 * Record (idempotently) that the current user uploaded fileUri. Called from
 * backend functions that handle private uploads on behalf of an authenticated
 * user (registerPrivateUpload, updateMyMemberProfile resume_url).
 */
export async function registerPrivateFile(
  base44: Base44Client,
  user: { id: string; email: string },
  fileUri: string
): Promise<void> {
  const uri = String(fileUri || "").trim();
  if (!isPrivateUri(uri)) return; // only private uploads need ownership records
  const { identity } = await resolveCallerProfile(base44, user);
  const existing = await base44.asServiceRole.entities.PrivateFileOwner.filter({ file_uri: uri });
  if (existing && existing.length) return;
  await base44.asServiceRole.entities.PrivateFileOwner.create({
    file_uri: uri,
    owner_email: String(user.email || "").toLowerCase(),
    gain_id: identity?.gain_id || "",
  });
}