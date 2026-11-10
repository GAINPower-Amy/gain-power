import { createClientFromRequest } from "npm:@base44/sdk";
import { enforcePublicAccess, PUBLIC_DATA_HEADERS } from "../../shared/abuseGuard.ts";

// Public intake for partner organizations, resources, and events submitted from the
// Talent in Transition site (campaignprofessionals.org). Nothing is published by this
// call: every submission lands in the admin-only PartnerSubmission review queue.
// The `company` field is a honeypot.
const TYPES = new Set(["partner_organization", "resource", "event"]);
const headers = { ...PUBLIC_DATA_HEADERS, "Cache-Control": "no-store" };
const reply = (body: Record<string, unknown>, status = 200) => Response.json(body, { status, headers });

function cleanUrl(value: string): string | null {
  if (!value) return "";
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

export function validatePartnerSubmission(input: Record<string, unknown>) {
  const text = (key: string, max: number) => {
    if (input[key] === undefined || input[key] === null) return "";
    if (typeof input[key] !== "string" || (input[key] as string).length > max) return null;
    return (input[key] as string).trim();
  };
  const name = text("name", 120);
  const email = text("email", 254)?.toLowerCase();
  const org = text("org", 160);
  const type = text("type", 30);
  const title = text("title", 200);
  const url = text("url", 500);
  const description = text("description", 2000);
  const eventDate = text("event_date", 80);
  const eventLocation = text("event_location", 200);
  if (!name || !email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ||
      org === null || !type || !TYPES.has(type) || !title ||
      url === null || description === null || eventDate === null ||
      eventLocation === null || input.consent !== true) return null;
  const safeUrl = cleanUrl(url);
  if (safeUrl === null) return null;
  return {
    name, email, org, type, title, url: safeUrl, description, eventDate, eventLocation,
  };
}

Deno.serve(async req => {
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  try {
    const base44 = createClientFromRequest(req);
    const guard = await enforcePublicAccess(base44, {
      req, requestType: "partner_submission", maxRequests: 5,
      windowMs: 60 * 60 * 1000, restrictedMaxRequests: 3, allowSearchCrawlers: false,
    });
    if (!guard.allowed) return reply({ error: "Request unavailable. Please try later." }, guard.status);
    const raw = await req.text();
    if (raw.length > 12000) return reply({ error: "Request too large" }, 413);
    let input;
    try { input = JSON.parse(raw); } catch { return reply({ error: "Invalid request" }, 400); }
    if (!input || typeof input !== "object" || Array.isArray(input)) return reply({ error: "Invalid request" }, 400);
    if (typeof input.company === "string" && input.company.trim()) return reply({ error: "Request unavailable" }, 400);
    const valid = validatePartnerSubmission(input);
    if (!valid) return reply({ error: "Check the required fields and try again." }, 400);

    // Repeated identical submissions are safe and never create duplicates.
    const prior = await base44.asServiceRole.entities.PartnerSubmission.filter({
      submitter_email: valid.email, title: valid.title,
    }, "-created_date", 5);
    if (prior.some(row => Date.now() - new Date(row.created_date).getTime() < 24 * 60 * 60 * 1000)) {
      return reply({ success: true });
    }

    await base44.asServiceRole.entities.PartnerSubmission.create({
      submitter_name: valid.name,
      submitter_email: valid.email,
      submitter_org: valid.org,
      submission_type: valid.type,
      title: valid.title,
      url: valid.url,
      description: valid.description,
      event_date: valid.eventDate,
      event_location: valid.eventLocation,
      status: "pending",
      source_page: "/talent-in-transition/submit",
    });
    return reply({ success: true });
  } catch {
    return reply({ error: "Unable to save your submission. Please try again later." }, 503);
  }
});