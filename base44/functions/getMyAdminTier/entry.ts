import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { secrets } from 'base44:runtime';

// Accounts that hold full platform control (super admin tier).
// Changing this list requires a code change — staff admins cannot grant it themselves.
const SUPER_ADMIN_EMAILS = ['amy@apcampaigns.com', 'amy@gainpower.org'];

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
    const adminSecretEmail = (secrets.get('ADMIN_EMAIL') || '').toLowerCase();
    const isSuper = SUPER_ADMIN_EMAILS.includes(email) || (adminSecretEmail && email === adminSecretEmail);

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