import { createClientFromRequest } from 'npm:@base44/sdk@0.8.26';
import Stripe from 'npm:stripe@17.4.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { orgId } = await req.json();
    if (!orgId) return Response.json({ error: 'Missing orgId' }, { status: 400 });

    let canBill = user.role === 'admin';
    if (!canBill) {
      let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
      if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id });
      const identity = identities[0];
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
      canBill = memberships.some(m => ['primary_admin', 'owner', 'admin'].includes(m.org_role));
    }
    if (!canBill) return Response.json({ error: 'Unauthorized' }, { status: 403 });

    // List recent checkout sessions (up to 100) and filter by org_id metadata
    // Expand payment_intent and line_items to get receipt URL and item descriptions
    const sessions = await stripe.checkout.sessions.list({ 
      limit: 100, 
      expand: ['data.payment_intent', 'data.line_items'] 
    });

    const orgSessions = sessions.data.filter(s => s.metadata?.org_id === orgId);

    const invoices = orgSessions.map(s => {
      const pi = s.payment_intent;
      const charge = pi?.charges?.data?.[0];
      const lineItem = s.line_items?.data?.[0];
      
      let description = 'Payment';
      if (s.metadata?.type === 'org_membership') description = `Membership - ${s.metadata.tier} tier`;
      else if (s.metadata?.type === 'feature_job') description = 'Featured Job Promotion';
      else if (s.metadata?.type === 'digital_resource') description = 'Digital Resource Purchase';
      else if (lineItem?.description) description = lineItem.description;

      return {
        id: s.id,
        amount: s.amount_total,
        currency: s.currency,
        created: s.created,
        status: s.payment_status,
        description,
        receipt_url: charge?.receipt_url || null
      };
    });

    // Check for subscriptions/recurring invoices directly
    const stripeInvoices = await stripe.invoices.list({ limit: 100 });
    const orgInvoices = stripeInvoices.data.filter(inv => 
      inv.subscription_details?.metadata?.org_id === orgId || inv.metadata?.org_id === orgId
    );
    
    const formattedInvoices = orgInvoices.map(inv => ({
      id: inv.id,
      amount: inv.amount_paid,
      currency: inv.currency,
      created: inv.created,
      status: inv.status,
      description: inv.lines?.data?.[0]?.description || 'Invoice',
      receipt_url: inv.hosted_invoice_url || null
    }));

    // Combine and sort by date descending
    const allPayments = [...invoices, ...formattedInvoices].sort((a, b) => b.created - a.created);

    return Response.json({ payments: allPayments });
  } catch (error) {
    console.error('Stripe invoices error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
});