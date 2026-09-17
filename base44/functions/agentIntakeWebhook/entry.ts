import { createClientFromRequest } from "npm:@base44/sdk";

const encoder = new TextEncoder();
const ALLOWED_SOURCE_TYPES = new Set(["otter", "gmail", "manual", "form", "base44", "airtable", "slack", "calendar", "web", "other"]);
const ALLOWED_CLASSIFICATIONS = new Set(["meeting", "voice_note", "brainstorm", "dictation", "client_call", "internal_meeting", "personal", "other"]);
const ALLOWED_SENSITIVITY = new Set(["standard", "restricted", "client_confidential", "personal"]);
const ALLOWED_WORKSPACES = new Set(["gainpower", "democracy_university", "rootscamp", "powerful_idea_awards"]);

function secretsMatch(provided: string, expected: string) {
  const a = encoder.encode(provided);
  const b = encoder.encode(expected);
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i += 1) mismatch |= a[i] ^ b[i];
  return mismatch === 0;
}

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function stringList(value: unknown, maxItems = 50, maxLength = 300) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((v) => typeof v === "string")
    .map((v) => v.trim().slice(0, maxLength))
    .filter(Boolean)
    .slice(0, maxItems);
}

async function authorized(req: Request, base44: any) {
  const expected = ""; // external intake authenticates as an admin session
  const supplied = req.headers.get("x-gain-agent-key") || "";
  if (expected && supplied && secretsMatch(supplied, expected)) return true;
  try {
    const user = await base44.auth.me();
    return user?.role === "admin";
  } catch (_) {
    return false;
  }
}

Deno.serve(async (req) => {
  if (req.method !== "POST") {
    return Response.json({ error: "method_not_allowed" }, { status: 405 });
  }

  const contentLength = Number(req.headers.get("content-length") || 0);
  if (contentLength > 350_000) {
    return Response.json({ error: "payload_too_large" }, { status: 413 });
  }

  const base44 = createClientFromRequest(req);
  if (!(await authorized(req, base44))) {
    return Response.json({ error: "forbidden" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const sourceType = ALLOWED_SOURCE_TYPES.has(body?.source_type) ? body.source_type : "other";
    const externalId = text(body?.external_id, 500);
    const title = text(body?.title, 500);
    if (!title) return Response.json({ error: "title_required" }, { status: 400 });

    if (externalId) {
      const matches = await base44.asServiceRole.entities.AgentSourceRecord.filter({
        source_type: sourceType,
        external_id: externalId,
      }, "-created_date", 1);
      if (matches?.length) {
        return Response.json({ success: true, duplicate: true, source_id: matches[0].id });
      }
    }

    const classification = ALLOWED_CLASSIFICATIONS.has(body?.classification) ? body.classification : "other";
    const sensitivity = ALLOWED_SENSITIVITY.has(body?.sensitivity) ? body.sensitivity : "restricted";
    const workspaceHints = stringList(body?.workspace_hints, 10, 80).filter((w) => ALLOWED_WORKSPACES.has(w));
    const participants = stringList(body?.participants, 100, 300);

    const source = await base44.asServiceRole.entities.AgentSourceRecord.create({
      source_type: sourceType,
      external_id: externalId || undefined,
      external_url: text(body?.external_url, 2000) || undefined,
      title,
      occurred_at: text(body?.occurred_at, 80) || undefined,
      participants,
      workspace_hints: workspaceHints,
      source_summary: text(body?.source_summary, 20_000),
      content_excerpt: text(body?.content_excerpt, 100_000),
      classification,
      sensitivity,
      ingest_status: "new",
      metadata: typeof body?.metadata === "object" && body.metadata !== null ? body.metadata : {},
      ingested_by: text(body?.ingested_by, 200) || "agentIntakeWebhook",
    });

    let processing = null;
    if (body?.process_now !== false) {
      try {
        processing = await base44.asServiceRole.functions.invoke("processAgentSource", {
          source_id: source.id,
          system_key: req.headers.get("x-gain-agent-key") || undefined,
          trigger: "agentIntakeWebhook",
        });
      } catch (processingError) {
        console.error("agentIntakeWebhook processing error", processingError);
        await base44.asServiceRole.entities.AgentSourceRecord.update(source.id, { ingest_status: "error" });
      }
    }

    return Response.json({
      success: true,
      duplicate: false,
      source_id: source.id,
      ingest_status: processing ? "processed_or_review" : "new",
      processing,
    });
  } catch (error) {
    console.error("agentIntakeWebhook error", error);
    return Response.json({ error: "intake_failed" }, { status: 500 });
  }
});