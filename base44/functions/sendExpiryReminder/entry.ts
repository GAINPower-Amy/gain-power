import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';
import { escapeHtml } from '../../shared/security.ts';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const systemKey = null; // scheduled runs authenticate as an admin session
    const suppliedKey = req.headers.get('x-gain-system-key');
    let user = null;
    try { user = await base44.auth.me(); } catch (_) {}
    const isAdmin = user?.role === 'admin';
    const isSystem = !!systemKey && suppliedKey === systemKey;
    if (!isAdmin && !isSystem) {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    // Find JobOrders expiring in 3 days
    const now = new Date();
    const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);

    const allOrders = await base44.asServiceRole.entities.JobOrder.filter({ status: 'completed' });

    const expiringSoon = allOrders.filter(order => {
      if (!order.expires_at) return false;
      const expiryDate = new Date(order.expires_at);
      // Check if expires between now and 3 days from now, with a 1-hour window to avoid duplicates
      return expiryDate > now && expiryDate <= threeDaysFromNow && expiryDate > new Date(now.getTime() - 60 * 60 * 1000);
    });

    for (const order of expiringSoon) {
      // Get organization details
      const orgs = await base44.asServiceRole.entities.Organization.filter({ id: order.org_id });
      const org = orgs[0];

      if (!org || !org.contact_email) continue;

      const expiryDate = new Date(order.expires_at);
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
    .alert { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 4px; }
    .cta { background: #000; color: #fff; padding: 12px 24px; border-radius: 4px; text-decoration: none; display: inline-block; margin-top: 15px; }
    .footer { color: #666; font-size: 12px; margin-top: 30px; }
  </style>
</head>
<body>
  <div class="container">
    <h2>Job Posting Expiring Soon</h2>
    
    <p>Hi ${escapeHtml(org.org_name)},</p>
    
    <div class="alert">
      <strong>⚠️ Your job posting expires in 3 days</strong>
      <p style="margin: 8px 0 0 0;">Expires: <strong>${formattedDate}</strong></p>
    </div>
    
    <p>Your job posting for the GAIN Power community will expire on ${formattedDate}. If you'd like to keep this posting visible, you can renew it now.</p>
    
    <a href="https://gainpower.org/OrgJobDashboard?org_id=${order.org_id}" class="cta">Renew Your Posting</a>
    
    <p style="margin-top: 30px;">Keep your posting active to continue reaching pro-democracy professionals in our network.</p>
    
    <div class="footer">
      <p>Questions? Contact us at support@gainpower.org</p>
      <p>&copy; 2026 GAIN Power. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
      `;

      // Send reminder email
      await base44.asServiceRole.integrations.Core.SendEmail({
        to: org.contact_email,
        subject: 'Your Job Posting Expires in 3 Days',
        body: emailBody,
        from_name: 'GAIN Power',
      });
    }

    return Response.json({
      success: true,
      reminders_sent: expiringSoon.length,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});