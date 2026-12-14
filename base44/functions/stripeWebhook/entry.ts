import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import Stripe from 'npm:stripe@17.4.0';
import { waitUntil } from "base44:runtime";
import { syncToHub, resolveIdentity } from "../../shared/gainSync.ts";
import { escapeHtml } from "../../shared/security.ts";
import { alertAdmins } from "../../shared/adminAlert.ts";
import { MEMBERSHIP_TIERS, recomputeModules, buildMembershipPatch, tierFromUnitAmount } from "../../shared/membershipTiers.ts";
import { provisionAtsCompany } from "../../shared/atsProvision.ts";

// Supplemental (non-module) co-benefits retained from the credit era so existing
// systems (Careers Page Sync ingestion, awards credits) keep working. Job posting
// is now module-gated; job_post_credits are no longer granted here.
const CO_BENEFITS: Record<string, { syncDays: number; activeLimit: number; nominations: number; booths: number; discount: number }> = {
  essentials: { syncDays: 0, activeLimit: 0, nominations: 0, booths: 0, discount: 0 },
  organization_member: { syncDays: 60, activeLimit: 5, nominations: 1, booths: 0, discount: 10 },
  talent_partner: { syncDays: 90, activeLimit: 10, nominations: 2, booths: 0, discount: 15 },
  leadership_partner: { syncDays: 180, activeLimit: 25, nominations: 5, booths: 1, discount: 20 },
  leadership_circle: { syncDays: 365, activeLimit: 50, nominations: 8, booths: 2, discount: 25 },
  job_spiders: { syncDays: 365, activeLimit: 100, nominations: 10, booths: 2, discount: 30 },
  infrastructure_partner: { syncDays: 365, activeLimit: 100, nominations: 10, booths: 2, discount: 30 },
};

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
        const now = new Date();
        const cur = await base44.asServiceRole.entities.Organization.get(org_id).catch(() => null);
        const modules = recomputeModules(Array.isArray(cur?.modules) ? cur.modules : [], []);
        await base44.asServiceRole.entities.Organization.update(org_id, {
          membership_plan: 'none',
          modules,
          membership_expires_at: now.toISOString(),
          spider_included: false,
          careers_sync_active_job_limit: 0,
          careers_sync_expires_at: now.toISOString(),
          stripe_subscription_id: null
        });
        console.log(`Org ${org_id} membership canceled`);
        waitUntil((async () => {
          try {
            await syncToHub(base44, { action_type: "membership_lapsed", source_record_id: org_id, entity_name: "Organization", email: null, person_name: null, gain_id: null, event_name: "org_membership", action_detail: "canceled", payload: { org_id } });
          } catch (e) { console.error("hub sync membership_lapsed error", e?.message || e); }
        })());
        waitUntil((async () => {
          try {
            const atsOrg = await base44.asServiceRole.entities.Organization.get(org_id).catch(() => null);
            if (atsOrg) {
              const r = await provisionAtsCompany(base44, atsOrg, { status: "cancelled" });
              console.log(`ATS provision (cancelled) for org ${org_id}:`, JSON.stringify(r));
            }
          } catch (e) { console.error("ATS provision cancelled error", e?.message || e); }
        })());
      }
    } else if (event.type === 'invoice.paid') {
      const invoice = event.data.object;
      if (invoice.billing_reason === 'subscription_cycle' && invoice.subscription) {
        const subscription = await stripe.subscriptions.retrieve(String(invoice.subscription));
        if (subscription.metadata?.type === 'org_membership') {
          const base44 = createClientFromRequest(req);
          // Tier is authoritative from the line-item price (Portal/Dashboard
          // changes update price, not metadata); fall back to metadata.
          const lineItem = subscription.items?.data?.[0];
          const unitAmount = lineItem?.price?.unit_amount;
          const tier = tierFromUnitAmount(unitAmount) || subscription.metadata.tier;
          const billingCycle = subscription.metadata.billing_cycle || 'annual';
          const co = CO_BENEFITS[tier];
          if (co && MEMBERSHIP_TIERS[tier]) {
            const now = new Date();
            const membershipExpires = new Date(now);
            membershipExpires.setFullYear(membershipExpires.getFullYear() + 1);
            const cur = await base44.asServiceRole.entities.Organization.get(subscription.metadata.org_id).catch(() => null);
            const patch = buildMembershipPatch({
              existingModules: Array.isArray(cur?.modules) ? cur.modules : [],
              tier,
              membershipStartedAt: now.toISOString(),
              membershipExpiresAt: membershipExpires.toISOString(),
              syncDays: co.syncDays,
              activeLimit: co.activeLimit,
              nominations: co.nominations,
              booths: co.booths,
              discount: co.discount,
              stripeSubscriptionId: subscription.id,
            });
            await base44.asServiceRole.entities.Organization.update(subscription.metadata.org_id, patch);
            console.log(`Renewed annual benefits for org ${subscription.metadata.org_id}`);
            waitUntil((async () => {
              try {
                if (Array.isArray(patch.modules) && patch.modules.includes("ats")) {
                  const atsOrg = await base44.asServiceRole.entities.Organization.get(subscription.metadata.org_id).catch(() => null);
                  if (atsOrg) {
                    const r = await provisionAtsCompany(base44, atsOrg, { status: "active" });
                    console.log(`ATS provision (renewal) for org ${subscription.metadata.org_id}:`, JSON.stringify(r));
                  }
                }
              } catch (e) { console.error("ATS provision renewal error", e?.message || e); }
            })());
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
    } else if (event.type === 'customer.subscription.updated') {
      const subscription = event.data.object;
      if (subscription.metadata?.type === 'org_membership') {
        const base44 = createClientFromRequest(req);
        // Tier is authoritative from the line-item price (Portal/Dashboard
        // changes update price, not metadata); fall back to metadata.
        const lineItem = subscription.items?.data?.[0];
        const unitAmount = lineItem?.price?.unit_amount;
        const tier = tierFromUnitAmount(unitAmount) || subscription.metadata.tier;
        const orgId = subscription.metadata.org_id;
        const co = CO_BENEFITS[tier];
        if (co && MEMBERSHIP_TIERS[tier]) {
          const now = new Date();
          let expires = subscription.current_period_end
            ? new Date(subscription.current_period_end * 1000)
            : new Date(now.getFullYear() + 1, now.getMonth(), now.getDate());
          if (isNaN(expires.getTime())) expires = new Date(now.getFullYear() + 1, now.getMonth(), now.getDate());
          const cur = await base44.asServiceRole.entities.Organization.get(orgId).catch(() => null);
          const patch = buildMembershipPatch({
            existingModules: Array.isArray(cur?.modules) ? cur.modules : [],
            tier,
            membershipStartedAt: now.toISOString(),
            membershipExpiresAt: expires.toISOString(),
            syncDays: co.syncDays,
            activeLimit: co.activeLimit,
            nominations: co.nominations,
            booths: co.booths,
            discount: co.discount,
            stripeCustomerId: subscription.customer ? String(subscription.customer) : undefined,
            stripeSubscriptionId: subscription.id,
          });
          await base44.asServiceRole.entities.Organization.update(orgId, patch);
          console.log(`Org ${orgId} subscription updated to ${tier}; modules recomputed`);
          waitUntil((async () => {
            try {
              if (Array.isArray(patch.modules) && patch.modules.includes("ats")) {
                const atsOrg = await base44.asServiceRole.entities.Organization.get(orgId).catch(() => null);
                if (atsOrg) {
                  const r = await provisionAtsCompany(base44, atsOrg, { status: "active" });
                  console.log(`ATS provision (updated) for org ${orgId}:`, JSON.stringify(r));
                }
              }
            } catch (e) { console.error("ATS provision updated error", e?.message || e); }
          })());
        }
      }
    } else if (event.type === 'checkout.session.completed') {
      const session = event.data.object;
      const base44 = createClientFromRequest(req);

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
      const sessionType = session.metadata?.type || 'unknown';

      // A checkout session is fulfilled exactly once. Each paid flow below leaves a
      // record carrying this session id, so finding one means the work is already done
      // — checked before any side effect, including credit grants and counters.
      const fulfillmentLookup: Record<string, () => Promise<any[]>> = {
        individual_membership: () => base44.asServiceRole.entities.MembershipRecord.filter({ stripe_session_id: session.id }, null, 1),
        digital_resource: () => base44.asServiceRole.entities.DigitalResourcePurchase.filter({ stripe_session_id: session.id }, null, 1),
        event_ticket: () => base44.asServiceRole.entities.EventRSVP.filter({ stripe_session_id: session.id }, null, 1),
        job_order: () => base44.asServiceRole.entities.JobOrder.filter({ stripe_session_id: session.id }, null, 1),
        buy_credits: () => base44.asServiceRole.entities.CreditTransaction.filter({ stripe_session_id: session.id }, null, 1),
        gig_order: () => base44.asServiceRole.entities.GigOrder.filter({ stripe_session_id: session.id }, null, 1),
        ad_placement: () => base44.asServiceRole.entities.Advertisement.filter({ stripe_session_id: session.id }, null, 1),
      };

      const lookup = fulfillmentLookup[sessionType];
      if (lookup) {
        const already = await lookup();
        if (already.length) {
          console.log(`Session ${session.id} (${sessionType}) already fulfilled — ignoring redelivery`);
          return Response.json({ received: true, duplicate: true });
        }
      }

      // The ledger covers the flows that leave no record of their own (organization
      // membership, featuring) and closes the window between two deliveries of the
      // same event: a delivery still running is skipped, an abandoned one is retried.
      const priorRows = await base44.asServiceRole.entities.StripeFulfillment.filter({ session_id: session.id }, '-created_date', 1);
      const prior = priorRows[0];
      if (prior) {
        const ageMs = Date.now() - new Date(prior.updated_date || prior.created_date).getTime();
        if (prior.status === 'completed' || ageMs < 5 * 60 * 1000) {
          console.log(`Session ${session.id} already handled (${prior.status}) — ignoring redelivery`);
          return Response.json({ received: true, duplicate: true });
        }
      }
      const fulfillment = prior || await base44.asServiceRole.entities.StripeFulfillment.create({
        session_id: session.id,
        session_type: sessionType,
        status: 'processing',
        amount_total: session.amount_total || 0,
        buyer_email: customerEmail || '',
      });

      // There is no unique index on this platform, so two deliveries arriving together
      // can both miss the read above. Re-reading after the write makes the later of the
      // two back off, leaving one fulfillment.
      if (!prior) {
        const claims = await base44.asServiceRole.entities.StripeFulfillment.filter({ session_id: session.id }, '-created_date', 5);
        if (claims.length > 1 && claims[0].id !== fulfillment.id) {
          console.log(`Session ${session.id} claimed by a concurrent delivery — ignoring this one`);
          return Response.json({ received: true, duplicate: true });
        }
      }

      waitUntil(alertAdmins(base44, {
        kind: 'payment',
        title: `Payment received: $${((session.amount_total || 0) / 100).toFixed(2)}`,
        body: session.customer_details?.email || session.customer_email || '',
        external_id: `stripe:${session.id}`,
      }));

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
        
        const co = CO_BENEFITS[tier];
        if (!co || !MEMBERSHIP_TIERS[tier]) {
          throw new Error(`Unknown organization membership tier: ${tier}`);
        }
        const tierDef = MEMBERSHIP_TIERS[tier];
        const now = new Date();
        const membershipExpires = new Date(now);
        membershipExpires.setFullYear(membershipExpires.getFullYear() + 1);

        const cur = await base44.asServiceRole.entities.Organization.get(org_id).catch(() => null);
        const patch = buildMembershipPatch({
          existingModules: Array.isArray(cur?.modules) ? cur.modules : [],
          tier,
          membershipStartedAt: now.toISOString(),
          membershipExpiresAt: membershipExpires.toISOString(),
          syncDays: co.syncDays,
          activeLimit: co.activeLimit,
          nominations: co.nominations,
          booths: co.booths,
          discount: co.discount,
          stripeCustomerId: session.customer,
          stripeSubscriptionId: session.subscription,
        });
        await base44.asServiceRole.entities.Organization.update(org_id, patch);
        console.log(`Org ${org_id} upgraded to ${tier}; modules: ${tierDef.modules.join(', ')}`);
        const tierLabel = tier.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
        const fairUseLabel = tierDef.fair_use_posts === null ? 'Unlimited' : String(tierDef.fair_use_posts);
        await sendReceipt(customerEmail, `Payment Receipt: GAIN Power ${tierLabel}`, `GAIN Power ${tierLabel} — Annual Membership`, session.amount_total, session.id, [{ label: 'Plan', value: tierLabel }, { label: 'Billing', value: 'Annual' }, { label: 'Fair-use posts', value: fairUseLabel }, { label: 'Modules', value: tierDef.modules.join(', ') }], `Thank you for becoming a GAIN Power ${tierLabel}. Your annual benefits are now active.`);
        waitUntil((async () => {
          try {
            const identity = await resolveIdentity(base44, customerEmail);
            await syncToHub(base44, { action_type: "became_member", source_record_id: org_id, entity_name: "Organization", email: customerEmail, person_name: identity.person_name, gain_id: identity.gain_id, event_name: tier, action_detail: tier, amount: session.amount_total ? session.amount_total / 100 : null, payload: { org_id, tier, billing_cycle: 'annual' } });
          } catch (e) { console.error("hub sync became_member error", e?.message || e); }
        })());
        waitUntil((async () => {
          try {
            if (Array.isArray(patch.modules) && patch.modules.includes("ats")) {
              const atsOrg = await base44.asServiceRole.entities.Organization.get(org_id).catch(() => null);
              if (atsOrg) {
                const r = await provisionAtsCompany(base44, atsOrg, { status: "active" });
                console.log(`ATS provision (checkout) for org ${org_id}:`, JSON.stringify(r));
              }
            }
          } catch (e) { console.error("ATS provision checkout error", e?.message || e); }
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
          // Featuring no longer extends a job's 30-day hard stop.
          await base44.asServiceRole.entities.Job.update(job_id, { featured: true });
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

      await base44.asServiceRole.entities.StripeFulfillment.update(fulfillment.id, {
        status: 'completed',
        detail: sessionType,
      });
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error.message);
    return Response.json({ error: error.message }, { status: 400 });
  }
});