import { createClientFromRequest } from 'npm:@base44/sdk@0.8.26';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { data } = await req.json();

    if (data.nominee_email) {
      await base44.asServiceRole.entities.Notification.create({
        user_email: data.nominee_email,
        type: "award",
        title: "You've been nominated!",
        message: "You've been nominated for a Powerful IDEA Award!",
        link: "/Awards"
      });
    }

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});