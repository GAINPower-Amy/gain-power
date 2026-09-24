import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import Stripe from 'npm:stripe@17.4.0';
import { safeReturnUrl } from '../../shared/safeRedirect.ts';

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
        title: title.slice(0, 200),
        partner_name: (partner_name || '').slice(0, 200),
        image_url: image_url.slice(0, 500),
        link_url: link_url.slice(0, 500),
        purchaser_org_id: purchaser_org_id || ''
      },
      customer_email: user.email
    });

    return Response.json({ url: session.url });
  } catch (error) {
    console.error(error);
    return Response.json({ error: error.message }, { status: 500 });
  }
});