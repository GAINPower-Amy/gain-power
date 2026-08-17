import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';
import Stripe from 'npm:stripe@17.4.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { jobId, orgId } = await req.json();
    if (!jobId || !orgId) return Response.json({ error: 'Missing params' }, { status: 400 });

    let canManageOrg = user.role === 'admin';
    let identity = null;
    if (!canManageOrg) {
      let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
      if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id });
      identity = identities[0] || null;
      if (!identity?.gain_id) return Response.json({ error: 'GAIN identity not initialized' }, { status: 409 });
      let memberships = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, gain_id: identity.gain_id });
      if (!memberships.length) memberships = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, auth_user_ids: user.id });
      if (!memberships.length) {
        const emails = await base44.asServiceRole.entities.VerifiedEmail.filter({ gain_id: identity.gain_id, status: 'verified' });
        for (const item of emails) {
          const legacy = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: orgId, user_email: item.email });
          if (legacy.length) { memberships = legacy; break; }
        }
      }
      canManageOrg = memberships.some(m => ['primary_admin', 'owner', 'admin'].includes(m.org_role));
    }
    if (!canManageOrg) return Response.json({ error: 'Forbidden' }, { status: 403 });

    const job = await base44.asServiceRole.entities.Job.get(jobId);
    if (!job || job.org_id !== orgId) return Response.json({ error: 'Job not found for this organization' }, { status: 404 });
    if (job.status !== 'published') return Response.json({ error: 'Only published jobs can be featured' }, { status: 400 });

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: {
            name: 'Feature Job Listing',
            description: 'Pin this job to the top of the job board with a highlighted style.',
          },
          unit_amount: 4900,
        },
        quantity: 1,
      }],
      mode: 'payment',
      success_url: `${Deno.env.get('BASE44_APP_URL')}/OrgJobDashboard?org_id=${orgId}`,
      cancel_url: `${Deno.env.get('BASE44_APP_URL')}/OrgJobDashboard?org_id=${orgId}`,
      customer_email: user.email,
      metadata: {
        base44_app_id: Deno.env.get('BASE44_APP_ID'),
        job_id: jobId,
        org_id: orgId,
        gain_id: identity?.gain_id || '',
        type: 'feature_job'
      }
    });

    return Response.json({ url: session.url });
  } catch (error) {
    console.error('Stripe checkout error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});