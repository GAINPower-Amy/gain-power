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
    const { action_type, source_record_id, entity_name, is_backfill } = body;
    if (!action_type || !source_record_id || !entity_name) {
      return Response.json({ error: "action_type, source_record_id, entity_name required" }, { status: 400 });
    }
    await dispatchSync(base44, action_type, entity_name, source_record_id, !!is_backfill);
    return Response.json({ status: "dispatched", action_type, source_record_id });
  } catch (error) {
    console.error("hubSync error", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}