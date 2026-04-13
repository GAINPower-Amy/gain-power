import Stripe from 'npm:stripe@17.4.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));

Deno.serve(async (req) => {
  try {
    const account = await stripe.account.retrieve();
    return Response.json({ 
        id: account.id, 
        email: account.email, 
        name: account.settings?.dashboard?.display_name || account.business_profile?.name,
        country: account.country 
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});