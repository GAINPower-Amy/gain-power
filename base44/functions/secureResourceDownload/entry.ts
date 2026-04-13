import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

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
    if (!isCreator) {
        const purchases = await base44.asServiceRole.entities.DigitalResourcePurchase.filter({
            resource_id: resource_id,
            buyer_email: user.email,
            status: "completed"
        });
        hasPurchased = purchases.length > 0;
    }

    if (!isCreator && !hasPurchased) {
        return Response.json({ error: 'Forbidden: You have not purchased this resource' }, { status: 403 });
    }

    if (!resource.file_url) {
        return Response.json({ error: 'No file associated with this resource' }, { status: 400 });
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