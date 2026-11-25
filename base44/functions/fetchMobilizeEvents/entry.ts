// Fetches upcoming public events from Mobilize (https://api.mobilize.us) for one
// or more partner organizations and returns them in a normalized shape
// consumable by the Events page. No auth required — the Mobilize API is public
// for an organization's own events, and this function only proxies reads.

import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { enforcePublicAccess } from '../../shared/abuseGuard.ts';

const MOBILIZE_API = "https://api.mobilize.us/v1";

// Default partner feeds. NDTC = https://www.mobilize.us/ndtc/ (org 4074).
// Arena's page (https://www.mobilize.us/arena/) aggregates Arena (51) plus its
// promoted orgs: Voters of Tomorrow (3183), Vote Save America PAC (206),
// Run for Something (942) — fetch each to reproduce what's shown on the page.
const DEFAULT_ORGS = [
  { id: 4074, name: "NDTC" },
  { id: 51, name: "Arena" },
  { id: 3183, name: "Voters of Tomorrow" },
  { id: 206, name: "Vote Save America PAC" },
  { id: 942, name: "Run for Something" },
];

function tsToIso(ts: any): string | null {
  if (ts == null) return null;
  if (typeof ts === "number") {
    // Mobilize uses unix seconds; tolerate millis too
    const n = ts < 1e12 ? ts * 1000 : ts;
    return new Date(n).toISOString();
  }
  if (typeof ts === "string") {
    const d = new Date(ts);
    return isNaN(d.getTime()) ? null : d.toISOString();
  }
  return null;
}

function locationStr(loc: any): string {
  if (!loc) return "";
  const parts = [
    loc.venue,
    (loc.address_lines || []).filter(Boolean).join(" "),
    loc.locality,
    loc.region,
    loc.postal_code,
    loc.country,
  ].filter(Boolean);
  return parts.join(", ");
}

function normalizeEvent(ev: any, orgName: string) {
  const slots = Array.isArray(ev?.timeslots) ? ev.timeslots : [];
  const upcoming = slots
    .map((s: any) => ({ start: tsToIso(s?.start_date), end: tsToIso(s?.end_date) }))
    .filter((s: any) => s.start)
    .sort((a: any, b: any) => new Date(a.start).getTime() - new Date(b.start).getTime());
  const first = upcoming[0] || {};
  const organizer = orgName || ev?.sponsor?.name || ev?.organization?.name || null;
  return {
    id: String(ev?.id ?? ""),
    title: ev?.title || "Untitled event",
    summary: ev?.summary || "",
    description: ev?.description || "",
    image_url: ev?.featured_image_url || null,
    url: ev?.browser_url || null,
    start_time: first.start || null,
    end_time: first.end || null,
    is_virtual: !!ev?.is_virtual,
    location: ev?.is_virtual ? "Virtual" : locationStr(ev?.location),
    event_type: ev?.event_type || null,
    organizer,
    source: "Mobilize",
  };
}

export default async function (req: Request): Promise<Response> {
  try {
    // Public page feed: throttled per caller so it cannot be used to hammer the upstream API.
    const guard = await enforcePublicAccess(createClientFromRequest(req), {
      req, requestType: "mobilize_events", maxRequests: 60, windowMs: 10 * 60 * 1000,
      restrictedMaxRequests: 10, allowSearchCrawlers: true,
    });
    if (!guard.allowed) {
      return Response.json({ ok: false, error: "Too many requests", events: [], sources: [] }, { status: guard.status });
    }

    const body = await req.json().catch(() => ({} as any));
    const requested = Array.isArray(body?.organization_ids) ? body.organization_ids : [];
    const orgs = requested.length
      ? requested.slice(0, 5).map((id: any) => ({ id: Number(id), name: "Org " + id }))
      : DEFAULT_ORGS;

    const nowUnix = Math.floor(Date.now() / 1000);

    // Fetch each partner org in parallel — the Mobilize API is public and rate-limit
    // tolerant, and parallelizing 5 orgs cuts latency ~5x vs a sequential loop, which
    // keeps the Events page feed from sitting on its loading skeleton.
    const orgResults = await Promise.all(
      orgs.map(async (org) => {
        let url = `${MOBILIZE_API}/organizations/${org.id}/events?timeslot_start=gte_${nowUnix}&page_size=200`;
        const orgEvents: any[] = [];
        // Cap at 2 pages (up to 400 events) per org — plenty for partner calendars.
        for (let p = 0; p < 2; p++) {
          let resp: Response;
          try {
            resp = await fetch(url, { headers: { Accept: "application/json" } });
          } catch {
            break;
          }
          if (!resp || !resp.ok) break;
          const json = await resp.json().catch(() => null);
          if (!json) break;
          const arr = Array.isArray(json.data)
            ? json.data
            : Array.isArray(json.results)
            ? json.results
            : [];
          orgEvents.push(...arr);
          const next = json.next;
          if (!next || typeof next !== "string") break;
          url = next;
        }
        return { org, events: orgEvents };
      })
    );

    const all: any[] = [];
    const sources: any[] = [];
    const seen = new Set<string>();
    for (const { org, events } of orgResults) {
      if (!events.length) continue;
      sources.push({ id: org.id, name: org.name, count: events.length });
      for (const ev of events) {
        const normalized = normalizeEvent(ev, org.name);
        // Arena promotes events from Voters of Tomorrow etc., so the same event id
        // can appear under multiple orgs. Dedupe by id (fall back to url) to avoid
        // duplicate cards and React key collisions downstream.
        const key = normalized.id || normalized.url || "";
        if (key && seen.has(key)) continue;
        if (key) seen.add(key);
        all.push(normalized);
      }
    }

    all.sort((a, b) => {
      const aT = a.start_time ? new Date(a.start_time).getTime() : Infinity;
      const bT = b.start_time ? new Date(b.start_time).getTime() : Infinity;
      return aT - bT;
    });

    return Response.json({ ok: true, events: all, sources });
  } catch (error: any) {
    // Fail soft so the Events page still renders GAIN events.
    return Response.json({ ok: false, error: error?.message || "Unknown error", events: [], sources: [] });
  }
}