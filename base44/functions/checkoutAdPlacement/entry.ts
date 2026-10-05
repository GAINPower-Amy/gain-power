import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import Stripe from 'npm:stripe@17.4.0';
import { safeReturnUrl } from '../../shared/safeRedirect.ts';
import { assertPublicUrl } from '../../shared/security.ts';

// 30-day run pricing per placement (in cents)
const PLACEMENT_PRICING: Record<string, { amount: number; label: string }> = {
  activity_feed: { amount: 50000, label: 'Activity Feed Banner' },
  directory_sidebar: { amount: 75000, label: 'Directory Sidebar' },
  article_inline: { amount: 40000, label: 'Article Inline Banner' },
  global_bottom: { amount: 100000, label: 'Global Bottom Banner' },
  home_sidebar: { amount: 120000, label: 'Home Page Sidebar' },
  jobs_sidebar: { amount: 60000, label: 'Jobs Sidebar' },
  resources_sidebar: { amount: 30000, label: 'Resources Sidebar' }
};

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();

    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { placement, title, partner_name, image_url, link_url, purchaser_org_id } = body;

    if (!placement || !PLACEMENT_PRICING[placement]) {
      return Response.json({ error: 'Invalid placement' }, { status: 400 });
    }
    if (!image_url || !link_url || !title) {
      return Response.json({ error: 'Missing required ad fields (title, image_url, link_url)' }, { status: 400 });
    }
    // Ad creatives must be https URLs — non-https schemes can't be loaded as a
    // banner image or used as a click-through (and javascript:/data: would be
    // unsafe). Reject anything that isn't a public https URL.
    const safeImage = assertPublicUrl(image_url);
    const safeLink = assertPublicUrl(link_url);
    if (!safeImage || !safeLink) {
      return Response.json({ error: 'Ad image and link must be public https URLs' }, { status: 400 });
    }

    // purchaser_org_id is the key the webhook uses to auto-approve ads for a
    // verified org. Verify the caller actually manages that org, so a buyer
    // can't borrow a verified org's identity to bypass ad review.
    let verifiedOrgId = '';
    if (purchaser_org_id) {
      let canManage = user.role === 'admin';
      if (!canManage) {
        let identities = await base44.asServiceRole.entities.GAINIdentity.filter({ auth_user_ids: user.id });
        if (!identities.length) identities = await base44.asServiceRole.entities.GAINIdentity.filter({ primary_user_id: user.id });
        const identity = identities[0];
        if (identity?.gain_id) {
          let memberships = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: purchaser_org_id, gain_id: identity.gain_id });
          if (!memberships.length) memberships = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: purchaser_org_id, auth_user_ids: user.id });
          if (!memberships.length) {
            const emails = await base44.asServiceRole.entities.VerifiedEmail.filter({ gain_id: identity.gain_id, status: 'verified' });
            for (const item of emails) {
              const legacy = await base44.asServiceRole.entities.OrgMembership.filter({ org_id: purchaser_org_id, user_email: item.email });
              if (legacy.length) { memberships = legacy; break; }
            }
          }
          canManage = memberships.some((m) => ['primary_admin', 'owner', 'admin'].includes(m.org_role));
        }
      }
      if (!canManage) {
        return Response.json({ error: 'You do not manage that organization' }, { status: 403 });
      }
      verifiedOrgId = String(purchaser_org_id);
    } else {
      // No org identity supplied — the ad can't borrow verified-org auto-approval.
      verifiedOrgId = '';
    }

    const pricing = PLACEMENT_PRICING[placement];
    const success_url = safeReturnUrl(body.return_url, req.headers.get('origin'), '/AdvertiseWithGAIN?success=true');
    const cancel_url = safeReturnUrl(body.return_url, req.headers.get('origin'), '/AdvertiseWithGAIN?canceled=true');

    const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `Ad: ${pricing.label} (30-day run)`,
              description: `Sponsored banner placement on GAIN Power — ${pricing.label}. Subject to admin approval before going live.`
            },
            unit_amount: pricing.amount
          },
          quantity: 1
        }
      ],
      mode: 'payment',
      success_url,
      cancel_url,
      metadata: {
        type: 'ad_placement',
        placement,
        purchaser_email: user.email,
        title: String(title).slice(0, 200),
        partner_name: String(partner_name || '').slice(0, 200),
        image_url: safeImage.slice(0, 500),
        link_url: safeLink.slice(0, 500),
        purchaser_org_id: verifiedOrgId
      },
      customer_email: user.email
    });

    return Response.json({ url: session.url });
  } catch (error) {
    console.error(error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});