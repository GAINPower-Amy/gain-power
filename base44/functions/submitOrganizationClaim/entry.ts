import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

function normalizeDomain(value) {
  if (!value) return '';
  let url = value.trim();
  if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
  const hostname = new URL(url).hostname.toLowerCase();
  return hostname.startsWith('www.') ? hostname.slice(4) : hostname;
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { org_id, email } = await req.json();
    const submittedEmail = String(email || '').trim().toLowerCase();
    const userEmail = String(user.email || '').trim().toLowerCase();
    if (!org_id || !submittedEmail) {
      return Response.json({ error: 'Organization and work email are required' }, { status: 400 });
    }
    if (submittedEmail !== userEmail) {
      return Response.json({ error: 'The work email must match your signed-in account' }, { status: 403 });
    }

    const org = await base44.asServiceRole.entities.Organization.get(org_id);
    if (!org || org.status !== 'approved') {
      return Response.json({ error: 'Organization not found or not eligible for claiming' }, { status: 404 });
    }
    if (org.is_verified || org.claim_status === 'approved') {
      return Response.json({ error: 'This organization is already verified' }, { status: 409 });
    }
    if (org.claim_status === 'pending') {
      return Response.json({ error: 'A claim is already pending administrator review' }, { status: 409 });
    }

    let orgDomain;
    try {
      orgDomain = normalizeDomain(org.website);
    } catch {
      return Response.json({ error: 'The organization website cannot be verified' }, { status: 400 });
    }
    const emailDomain = submittedEmail.split('@')[1] || '';
    if (!orgDomain || emailDomain !== orgDomain) {
      return Response.json({ error: `Please use your work email address at ${orgDomain || 'the organization domain'}` }, { status: 403 });
    }

    const tags = Array.from(new Set([...(org.crm_tags || []), 'domain-verified']));
    await base44.asServiceRole.entities.Organization.update(org.id, {
      claim_status: 'pending',
      claimed_by_email: userEmail,
      crm_tags: tags
    });

    return Response.json({ success: true, status: 'pending' });
  } catch (error) {
    console.error('submitOrganizationClaim error', error);
    return Response.json({ error: error.message || 'Unable to submit claim' }, { status: 500 });
  }
});
