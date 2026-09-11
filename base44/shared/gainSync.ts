// Shared GAINiverse hub sync module.
// POSTs engagement events to the central hub inbound webhook. Fire-and-forget:
// callers wrap invocations in waitUntil so the user action is never blocked.
import { secrets } from "base44:runtime";

const HUB_APP_KEY = "gainiverse_hub";

// Resolve the canonical gain_id and display name for an email using local
// GAINIdentity / GAINIdentityLink records (falling back to MemberProfile).
export async function resolveIdentity(base44, email) {
  if (!email) return { gain_id: null, person_name: null };
  const lower = String(email).toLowerCase();
  let identity = null;
  try {
    const byEmail = await base44.asServiceRole.entities.GAINIdentity.filter({ user_email: lower });
    identity = byEmail[0] || null;
  } catch (_) {}
  if (!identity) {
    try {
      const links = await base44.asServiceRole.entities.GAINIdentityLink.filter({ user_email: lower });
      if (links[0]) {
        const byId = await base44.asServiceRole.entities.GAINIdentity.filter({ gain_id: links[0].gain_id });
        identity = byId[0] || null;
      }
    } catch (_) {}
  }
  let person_name = identity?.display_name || null;
  if (!person_name) {
    try {
      const profiles = await base44.asServiceRole.entities.MemberProfile.filter({ user_email: lower });
      person_name = profiles[0]?.full_name || null;
    } catch (_) {}
  }
  return { gain_id: identity?.gain_id || null, person_name };
}

// Store the hub-resolved canonical gain_id back into GAINIdentityLink.
export async function storeLink(base44, gainId, email, canonicalGainId) {
  if (!gainId || !email) return;
  try {
    const existing = await base44.asServiceRole.entities.GAINIdentityLink.filter({ gain_id: gainId, app_key: HUB_APP_KEY });
    const now = new Date().toISOString();
    const fields = {
      gain_id: gainId,
      user_email: String(email).toLowerCase(),
      app_key: HUB_APP_KEY,
      external_subject: canonicalGainId || gainId,
      linked_email: String(email).toLowerCase(),
      linked_source: HUB_APP_KEY,
      status: "active",
      linked_at: now,
      revoked_at: null
    };
    if (existing[0]) {
      await base44.asServiceRole.entities.GAINIdentityLink.update(existing[0].id, fields);
    } else {
      await base44.asServiceRole.entities.GAINIdentityLink.create(fields);
    }
  } catch (e) {
    console.error("storeLink error", e?.message || e);
  }
}

// POST a single engagement event to the hub and log the attempt.
export async function syncToHub(base44, event) {
  const url = secrets.get("GAIN_SYNC_URL");
  const secret = secrets.get("GAIN_SYNC_SECRET");
  const occurred_at = event.occurred_at || new Date().toISOString();
  const email = event.email ? String(event.email).toLowerCase() : null;

  // Skip silently if the hub isn't configured.
  if (!url || !secret) {
    return { status: "skipped", reason: "missing_secret" };
  }

  const body = {
    source_app: "gain_power",
    source_record_id: event.source_record_id,
    action_type: event.action_type,
    occurred_at,
    gain_id: event.gain_id || null,
    email,
    person_name: event.person_name || null,
    event_key: event.event_key || null,
    event_name: event.event_name || null,
    action_detail: event.action_detail || null,
    amount: event.amount ?? null,
    payload: event.payload || null
  };

  let status = "failed";
  let errorMessage = null;
  let responseGainId = null;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-GAIN-Sync-Secret": secret },
      body: JSON.stringify(body)
    });
    if (res.ok) {
      const json = await res.json().catch(() => ({}));
      responseGainId = json.gain_id || json.canonical_gain_id || null;
      status = "success";
    } else {
      errorMessage = `Hub responded ${res.status}`;
    }
  } catch (e) {
    errorMessage = e?.message || String(e);
  }

  // Store the resolved canonical gain_id back into our identity link.
  const canonical = responseGainId || event.gain_id;
  if (canonical && email) {
    await storeLink(base44, canonical, email, responseGainId);
  }

  try {
    await base44.asServiceRole.entities.HubSyncAttempt.create({
      action_type: event.action_type,
      source_record_id: event.source_record_id,
      entity_name: event.entity_name,
      gain_id: event.gain_id || null,
      email,
      person_name: event.person_name || null,
      event_key: event.event_key || null,
      event_name: event.event_name || null,
      action_detail: event.action_detail || null,
      amount: event.amount ?? null,
      is_backfill: !!event.is_backfill,
      status,
      error_message: errorMessage,
      response_gain_id: responseGainId,
      attempted_at: occurred_at,
      completed_at: new Date().toISOString()
    });
  } catch (e) {
    console.error("HubSyncAttempt log error", e?.message || e);
  }

  return { status, response_gain_id: responseGainId, error: errorMessage };
}

// Build the person/email/detail fields for a record based on action_type.
async function buildEvent(base44, action_type, entity_name, record) {
  switch (action_type) {
    case "posted_job": {
      const identity = await resolveIdentity(base44, record.contact_email);
      return { email: record.contact_email, person_name: identity.person_name || record.org_name, gain_id: identity.gain_id, event_name: record.title, action_detail: record.title };
    }
    case "applied_to_job": {
      const identity = await resolveIdentity(base44, record.candidate_email);
      return { email: record.candidate_email, person_name: identity.person_name || record.candidate_name, gain_id: identity.gain_id, event_name: record.job_title, action_detail: record.job_title };
    }
    case "became_member":
    case "membership_renewed":
    case "membership_lapsed": {
      const identity = await resolveIdentity(base44, record.user_email);
      return { email: record.user_email, person_name: identity.person_name, gain_id: identity.gain_id, event_name: record.plan, action_detail: record.plan, amount: record.amount_paid ?? null };
    }
    case "voted": {
      const identity = await resolveIdentity(base44, record.voter_email);
      return { email: record.voter_email, person_name: identity.person_name, gain_id: identity.gain_id, event_key: record.program_id, action_detail: record.category_id };
    }
    case "won_award": {
      const identity = await resolveIdentity(base44, record.nominee_email);
      return { email: record.nominee_email, person_name: identity.person_name || record.nominee_name, gain_id: identity.gain_id, event_key: record.program_id, event_name: record.category_name, action_detail: record.category_name };
    }
    case "registered": {
      const identity = await resolveIdentity(base44, record.user_email);
      return { email: record.user_email, person_name: identity.person_name || record.attendee_name, gain_id: identity.gain_id, event_key: record.event_id, action_detail: record.ticket_type_name };
    }
    case "claimed_org": {
      const identity = await resolveIdentity(base44, record.claimed_by_email);
      return { email: record.claimed_by_email, person_name: identity.person_name, gain_id: identity.gain_id, event_key: record.id, event_name: record.org_name, action_detail: record.org_name };
    }
    case "created_profile": {
      const identity = await resolveIdentity(base44, record.user_email);
      return { email: record.user_email, person_name: identity.person_name || record.full_name, gain_id: identity.gain_id, action_detail: record.current_title };
    }
    default:
      return { email: null, person_name: null, gain_id: null };
  }
}

// Load a record by id and dispatch the appropriate hub event(s).
// AwardNomination emits two events (nominator + nominee).
export async function dispatchSync(base44, action_type, entity_name, record_id, is_backfill) {
  const record = await base44.asServiceRole.entities[entity_name].get(record_id).catch(() => null);
  if (!record) {
    console.error("hubSync: record not found", entity_name, record_id);
    return;
  }
  const base = {
    action_type,
    source_record_id: record_id,
    entity_name,
    is_backfill: !!is_backfill,
    payload: record,
    occurred_at: record.created_date || new Date().toISOString()
  };

  if (entity_name === "AwardNomination") {
    const nominator = await resolveIdentity(base44, record.nominator_email);
    await syncToHub(base44, { ...base, action_type: "nominated", email: record.nominator_email, person_name: nominator.person_name || record.nominator_name, gain_id: nominator.gain_id, event_key: record.program_id, event_name: record.category_name, action_detail: record.category_name });
    const nominee = await resolveIdentity(base44, record.nominee_email);
    await syncToHub(base44, { ...base, action_type: "was_nominated", email: record.nominee_email, person_name: nominee.person_name || record.nominee_name, gain_id: nominee.gain_id, event_key: record.program_id, event_name: record.category_name, action_detail: record.category_name });
    return;
  }

  const event = await buildEvent(base44, action_type, entity_name, record);
  await syncToHub(base44, { ...base, ...event });
}