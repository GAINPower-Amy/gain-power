import { createClientFromRequest } from 'npm:@base44/sdk@0.8.26';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const { data } = await req.json();

    if (data.nominee_email && data.placement === "winner") {
      // Create notification
      await base44.asServiceRole.entities.Notification.create({
        user_email: data.nominee_email,
        type: "award",
        title: "You won a Powerful IDEA Award!",
        message: "You won a Powerful IDEA Award! Congratulations.",
        link: "/AwardWinners"
      });

      // Award badge
      const badges = await base44.asServiceRole.entities.Badge.filter({ user_email: data.nominee_email, badge_name: "IDEA Award Winner" });
      if (badges.length === 0) {
        await base44.asServiceRole.entities.Badge.create({
          user_email: data.nominee_email,
          badge_name: "IDEA Award Winner",
          badge_icon: "🏆",
          category: "skill_achievement",
          description: "Winner of a Powerful IDEA Award."
        });
      }
    }

    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});