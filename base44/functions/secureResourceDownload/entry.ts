import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import Stripe from 'npm:stripe@17.4.0';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) {
      return Response.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { resource_id } = await req.json();
    if (!resource_id) {
      return Response.json({ error: 'resource_id is required' }, { status: 400 });
    }

    const resource = await base44.asServiceRole.entities.DigitalResource.get(resource_id);
    if (!resource) {
      return Response.json({ error: 'Resource not found' }, { status: 404 });
    }

    const isCreator = resource.creator_email === user.email;

    let hasPurchased = false;
    let purchases: any[] = [];
    if (!isCreator) {
        purchases = await base44.asServiceRole.entities.DigitalResourcePurchase.filter({
            resource_id: resource_id,
            buyer_email: user.email,
            status: "completed"
        });
        hasPurchased = purchases.length > 0;
    }

    if (!isCreator && !hasPurchased) {
        return Response.json({ error: 'Forbidden: You have not purchased this resource' }, { status: 403 });
    }

    // A purchase row is user-creatable, so its existence proves nothing for a paid
    // resource. Only a Stripe-verified session (recorded by the webhook) entitles
    // the buyer; the session must be paid and belong to this resource + buyer.
    if (!isCreator && Number(resource.price) > 0) {
        const sessionId = purchases.map((p) => p.stripe_session_id).find(Boolean);
        if (!sessionId) {
            return Response.json({ error: 'Forbidden: payment could not be verified' }, { status: 403 });
        }
        try {
            const stripe = new Stripe(Deno.env.get('STRIPE_SECRET_KEY'));
            const session = await stripe.checkout.sessions.retrieve(sessionId);
            const sessionBuyer = String(session.customer_details?.email || session.metadata?.buyer_email || '').toLowerCase();
            const verified =
                session.payment_status === 'paid' &&
                String(session.metadata?.resource_id || '') === String(resource_id) &&
                (!sessionBuyer || sessionBuyer === String(user.email || '').toLowerCase());
            if (!verified) {
                return Response.json({ error: 'Forbidden: payment could not be verified' }, { status: 403 });
            }
        } catch (verifyError) {
            console.error('secureResourceDownload verify error:', verifyError?.message || verifyError);
            return Response.json({ error: 'Forbidden: payment could not be verified' }, { status: 403 });
        }
    }

    if (!resource.file_url) {
        return Response.json({ error: 'No file associated with this resource' }, { status: 400 });
    }

    // Public files (https URLs) never need signing; only mint a signed URL for
    // genuine private URIs.
    const fileUri = String(resource.file_url);
    const isPrivate = fileUri.includes('private/');
    if (isPrivate) {
      // The file_url is set by the resource creator. A creator could otherwise
      // point it at another member's private file and distribute signed access
      // to buyers. Authorize via the ownership ledger: the private file must
      // have been uploaded by the resource's own creator.
      const owners = await base44.asServiceRole.entities.PrivateFileOwner.filter({ file_uri: fileUri });
      const creatorEmail = String(resource.creator_email || '').toLowerCase();
      const creatorOwns = (owners || []).some((o) => String(o.owner_email || '').toLowerCase() === creatorEmail);
      if (!creatorOwns) {
        return Response.json({ error: 'File ownership could not be verified' }, { status: 403 });
      }
    }
    if (!isPrivate) {
        return Response.json({ signed_url: resource.file_url });
    }

    try {
        const { signed_url } = await base44.asServiceRole.integrations.Core.CreateFileSignedUrl({ file_uri: resource.file_url });
        return Response.json({ signed_url });
    } catch (integrationError) {
        // Fallback for public files or errors
        return Response.json({ signed_url: resource.file_url });
    }

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});