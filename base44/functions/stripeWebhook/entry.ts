import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import Stripe from 'npm:stripe@17.4.0';
import { waitUntil } from "base44:runtime";
import { syncToHub, resolveIdentity } from "../../shared/gainSync.ts";
import { escapeHtml } from "../../shared/security.ts";
import { alertAdmins } from "../../shared/adminAlert.ts";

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
          job_credits_granted: 0,
          job_discount_pct: 0,
          nomination_credits: 0,
          vcf_booth_credits: 0,
          nomination_discount_pct: 0,
          spider_included: false,
          careers_sync_active_job_limit: 0,
          membership_expires_at: new Date().toISOString(),
          careers_sync_expires_at: new Date().toISOString(),
          stripe_subscription_id: null
        });
        console.log(`Org ${org_id} membership canceled`);
        waitUntil((async () => {
          try {
            await syncToHub(base44, { action_type: "membership_lapsed", source_record_id: org_id, entity_name: "Organization", email: null, person_name: null, gain_id: null, event_name: "org_membership", action_detail: "canceled", payload: { org_id } });
          } catch (e) { console.error("hub sync membership_lapsed error", e?.message || e); }
        })());
      }
    } else if (event.type === 'invoice.paid') {
      const invoice = event.data.object;
      if (invoice.billing_reason === 'subscription_cycle' && invoice.subscription) {
        const subscription = await stripe.subscriptions.retrieve(String(invoice.subscription));
        if (subscription.metadata?.type === 'org_membership') {
          const base44 = createClientFromRequest(req);
          const renewalBenefits = {
            organization_member: { credits: 6, discount: 10, syncDays: 60, activeLimit: 5 },
            talent_partner: { credits: 16, discount: 15, syncDays: 90, activeLimit: 10 },
            leadership_partner: { credits: 35, discount: 20, syncDays: 180, activeLimit: 25 },
            leadership_circle: { credits: 60, discount: 25, syncDays: 365, activeLimit: 50 },
            infrastructure_partner: { credits: 60, discount: 30, syncDays: 365, activeLimit: 100 }
          };
          const tier = subscription.metadata.tier;
          const plan = renewalBenefits[tier];
          if (plan) {
            const now = new Date();
            const membershipExpires = new Date(now);
            const billingCycle = subscription.metadata.billing_cycle || 'annual';
            if (billingCycle === 'monthly') {
              membershipExpires.setMonth(membershipExpires.getMonth() + 1);
            } else {
              membershipExpires.setFullYear(membershipExpires.getFullYear() + 1);
            }
            const syncExpires = new Date(now.getTime() + plan.syncDays * 86400000);
            await base44.asServiceRole.entities.Organization.update(subscription.metadata.org_id, {
              membership_plan: tier,
              job_post_credits: plan.credits,
              job_credits_granted: plan.credits,
              job_discount_pct: plan.discount,
              spider_included: true,
              careers_sync_started_at: now.toISOString(),
              careers_sync_expires_at: syncExpires.toISOString(),
              careers_sync_active_job_limit: plan.activeLimit,
              membership_started_at: now.toISOString(),
              membership_expires_at: membershipExpires.toISOString(),
              stripe_subscription_id: subscription.id
            });
            console.log(`Renewed ${billingCycle} benefits for org ${subscription.metadata.org_id}`);
            waitUntil((async () => {
              try {
                let custEmail = null;
                if (subscription.customer) {
                  const customer = await stripe.customers.retrieve(String(subscription.customer)).catch(() => null);
                  custEmail = customer?.email || null;
                }
                const identity = await resolveIdentity(base44, custEmail);
                await syncToHub(base44, { action_type: "membership_renewed", source_record_id: subscription.metadata.org_id, entity_name: "Organization", email: custEmail, person_name: identity.person_name, gain_id: identity.gain_id, event_name: tier, action_detail: tier, amount: invoice.amount_paid ? invoice.amount_paid / 100 : null, payload: { org_id: subscription.metadata.org_id, tier, billing_cycle: billingCycle } });
              } catch (e) { console.error("hub sync membership_renewed error", e?.message || e); }
            })());
          }
        }
      }
    } else if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const base44 = createClientFromRequest(req);
      waitUntil(alertAdmins(base44, {
        kind: 'payment',
        title: `Payment received: $${((session.amount_total || 0) / 100).toFixed(2)}`,
        body: session.customer_details?.email || session.customer_email || '',
        external_id: `stripe:${session.id}`,
      }));

      const sendReceipt = async (email, subject, itemName, amountCents, transactionId, extraFields = [], intro = 'Thank you for your payment!') => {
        if (!email) { console.log('Receipt skipped — no email'); return; }
        const formattedAmount = `$${(amountCents / 100).toFixed(2)}`;
        // Escape every caller/seller/attacker-controlled value before it lands in
        // HTML — prevents markup injection (phishing links) into buyer receipts.
        const safeSubject = escapeHtml(subject);
        const safeItemName = escapeHtml(itemName);
        const safeIntro = escapeHtml(intro);
        const safeTransactionId = escapeHtml(transactionId);
        const extraRows = extraFields.map(f =>
          `<div class="receipt-item"><span><strong>${escapeHtml(f.label)}:</strong></span><span>${escapeHtml(f.value)}</span></div>`
        ).join('');
        const emailBody = `<!DOCTYPE html>
<html>
<head><style>body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}.container{max-width:600px;margin:0 auto;padding:20px}.header{background:#000;color:#fff;padding:20px;border-radius:8px 8px 0 0}.content{border:1px solid #ddd;border-top:none;padding:30px}.receipt-item{display:flex;justify-content:space-between;margin:15px 0}.total{border-top:2px solid #ddd;padding-top:15px;margin-top:20px;font-weight:bold;font-size:18px}.footer{color:#666;font-size:12px;margin-top:30px}</style></head>
<body><div class="container"><div class="header"><h1 style="margin:0">Payment Receipt</h1><p style="margin:5px 0 0 0;font-size:14px;opacity:0.9">GAIN Power</p></div><div class="content"><p>${safeIntro}</p><div style="background:#f5f5f5;padding:20px;border-radius:6px;margin:20px 0"><div class="receipt-item"><span><strong>Item:</strong></span><span>${safeItemName}</span></div>${extraRows}<div class="receipt-item"><span><strong>Transaction ID:</strong></span><span style="font-family:monospace;font-size:12px">${safeTransactionId}</span></div><div class="total" style="display:flex;justify-content:space-between"><span>Total</span><span>${formattedAmount}</span></div></div><div class="footer"><p>Questions? Contact us at support@gainpower.org</p><p>&copy; 2026 GAIN Power. All rights reserved.</p></div></div></div></body>
</html>`;
        await base44.asServiceRole.integrations.Core.SendEmail({ to: email, subject: safeSubject, body: emailBody, from_name: 'GAIN Power' });
      };
      const customerEmail = session.customer_details?.email || session.customer_email;

      // Individual membership: grant the plan ONLY after verified Stripe payment.
      // The client never writes membership_plan or a MembershipRecord with
      // amount_paid — this webhook is the sole authority for paid upgrades.
      if (session.metadata?.type === 'individual_membership') {
        const { user_email, plan } = session.metadata;
        const profiles = await base44.asServiceRole.entities.MemberProfile.filter({ user_email });
        if (profiles.length > 0) {
          const now = new Date();
          const expiresAt = new Date(now.getFullYear() + 1, now.getMonth(), now.getDate()).toISOString();
          await base44.asServiceRole.entities.MemberProfile.update(profiles[0].id, {
            membership_plan: plan,
            membership_expires_at: expiresAt,
          });
          await base44.asServiceRole.entities.MembershipRecord.create({
            user_email,
            plan,
            status: 'active',
            amount_paid: session.amount_total ? session.amount_total / 100 : 0,
            billing_period_start: now.toISOString(),
            billing_period_end: expiresAt,
            notes: `${plan} membership — paid via Stripe`,
            stripe_session_id: session.id,
          });
          const planLabel = plan === 'individual_annual' ? 'Professional' : 'Premium';
          await sendReceipt(user_email, `Payment Receipt: GAIN Power ${planLabel} Membership`, `GAIN Power ${planLabel} Membership — Annual`, session.amount_total, session.id, [{ label: 'Plan', value: planLabel }, { label: 'Billing', value: 'Annual' }], `Thank you for upgrading to GAIN Power ${planLabel}. Your membership is now active.`);
        }
      } else if (session.metadata?.type === 'org_membership') {
        const { org_id, tier } = session.metadata;
        
        const PLAN_BENEFITS = {
          organization_member: { credits: 6, discount: 10, syncDays: 60, activeLimit: 5, nominations: 1, booths: 0 },
          talent_partner: { credits: 16, discount: 15, syncDays: 90, activeLimit: 10, nominations: 2, booths: 0 },
          leadership_partner: { credits: 35, discount: 20, syncDays: 180, activeLimit: 25, nominations: 5, booths: 1 },
          leadership_circle: { credits: 60, discount: 25, syncDays: 365, activeLimit: 50, nominations: 8, booths: 2 },
          infrastructure_partner: { credits: 60, discount: 30, syncDays: 365, activeLimit: 100, nominations: 10, booths: 2 },
          small: { credits: 2, discount: 0, syncDays: 0, activeLimit: 0, nominations: 1, booths: 0 },
          medium: { credits: 5, discount: 0, syncDays: 0, activeLimit: 0, nominations: 2, booths: 0 },
          large: { credits: 12, discount: 0, syncDays: 365, activeLimit: 25, nominations: 5, booths: 1 }
        };
        const plan = PLAN_BENEFITS[tier];
        if (!plan) throw new Error(`Unknown organization membership tier: ${tier}`);

        const now = new Date();
        const membershipExpires = new Date(now);
        const billingCycle = session.metadata?.billing_cycle || 'annual';
        if (billingCycle === 'monthly') {
          membershipExpires.setMonth(membershipExpires.getMonth() + 1);
        } else {
          membershipExpires.setFullYear(membershipExpires.getFullYear() + 1);
        }
        const syncExpires = new Date(now.getTime() + plan.syncDays * 86400000);

        await base44.asServiceRole.entities.Organization.update(org_id, {
          membership_plan: tier,
          stripe_customer_id: session.customer,
          stripe_subscription_id: session.subscription,
          job_post_credits: plan.credits,
          job_credits_granted: plan.credits,
          job_discount_pct: plan.discount,
          nomination_credits: plan.nominations,
          vcf_booth_credits: plan.booths,
          nomination_discount_pct: tier === 'organization_member' ? 0 : 50,
          spider_included: plan.syncDays > 0,
          careers_sync_started_at: plan.syncDays > 0 ? now.toISOString() : null,
          careers_sync_expires_at: plan.syncDays > 0 ? syncExpires.toISOString() : null,
          careers_sync_active_job_limit: plan.activeLimit,
          membership_started_at: now.toISOString(),
          membership_expires_at: membershipExpires.toISOString()
        });
        console.log(`Org ${org_id} upgraded to ${tier} (${billingCycle}); publication approval remains admin-controlled`);
        const tierLabel = tier.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
        const cycleLabel = billingCycle === 'monthly' ? 'Monthly' : 'Annual';
        await sendReceipt(customerEmail, `Payment Receipt: GAIN Power ${tierLabel}`, `GAIN Power ${tierLabel} — ${cycleLabel} Membership`, session.amount_total, session.id, [{ label: 'Plan', value: tierLabel }, { label: 'Billing', value: cycleLabel }, { label: 'Included jobs', value: String(plan.credits) }, { label: 'Additional-job discount', value: `${plan.discount}%` }], `Thank you for becoming a GAIN Power ${tierLabel}. Your ${cycleLabel.toLowerCase()} benefits are now active.`);
        waitUntil((async () => {
          try {
            const identity = await resolveIdentity(base44, customerEmail);
            await syncToHub(base44, { action_type: "became_member", source_record_id: org_id, entity_name: "Organization", email: customerEmail, person_name: identity.person_name, gain_id: identity.gain_id, event_name: tier, action_detail: tier, amount: session.amount_total ? session.amount_total / 100 : null, payload: { org_id, tier, billing_cycle: billingCycle } });
          } catch (e) { console.error("hub sync became_member error", e?.message || e); }
        })());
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
        await sendReceipt(buyer_email, `Payment Receipt: ${resource.title}`, resource.title, session.amount_total, session.id, [{ label: 'Creator', value: creator_email }], `Thank you for your purchase! Your digital resource is now available.`);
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
        const eventForReceipt = await base44.asServiceRole.entities.Event.get(event_id);
        await sendReceipt(buyer_email, `Payment Receipt: Event Ticket`, `Ticket: ${ticket_type_name} - ${eventForReceipt?.title || 'Event'}`, session.amount_total, session.id, [{ label: 'Event', value: eventForReceipt?.title || 'Event' }, { label: 'Ticket Type', value: ticket_type_name }, { label: 'Confirmation Code', value: confCode }], `Thank you for your purchase! Your event ticket is confirmed.`);
      } else if (session.metadata?.type === 'feature_job') {
        const { job_id } = session.metadata;
        if (job_id) {
          const featuredJob = await base44.asServiceRole.entities.Job.get(job_id).catch(() => null);
          const featuredUpdate: Record<string, unknown> = { featured: true };
          // Featuring is the paid premium: a live job gets the 60-day window.
          if (featuredJob?.status === 'published') {
            const premiumEnd = Date.now() + 60 * 86400000;
            const current = featuredJob.expires_at ? new Date(featuredJob.expires_at).getTime() : 0;
            if (current < premiumEnd) featuredUpdate.expires_at = new Date(premiumEnd).toISOString();
          }
          await base44.asServiceRole.entities.Job.update(job_id, featuredUpdate);
          console.log(`Job ${job_id} featured`);
          await sendReceipt(customerEmail, `Payment Receipt: Feature Job Listing`, 'Feature Job Listing', session.amount_total, session.id, [], `Thank you for your payment! Your job is now featured on GAIN Power.`);
        }
      } else if (session.metadata?.type === 'job_order') {
        const { org_id, product_id, billing_cycle } = session.metadata;

        // Record order
        const order = await base44.asServiceRole.entities.JobOrder.create({
          org_id,
          product_id,
          stripe_session_id: session.id,
          stripe_customer_id: session.customer,
          amount_cents: session.amount_total,
          status: 'completed'
        });

        // Grant job post credits: annual subscription = 12 (a year's worth), one-time = 1
        const creditsToAdd = billing_cycle === 'annual' ? 12 : 1;
        const org = await base44.asServiceRole.entities.Organization.get(org_id);
        if (org) {
          await base44.asServiceRole.entities.Organization.update(org_id, {
            job_post_credits: (org.job_post_credits || 0) + creditsToAdd
          });
        }

        console.log(`Order created: ${order.id}, +${creditsToAdd} credits to org ${org_id}`);
        await sendReceipt(customerEmail, `Payment Receipt: Job Posting Package`, billing_cycle === 'annual' ? 'Annual Job Posting Subscription' : '30-Day Job Posting', session.amount_total, session.id, [{ label: 'Credits Added', value: `${creditsToAdd}` }, { label: 'Billing', value: billing_cycle === 'annual' ? 'Annual' : 'One-time' }], `Thank you for your purchase! ${creditsToAdd} job post credit${creditsToAdd === 1 ? '' : 's'} added to your organization.`);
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
          await sendReceipt(user_email, `Payment Receipt: ${creditsNum} Boost Credits`, `${creditsNum} Boost Credits`, session.amount_total, session.id, [], `Thank you for your purchase! Your boost credits are now available.`);
        }
      } else if (session.metadata?.type === 'gig_order') {
        const { gig_id, gig_title, gig_slug, buyer_email, buyer_name, seller_email, seller_name, package_name, package_price, delivery_days, commission_rate, commission_amount, seller_payout, requirements } = session.metadata;

        await base44.asServiceRole.entities.GigOrder.create({
          gig_id, gig_title, gig_slug, buyer_email, buyer_name, seller_email, seller_name,
          package_name,
          package_price: parseFloat(package_price) || 0,
          delivery_days: parseInt(delivery_days) || 7,
          commission_rate: parseFloat(commission_rate) || 0.10,
          commission_amount: parseFloat(commission_amount) || 0,
          seller_payout: parseFloat(seller_payout) || 0,
          total_price: (parseFloat(package_price) || 0) + (parseFloat(commission_amount) || 0),
          requirements,
          status: 'in_progress',
          stripe_session_id: session.id
        });

        const gigForCount = await base44.asServiceRole.entities.Gig.get(gig_id);
        if (gigForCount) {
          await base44.asServiceRole.entities.Gig.update(gig_id, {
            order_count: (gigForCount.order_count || 0) + 1
          });
        }

        console.log(`Gig order created: ${gig_title} for ${buyer_email} from ${seller_email}`);
        await sendReceipt(buyer_email, `Payment Receipt: ${gig_title}`, gig_title, session.amount_total, session.id, [{ label: 'Seller', value: seller_name }, { label: 'Package', value: package_name }], `Thank you for your order! Your gig is now in progress. The seller has been notified.`);
      } else if (session.metadata?.type === 'ad_placement') {
        const { placement, purchaser_email, title, partner_name, image_url, link_url, purchaser_org_id } = session.metadata;
        const now = new Date();
        const endsAt = new Date(now.getTime() + 30 * 86400000);

        // One-time approval model: organizations that are already verified or
        // publicly listed on GAIN Power are pre-approved to advertise. Their ads
        // go live immediately after payment. Unverified orgs still get a single
        // manual review; once the org is later approved, future ads auto-publish.
        let orgApproved = false;
        if (purchaser_org_id) {
          try {
            const org = await base44.asServiceRole.entities.Organization.get(purchaser_org_id);
            orgApproved = !!(org && (org.is_verified === true || org.listing_status === 'public'));
          } catch (e) {
            console.error('Ad approval org lookup failed:', e?.message || e);
          }
        }

        const adStatus = orgApproved ? 'approved' : 'pending';
        const adActive = orgApproved;

        await base44.asServiceRole.entities.Advertisement.create({
          title,
          partner_name: partner_name || '',
          image_url,
          link_url,
          placement,
          weight: 1,
          is_active: adActive,
          status: adStatus,
          starts_at: now.toISOString(),
          ends_at: endsAt.toISOString(),
          price_paid: session.amount_total || 0,
          purchaser_email: purchaser_email || customerEmail || '',
          purchaser_org_id: purchaser_org_id || '',
          stripe_session_id: session.id,
          impressions: 0,
          clicks: 0
        });
        console.log(`Ad placement (${placement}) purchased by ${purchaser_email} — ${orgApproved ? 'auto-approved (verified org)' : 'pending approval'}`);
        const receiptIntro = orgApproved
          ? `Thank you for your purchase! Your organization is verified on GAIN Power, so your ad is now live and will run for 30 days.`
          : `Thank you for your purchase! Your ad has been submitted for review. Once your organization is verified by GAIN Power staff, your ad (and any future ads you place) will go live automatically — you only need approval once.`;
        await sendReceipt(purchaser_email || customerEmail, `Payment Receipt: GAIN Power Ad — ${title}`, `Sponsored Ad: ${title}`, session.amount_total, session.id, [{ label: 'Placement', value: placement }, { label: 'Run Length', value: '30 days' }, { label: 'Status', value: orgApproved ? 'Live (verified org)' : 'Pending org verification' }], receiptIntro);
      }
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error.message);
    return Response.json({ error: error.message }, { status: 400 });
  }
});