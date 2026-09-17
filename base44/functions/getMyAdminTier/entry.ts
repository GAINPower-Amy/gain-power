import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { secrets } from 'base44:runtime';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    let user = null;
    try {
      user = await base44.auth.me();
    } catch (authError) {
      return Response.json({ tier: 'user', role: null });
    }
    if (!user) return Response.json({ tier: 'user', role: null });

    const email = (user.email || '').toLowerCase();
    // Super-admin identities are configured in the ADMIN_EMAIL secret (comma-separated),
    // never hardcoded in source.
    const superAdminEmails = (secrets.get('ADMIN_EMAIL') || '')
      .split(',')
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean);
    const isSuper = superAdminEmails.includes(email);

    if (user.role === 'admin') {
      return Response.json({ tier: isSuper ? 'super_admin' : 'staff', role: user.role, email });
    }
    if (user.role === 'moderator') {
      return Response.json({ tier: 'moderator', role: user.role, email });
    }
    return Response.json({ tier: 'user', role: user.role, email });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}