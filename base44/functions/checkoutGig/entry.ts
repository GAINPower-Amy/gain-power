import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import Stripe from 'npm:stripe@17.4.0';
import { safeReturnUrl } from '../../shared/safeRedirect.ts';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));
const COMMISSION_RATE = 0.10;

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { gig_id, package_index, requirements } = body;
    const return_url = safeReturnUrl(body.success_url, req.headers.get('origin'), '/MyGigOrders');
    const marketplace_url = safeReturnUrl(null, req.headers.get('origin'), '/GigMarketplace');

    const gig = await base44.entities.Gig.get(gig_id);
    if (!gig || gig.status !== 'published') {
      return Response.json({ error: 'Gig not found or not available' }, { status: 404 });
    }

    if (gig.seller_email === user.email) {
      return Response.json({ error: 'You cannot purchase your own gig' }, { status: 400 });
    }

    const pkg = gig.packages?.[package_index];
    if (!pkg) {
      return Response.json({ error: 'Invalid package selected' }, { status: 400 });
    }

    const packagePrice = pkg.price;
    const commissionAmount = Math.round(packagePrice * COMMISSION_RATE * 100) / 100;
    const totalPrice = packagePrice + commissionAmount;
    const sellerPayout = packagePrice;
    

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [{
        price_data: {
          currency: 'usd',
          product_data: {
            name: `${gig.title} — ${pkg.name}`,
            description: `Gig by ${gig.seller_name} via GAIN Power Marketplace`
          },
          unit_amount: Math.round(totalPrice * 100),
        },
        quantity: 1,
      }],
      mode: 'payment',
      success_url: return_url,
      cancel_url: marketplace_url,
      metadata: {
        type: 'gig_order',
        gig_id: gig.id,
        gig_title: gig.title,
        gig_slug: gig.slug || gig.id,
        buyer_email: user.email,
        buyer_name: user.full_name || user.email,
        seller_email: gig.seller_email,
        seller_name: gig.seller_name,
        package_name: pkg.name,
        package_price: packagePrice.toString(),
        delivery_days: (pkg.delivery_days || 7).toString(),
        commission_rate: COMMISSION_RATE.toString(),
        commission_amount: commissionAmount.toString(),
        seller_payout: sellerPayout.toString(),
        requirements: requirements || ''
      }
    });

    return Response.json({ url: session.url });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});