import { createClientFromRequest } from "npm:@base44/sdk";

const encoder = new TextEncoder();
const WORKSPACES = ["gainpower", "democracy_university", "rootscamp", "powerful_idea_awards"];
const KINDS = ["task", "decision", "idea", "commitment", "person", "organization", "opportunity", "question", "resource", "product_feature", "risk", "lesson", "content_idea", "follow_up", "relationship_note"];
const PRIORITIES = ["low", "medium", "high", "urgent"];
const ACTIONS = ["none", "todo", "in_progress", "waiting", "done"];

function secretsMatch(provided: string, expected: string) {
  const a = encoder.encode(provided);
  const b = encoder.encode(expected);
  if (a.length !== b.length) return false;
  let mismatch = 0;
  for (let i = 0; i < a.length; i += 1) mismatch |= a[i] ^ b[i];
  return mismatch === 0;
}

function clean(value: unknown, max = 4000) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

function listStrings(value: unknown, allowed?: string[]) {
  if (!Array.isArray(value)) return [];
  const values = value.filter((v) => typeof v === "string").map((v) => v.trim()).filter(Boolean);
  return allowed ? values.filter((v) => allowed.includes(v)) : values;
}

async function authorized(req: Request, base44: any, body: any) {
  const expected = ""; // external intake authenticates as an admin session
  const supplied = clean(body?.system_key, 1000) || req.headers.get("x-gain-agent-key") || "";
  if (expected && supplied && secretsMatch(supplied, expected)) return true;
  try {
    const user = await base44.auth.me();
    return user?.role === "admin";
  } catch (_) {
    return false;
  }
}

Deno.serve(async (req) => {
  if (req.method !== "POST") return Response.json({ error: "method_not_allowed" }, { status: 405 });
  const base44 = createClientFromRequest(req);

  try {
    const body = await req.json();
    if (!(await authorized(req, base44, body))) return Response.json({ error: "forbidden" }, { status: 403 });

    const sourceId = clean(body?.source_id, 200);
    const force = body?.force === true;
    if (!sourceId) return Response.json({ error: "source_id_required" }, { status: 400 });

    const source = await base44.asServiceRole.entities.AgentSourceRecord.get(sourceId);
    if (!source) return Response.json({ error: "source_not_found" }, { status: 404 });

    const existing = await base44.asServiceRole.entities.IntelligenceItem.filter({ source_record_id: sourceId }, "-created_date", 100);
    if (!force && (source.ingest_status === "processed" || existing.length > 0)) {
      return Response.json({ success: true, duplicate: true, source_id: sourceId, existing_items: existing.length });
    }

    const run = await base44.asServiceRole.entities.AgentRun.create({
      agent_key: "conversation_intelligence_router",
      source_record_id: sourceId,
      status: "running",
      started_at: new Date().toISOString(),
      items_created: 0,
      review_required_count: 0,
      metadata: { trigger: clean(body?.trigger, 100) || "processAgentSource" },
    });

    if (source.sensitivity === "personal" || source.classification === "personal") {
      await base44.asServiceRole.entities.AgentSourceRecord.update(sourceId, {
        ingest_status: "ignored",
        processed_at: new Date().toISOString(),
      });
      await base44.asServiceRole.entities.AgentRun.update(run.id, {
        status: "completed",
        completed_at: new Date().toISOString(),
        summary: "Personal source ignored. No institutional intelligence created.",
      });
      return Response.json({ success: true, ignored: true, reason: "personal_source", source_id: sourceId });
    }

    if (source.sensitivity === "client_confidential" || source.classification === "client_call") {
      await base44.asServiceRole.entities.AgentSourceRecord.update(sourceId, { ingest_status: "review" });
      await base44.asServiceRole.entities.AgentRun.update(run.id, {
        status: "completed",
        completed_at: new Date().toISOString(),
        summary: "Client-confidential source held for explicit client-workspace review. No cross-project intelligence created.",
      });
      return Response.json({ success: true, held_for_review: true, reason: "client_isolation", source_id: sourceId });
    }

    const sourceText = [
      `Title: ${clean(source.title, 1000)}`,
      `Participants: ${(source.participants || []).slice(0, 30).join(", ")}`,
      `Existing classification: ${source.classification || "other"}`,
      `Workspace hints: ${(source.workspace_hints || []).join(", ")}`,
      `Summary: ${clean(source.source_summary, 12000)}`,
      `Excerpt: ${clean(source.content_excerpt, 12000)}`,
    ].join("\n\n");

    const triage = await base44.asServiceRole.integrations.Core.InvokeLLM({
      model: "automatic",
      prompt: `You are the intake privacy and routing gate for GAIN Power's internal agent system. Classify this source before any detailed extraction.\n\nAllowed workspaces: gainpower, democracy_university, rootscamp, powerful_idea_awards.\n\nRules:\n- Personal/private household, family, health, passwords, property access, travel logistics, or unrelated social material is NOT work-related and must not enter institutional memory.\n- Client-confidential political/consulting material must be held for a dedicated client workspace; do not route it to the four shared workspaces.\n- Democracy.University is nonpartisan education. Do not route partisan campaign strategy there unless the source itself is clearly about transferable educational learning and no client-confidential material is involved.\n- Multiple shared workspaces are allowed when clearly justified.\n- When uncertain, choose needs_human_review=true rather than guessing.\n\nSOURCE\n${sourceText}`,
      response_json_schema: {
        type: "object",
        properties: {
          work_related: { type: "boolean" },
          classification: { type: "string", enum: ["meeting", "voice_note", "brainstorm", "dictation", "client_call", "internal_meeting", "personal", "other"] },
          sensitivity: { type: "string", enum: ["standard", "restricted", "client_confidential", "personal"] },
          workspace_keys: { type: "array", items: { type: "string", enum: WORKSPACES } },
          needs_human_review: { type: "boolean" },
          reason: { type: "string" }
        },
        required: ["work_related", "classification", "sensitivity", "workspace_keys", "needs_human_review", "reason"]
      }
    });

    const triageClass = clean(triage?.classification, 100) || source.classification || "other";
    const triageSensitivity = clean(triage?.sensitivity, 100) || source.sensitivity || "restricted";
    const triageWorkspaces = listStrings(triage?.workspace_keys, WORKSPACES);

    if (!triage?.work_related || triageClass === "personal" || triageSensitivity === "personal") {
      await base44.asServiceRole.entities.AgentSourceRecord.update(sourceId, {
        classification: "personal",
        sensitivity: "personal",
        ingest_status: "ignored",
        processed_at: new Date().toISOString(),
      });
      await base44.asServiceRole.entities.AgentRun.update(run.id, {
        status: "completed",
        completed_at: new Date().toISOString(),
        summary: `Source classified as personal/non-work and ignored. ${clean(triage?.reason, 1000)}`,
      });
      return Response.json({ success: true, ignored: true, reason: "triage_personal", source_id: sourceId });
    }

    if (triageClass === "client_call" || triageSensitivity === "client_confidential") {
      await base44.asServiceRole.entities.AgentSourceRecord.update(sourceId, {
        classification: triageClass,
        sensitivity: "client_confidential",
        ingest_status: "review",
      });
      await base44.asServiceRole.entities.AgentRun.update(run.id, {
        status: "completed",
        completed_at: new Date().toISOString(),
        summary: `Source classified as client-confidential and held for client-workspace review. ${clean(triage?.reason, 1000)}`,
      });
      return Response.json({ success: true, held_for_review: true, reason: "triage_client_confidential", source_id: sourceId });
    }

    if (triageWorkspaces.length === 0 || triage?.needs_human_review) {
      await base44.asServiceRole.entities.AgentSourceRecord.update(sourceId, {
        classification: triageClass,
        sensitivity: triageSensitivity === "standard" ? "restricted" : triageSensitivity,
        workspace_hints: triageWorkspaces,
        ingest_status: "review",
      });
      await base44.asServiceRole.entities.AgentRun.update(run.id, {
        status: "completed",
        completed_at: new Date().toISOString(),
        summary: `Routing uncertain; source held for human review. ${clean(triage?.reason, 1000)}`,
      });
      return Response.json({ success: true, held_for_review: true, reason: "routing_uncertain", source_id: sourceId, workspace_keys: triageWorkspaces });
    }

    const extraction = await base44.asServiceRole.integrations.Core.InvokeLLM({
      model: "automatic",
      prompt: `You are the Conversation Intelligence Router for GAIN Power's internal operating system. Extract only durable, actionable intelligence from this already-approved work source.\n\nAllowed workspaces: ${triageWorkspaces.join(", ")}. Do not invent or add other workspaces.\n\nExtract these kinds when present: task, decision, idea, commitment, person, organization, opportunity, question, resource, product_feature, risk, lesson, content_idea, follow_up, relationship_note.\n\nCritical rules:\n- Otter/action-item summaries may contain duplicates. Deduplicate near-identical items within this source.\n- Do not turn brainstorms into commitments.\n- Do not invent due dates, owners, decisions, or facts.\n- Existing organization records are NEVER automatically approved or verified from a conversation.\n- Preserve human review: every created item will start needs_review.\n- For Democracy.University, include only nonpartisan educational/training/resource work.\n- Prefer 3-12 high-value items, maximum 20.\n- Keep titles concise and details evidence-grounded.\n\nSOURCE\n${sourceText}`,
      response_json_schema: {
        type: "object",
        properties: {
          items: {
            type: "array",
            maxItems: 20,
            items: {
              type: "object",
              properties: {
                kind: { type: "string", enum: KINDS },
                title: { type: "string" },
                detail: { type: "string" },
                workspace_keys: { type: "array", items: { type: "string", enum: WORKSPACES } },
                primary_workspace_key: { type: "string", enum: WORKSPACES },
                subject_name: { type: "string" },
                owner_name: { type: "string" },
                due_date: { type: "string" },
                priority: { type: "string", enum: PRIORITIES },
                confidence: { type: "number" },
                action_status: { type: "string", enum: ACTIONS },
                proposed_action: { type: "string" }
              },
              required: ["kind", "title", "detail", "workspace_keys", "primary_workspace_key", "priority", "confidence", "action_status"]
            }
          }
        },
        required: ["items"]
      }
    });

    const rawItems = Array.isArray(extraction?.items) ? extraction.items.slice(0, 20) : [];
    const seen = new Set<string>();
    const created: any[] = [];

    for (const raw of rawItems) {
      const title = clean(raw?.title, 500);
      const kind = KINDS.includes(raw?.kind) ? raw.kind : "idea";
      const primary = WORKSPACES.includes(raw?.primary_workspace_key) && triageWorkspaces.includes(raw.primary_workspace_key)
        ? raw.primary_workspace_key
        : triageWorkspaces[0];
      const workspaces = listStrings(raw?.workspace_keys, WORKSPACES).filter((w) => triageWorkspaces.includes(w));
      if (!workspaces.includes(primary)) workspaces.unshift(primary);
      if (!title || !primary) continue;

      const fingerprint = `${kind}|${primary}|${title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()}`;
      if (seen.has(fingerprint)) continue;
      seen.add(fingerprint);

      const duplicateMatches = await base44.asServiceRole.entities.IntelligenceItem.filter({
        kind,
        primary_workspace_key: primary,
        title,
      }, "-created_date", 1);
      const duplicateId = duplicateMatches?.[0]?.id || undefined;

      const item = await base44.asServiceRole.entities.IntelligenceItem.create({
        source_record_id: sourceId,
        kind,
        title,
        detail: clean(raw?.detail, 8000),
        workspace_keys: workspaces,
        primary_workspace_key: primary,
        agent_key: "conversation_intelligence_router",
        subject_name: clean(raw?.subject_name, 500) || undefined,
        owner_name: clean(raw?.owner_name, 500) || undefined,
        due_date: /^\d{4}-\d{2}-\d{2}/.test(clean(raw?.due_date, 80)) ? clean(raw.due_date, 80) : undefined,
        priority: PRIORITIES.includes(raw?.priority) ? raw.priority : "medium",
        confidence: Math.max(0, Math.min(1, Number(raw?.confidence) || 0.5)),
        review_status: "needs_review",
        action_status: ACTIONS.includes(raw?.action_status) ? raw.action_status : "none",
        duplicate_of_id: duplicateId,
        proposed_action: clean(raw?.proposed_action, 4000) || undefined,
        sensitivity: triageSensitivity === "standard" ? "restricted" : triageSensitivity,
        external_refs: source.external_id ? { source_type: source.source_type, external_id: source.external_id, external_url: source.external_url } : {},
      });
      created.push(item);
    }

    await base44.asServiceRole.entities.AgentSourceRecord.update(sourceId, {
      classification: triageClass,
      sensitivity: triageSensitivity === "standard" ? "restricted" : triageSensitivity,
      workspace_hints: triageWorkspaces,
      ingest_status: "processed",
      processed_at: new Date().toISOString(),
    });

    await base44.asServiceRole.entities.AgentRun.update(run.id, {
      status: "completed",
      completed_at: new Date().toISOString(),
      summary: `Processed ${source.source_type} source into ${created.length} reviewable intelligence item(s), routed to ${triageWorkspaces.join(", ")}.`,
      items_created: created.length,
      review_required_count: created.length,
    });

    return Response.json({ success: true, source_id: sourceId, items_created: created.length, workspace_keys: triageWorkspaces });
  } catch (error) {
    console.error("processAgentSource error", error);
    return Response.json({ error: "processing_failed" }, { status: 500 });
  }
});