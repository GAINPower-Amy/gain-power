import { createClientFromRequest } from "npm:@base44/sdk@0.8.44";
import { dispatchSync } from "../../shared/gainSync.ts";

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== "admin") {
      return Response.json({ error: "Administrator access required" }, { status: 403 });
    }
    const body = await req.json().catch(() => ({}));
    const limit = Math.min(Number(body.limit) || 100, 200);

    const tasks = [
      { label: "memberships", entity: "MembershipRecord", action: "became_member" },
      { label: "jobs", entity: "Job", action: "posted_job", filter: { status: "published" } },
      { label: "nominations", entity: "AwardNomination", action: "nominated" },
      { label: "winners", entity: "AwardWinner", action: "won_award" },
      { label: "rsvps", entity: "EventRSVP", action: "registered" }
    ];

    const categories = {};
    let total = 0;
    let hasMore = false;
    for (const t of tasks) {
      const records = await base44.asServiceRole.entities[t.entity].filter(t.filter || {}, "-created_date", limit + 1);
      const batch = records.slice(0, limit);
      for (const r of batch) {
        try {
          await dispatchSync(base44, t.action, t.entity, r.id, true);
          total++;
        } catch (e) {
          console.error("backfill item error", t.label, e?.message || e);
        }
      }
      categories[t.label] = batch.length;
      if (records.length > limit) hasMore = true;
    }
    return Response.json({ status: "complete", categories, total, hasMore });
  } catch (error) {
    console.error("hubBackfill error", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}