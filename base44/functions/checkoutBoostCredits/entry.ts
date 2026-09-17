import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import Stripe from 'npm:stripe@17.4.0';
import { safeReturnUrl } from '../../shared/safeRedirect.ts';

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        const user = await base44.auth.me();
        
        if (!user) {
            return Response.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const body = await req.json();
        const { bundleId } = body;
        const success_url = safeReturnUrl(body.return_url, req.headers.get("origin"), "/MyCredits?success=true");
        const cancel_url = safeReturnUrl(body.return_url, req.headers.get("origin"), "/MyCredits?canceled=true");

        const bundles = {
            "50_credits": { amount: 500, credits: 50 },
            "200_credits": { amount: 1500, credits: 200 },
            "500_credits": { amount: 3000, credits: 500 }
        };

        const bundle = bundles[bundleId];
        if (!bundle) {
            return Response.json({ error: 'Invalid bundle' }, { status: 400 });
        }

        const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));
        
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'usd',
                        product_data: {
                            name: `${bundle.credits} Boost Credits`,
                            description: 'Use credits to boost your jobs, posts, and organization on GAIN Power.',
                        },
                        unit_amount: bundle.amount,
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url,
            cancel_url,
            metadata: {
                type: 'buy_credits',
                user_email: user.email,
                credits: bundle.credits
            },
            customer_email: user.email
        });

        return Response.json({ url: session.url });
    } catch (error) {
        console.error(error);
        return Response.json({ error: error.message }, { status: 500 });
    }
});