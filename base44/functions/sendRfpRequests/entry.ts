import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { sendVendorInvites } from '../../shared/rfpInvites.ts';

// Staff-only resend of an approved RFP's vendor invitations. The first send happens
// when staff approve the RFP (reviewRfp); posters can no longer trigger these emails.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Vendor invitations go out once GAIN Power approves the RFP.' }, { status: 403 });

    const { rfp_id } = await req.json().catch(() => ({}));
    const rfp = rfp_id ? await base44.asServiceRole.entities.RFP.get(String(rfp_id)).catch(() => null) : null;
    if (!rfp) return Response.json({ error: 'RFP not found' }, { status: 404 });
    if (rfp.status !== 'active') return Response.json({ error: 'Only an approved RFP can send invitations' }, { status: 409 });

    return Response.json({ success: true, sent: await sendVendorInvites(base44, rfp) });
  } catch (error) {
    console.error('sendRfpRequests error', error?.message);
    return Response.json({ error: 'Unable to send invitations' }, { status: 500 });
  }
}
