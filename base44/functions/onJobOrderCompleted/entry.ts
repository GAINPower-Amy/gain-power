import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

import { requireAdminAutomation } from '../../shared/automationAuth.ts';
import { creatorEmail } from '../../shared/creatorContact.ts';
Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);
        if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
        const { event, data, old_data } = await req.json();
        const orderId = event?.entity_id || data?.id;
        if (!orderId) return Response.json({ skipped: true, reason: 'missing_order_id' });

        const order = await base44.asServiceRole.entities.JobOrder.get(orderId).catch(() => null);
        if (!order || order.status !== 'completed') return Response.json({ skipped: true });
        if (event?.type === 'update' && old_data?.status === 'completed') return Response.json({ skipped: true });
        if (order.product_title !== '30-Day Job Posting') return Response.json({ skipped: true });

        // Check how many completed orders the org has for this product
        const completedOrders = await base44.asServiceRole.entities.JobOrder.filter({
            org_id: order.org_id,
            product_title: '30-Day Job Posting',
            status: 'completed'
        });

        // Trigger if it's exactly their 2nd completed order
        if (completedOrders.length === 2) {
            const org = await base44.asServiceRole.entities.Organization.get(order.org_id);
            if (!org) return Response.json({ error: "org not found" });
            
            // Unguessable reward code (not derived from the public org id) so a
            // third party can't compute a legitimate org's reward and redeem it
            // first. earned_org_id scopes redemption to the earning org.
            const code = `JOBFREE-${crypto.randomUUID().replace(/-/g, '').slice(0, 10).toUpperCase()}`;
            
            const existing = await base44.asServiceRole.entities.Coupon.filter({ code });
            if (existing.length === 0) {
                await base44.asServiceRole.entities.Coupon.create({
                    code,
                    discount_type: "free",
                    discount_value: 0,
                    applies_to: "all",
                    max_uses: 1,
                    current_uses: 0,
                    status: "active",
                    description: "Buy 2 Get 1 Free — complimentary base job post",
                    earned_org_id: order.org_id
                });

                await base44.asServiceRole.entities.JobOrder.update(order.id, { coupon_code: code });

                // Try to find the org owner's email
                const emailToNotify = (await creatorEmail(base44, org)) || org.contact_email;
                if (emailToNotify) {
                    await base44.asServiceRole.entities.Notification.create({
                        user_email: emailToNotify,
                        type: "org_event",
                        title: "You've earned a free job post!",
                        message: `Thanks for posting with GAIN Power! You've earned a complimentary 30-Day Job Posting. Use code ${code} at checkout.`,
                        is_read: false
                    });
                }
            }
        }

        return Response.json({ success: true });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});