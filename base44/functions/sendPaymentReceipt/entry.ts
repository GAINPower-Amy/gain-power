import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

import { requireAdminAutomation } from '../../shared/automationAuth.ts';
import { escapeHtml } from '../../shared/security.ts';
Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });
    const { event, data } = await req.json();

    // Only process real completed JobOrders; never trust caller-supplied order fields.
    const orderId = event?.entity_id || data?.id;
    if (event?.type !== 'create' || !orderId) {
      return Response.json({ success: true, skipped: true });
    }
    const jobOrder = await base44.asServiceRole.entities.JobOrder.get(orderId).catch(() => null);
    if (!jobOrder || jobOrder.status !== 'completed' || jobOrder.receipt_sent_at) {
      return Response.json({ success: true, skipped: true });
    }

    // Get the organization details
    const orgs = await base44.asServiceRole.entities.Organization.filter({ id: jobOrder.org_id });
    const org = orgs[0];

    if (!org || !org.contact_email) {
      return Response.json({ error: 'Organization email not found' }, { status: 400 });
    }

    // Calculate expiry date
    const expiryDate = new Date(jobOrder.expires_at);
    const formattedDate = expiryDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const emailBody = `
<!DOCTYPE html>
<html>
<head>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: #000; color: #fff; padding: 20px; border-radius: 8px 8px 0 0; }
    .content { border: 1px solid #ddd; border-top: none; padding: 30px; }
    .receipt-item { display: flex; justify-content: space-between; margin: 15px 0; }
    .total { border-top: 2px solid #ddd; padding-top: 15px; margin-top: 20px; font-weight: bold; font-size: 18px; }
    .footer { color: #666; font-size: 12px; margin-top: 30px; }
    .cta { background: #000; color: #fff; padding: 12px 24px; border-radius: 4px; text-decoration: none; display: inline-block; margin-top: 20px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1 style="margin: 0;">Payment Receipt</h1>
      <p style="margin: 5px 0 0 0; font-size: 14px; opacity: 0.9;">GAIN Power Job Posting</p>
    </div>
    
    <div class="content">
      <p>Hi ${escapeHtml(org.org_name)},</p>
      
      <p>Thank you for your payment! Your job posting is now live on GAIN Power.</p>
      
      <div style="background: #f5f5f5; padding: 20px; border-radius: 6px; margin: 20px 0;">
        <div class="receipt-item">
          <span><strong>Package:</strong></span>
          <span>${escapeHtml(jobOrder.product_title)}</span>
        </div>
        <div class="receipt-item">
          <span><strong>Amount Paid:</strong></span>
          <span>$${(jobOrder.amount_cents / 100).toFixed(2)}</span>
        </div>
        <div class="receipt-item">
          <span><strong>Posting Expires:</strong></span>
          <span>${formattedDate}</span>
        </div>
        <div class="receipt-item">
          <span><strong>Transaction ID:</strong></span>
          <span style="font-family: monospace; font-size: 12px;">${jobOrder.stripe_session_id}</span>
        </div>
        <div class="total" style="display: flex; justify-content: space-between;">
          <span>Total</span>
          <span>$${(jobOrder.amount_cents / 100).toFixed(2)}</span>
        </div>
      </div>
      
      <p>Your job posting is now visible to our community of pro-democracy professionals. You can manage your postings anytime from your organization dashboard.</p>
      
      <a href="https://gainpower.org/OrgJobDashboard?org_id=${jobOrder.org_id}" class="cta">View Your Postings</a>
      
      <div class="footer">
        <p>Questions? Contact us at support@gainpower.org</p>
        <p>&copy; 2026 GAIN Power. All rights reserved.</p>
      </div>
    </div>
  </div>
</body>
</html>
    `;

    // Re-read immediately before sending so replays/races cannot send duplicate receipts.
    const latestOrder = await base44.asServiceRole.entities.JobOrder.get(jobOrder.id).catch(() => null);
    if (!latestOrder || latestOrder.status !== 'completed' || latestOrder.receipt_sent_at) {
      return Response.json({ success: true, skipped: true });
    }

    await base44.asServiceRole.integrations.Core.SendEmail({
      to: org.contact_email,
      subject: `Payment Received: ${jobOrder.product_title} Job Posting`,
      body: emailBody,
      from_name: 'GAIN Power',
    });
    await base44.asServiceRole.entities.JobOrder.update(jobOrder.id, {
      receipt_sent_at: new Date().toISOString()
    });

    return Response.json({ success: true, email_sent: org.contact_email });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});