import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import Stripe from 'npm:stripe@17.4.0';

const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));
const WEBHOOK_SECRET = Deno.env.get('STRIPE_WEBHOOK_SECRET');

Deno.serve(async (req) => {
  try {
    const signature = req.headers.get('stripe-signature');
    const body = await req.text();

    const event = await stripe.webhooks.constructEventAsync(body, signature, WEBHOOK_SECRET);

    if (event.type === 'customer.subscription.deleted') {
      const subscription = event.data.object;
      const base44 = createClientFromRequest(req);
      if (subscription.metadata?.type === 'org_membership') {
        const org_id = subscription.metadata.org_id;
        await base44.asServiceRole.entities.Organization.update(org_id, {
          membership_plan: 'none',
          job_post_credits: 0,
          nomination_credits: 0,
          vcf_booth_credits: 0,
          nomination_discount_pct: 0,
          spider_included: false,
          stripe_subscription_id: null
        });
        console.log(`Org ${org_id} membership canceled`);
      }
    } else if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const base44 = createClientFromRequest(req);
      
      if (session.metadata?.type === 'org_membership') {
        const { org_id, tier } = session.metadata;
        
        let benefits = {
          job_post_credits: 0,
          nomination_credits: 0,
          vcf_booth_credits: 0,
          nomination_discount_pct: 0,
          spider_included: false
        };

        if (tier === 'small') {
          benefits = { job_post_credits: 2, nomination_credits: 1, vcf_booth_credits: 0, nomination_discount_pct: 0, spider_included: false };
        } else if (tier === 'medium') {
          benefits = { job_post_credits: 5, nomination_credits: 2, vcf_booth_credits: 0, nomination_discount_pct: 50, spider_included: false };
        } else if (tier === 'large') {
          benefits = { job_post_credits: 12, nomination_credits: 5, vcf_booth_credits: 1, nomination_discount_pct: 50, spider_included: true };
        }

        await base44.asServiceRole.entities.Organization.update(org_id, {
          membership_plan: tier,
          status: 'approved',
          stripe_customer_id: session.customer,
          stripe_subscription_id: session.subscription,
          ...benefits
        });
        console.log(`Org ${org_id} upgraded to ${tier} and auto-approved`);
      } else if (session.metadata?.type === 'digital_resource') {
        const { resource_id, buyer_email, buyer_name, creator_email } = session.metadata;
        const resource = await base44.asServiceRole.entities.DigitalResource.get(resource_id);
        await base44.asServiceRole.entities.DigitalResourcePurchase.create({
          resource_id,
          resource_title: resource.title,
          buyer_email,
          buyer_name,
          creator_email,
          amount_paid: session.amount_total / 100,
          status: 'completed',
          stripe_session_id: session.id
        });
        console.log(`Digital resource ${resource_id} purchased by ${buyer_email}`);
      } else if (session.metadata?.type === 'event_ticket') {
        const { event_id, ticket_type_id, ticket_type_name, ticket_price, buyer_email, buyer_name } = session.metadata;
        const confCode = `GAIN-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
        
        const existingRsvpList = await base44.asServiceRole.entities.EventRSVP.filter({
          event_id,
          user_email: buyer_email
        });

        if (existingRsvpList.length > 0) {
          await base44.asServiceRole.entities.EventRSVP.update(existingRsvpList[0].id, {
            rsvp_status: 'going',
            ticket_type_id,
            ticket_type_name,
            ticket_price: parseFloat(ticket_price) || 0,
            attendee_name: buyer_name,
            confirmation_code: confCode,
            payment_status: 'paid',
            stripe_session_id: session.id
          });
        } else {
          await base44.asServiceRole.entities.EventRSVP.create({
            event_id,
            user_email: buyer_email,
            rsvp_status: 'going',
            ticket_type_id,
            ticket_type_name,
            ticket_price: parseFloat(ticket_price) || 0,
            attendee_name: buyer_name,
            confirmation_code: confCode,
            payment_status: 'paid',
            stripe_session_id: session.id
          });
        }

        // Increment ticket sold count
        const ticketType = await base44.asServiceRole.entities.EventTicketType.get(ticket_type_id);
        if (ticketType) {
          await base44.asServiceRole.entities.EventTicketType.update(ticket_type_id, {
            tickets_sold: (ticketType.tickets_sold || 0) + 1
          });
        }
        console.log(`Ticket for event ${event_id} purchased by ${buyer_email}`);
      } else if (session.metadata?.type === 'feature_job') {
        const { job_id } = session.metadata;
        if (job_id) {
          await base44.asServiceRole.entities.Job.update(job_id, {
            featured: true
          });
          console.log(`Job ${job_id} featured`);
        }
      } else if (session.metadata?.type === 'job_order') {
        const { org_id, product_id } = session.metadata;

        // Record order
        const order = await base44.asServiceRole.entities.JobOrder.create({
          org_id,
          product_id,
          stripe_session_id: session.id,
          stripe_customer_id: session.customer,
          amount_cents: session.amount_total,
          status: 'completed'
        });

        console.log(`Order created: ${order.id}`);
      } else if (session.metadata?.type === 'buy_credits') {
        const { user_email, credits } = session.metadata;
        const creditsNum = parseInt(credits, 10);
        
        // Find MemberProfile
        const profiles = await base44.asServiceRole.entities.MemberProfile.filter({ user_email });
        if (profiles.length > 0) {
          const profile = profiles[0];
          await base44.asServiceRole.entities.MemberProfile.update(profile.id, {
            boost_credits: (profile.boost_credits || 0) + creditsNum
          });
          
          await base44.asServiceRole.entities.CreditTransaction.create({
            user_email: user_email,
            amount: creditsNum,
            transaction_type: 'purchase',
            description: `Purchased ${creditsNum} Boost Credits`,
            stripe_session_id: session.id
          });
          console.log(`Added ${creditsNum} credits to ${user_email}`);
        }
      }
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error.message);
    return Response.json({ error: error.message }, { status: 400 });
  }
});