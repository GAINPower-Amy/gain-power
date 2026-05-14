import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import Stripe from 'npm:stripe@17.4.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { orgId } = await req.json();
    if (!orgId) return Response.json({ error: 'Missing params' }, { status: 400 });

    const memberships = await base44.entities.OrgMembership.filter({ org_id: orgId, user_email: user.email });
    const isOrgAdmin = memberships.some(m => m.org_role === 'owner' || m.org_role === 'admin');
    const isPlatformAdmin = user.role === 'admin';
    if (!isOrgAdmin && !isPlatformAdmin) return Response.json({ error: 'Unauthorized' }, { status: 403 });

    const org = await base44.entities.Organization.get(orgId);
    if (!org.stripe_customer_id) {
        return Response.json({ error: 'No active subscription found. Upgrade your plan to manage billing.' }, { status: 400 });
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: org.stripe_customer_id,
      return_url: `${Deno.env.get('BASE44_APP_URL')}/OrgInvoices?org_id=${orgId}`,
    });

    return Response.json({ url: session.url });
  } catch (error) {
    console.error('Stripe portal error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});