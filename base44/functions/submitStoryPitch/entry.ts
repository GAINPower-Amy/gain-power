import { createClientFromRequest } from "npm:@base44/sdk";
import { enforcePublicAccess, PUBLIC_DATA_HEADERS } from "../../shared/abuseGuard.ts";

// Public story-pitch intake. The pitch form is shared as a plain link, so it must
// work without an account: the service role writes the StoryPitch record and the
// admin-only review queue picks it up. Nothing is published from here.
// The `company` field is a honeypot.
const PUBLICATIONS = new Set([
  "gainpower", "amypritchard", "democracyuniversity", "consultantclass",
  "rootscamp", "democracyikigai", "jobsthatareleft", "not_sure",
]);
const FORMATS = new Set(["essay", "reported", "interview", "q_and_a", "listicle", "series", "other"]);
const headers = { ...PUBLIC_DATA_HEADERS, "Cache-Control": "no-store" };
const reply = (body: Record<string, unknown>, status = 200) => Response.json(body, { status, headers });

export function validateStoryPitch(input: Record<string, unknown>) {
  const text = (key: string, max: number) => {
    if (input[key] === undefined || input[key] === null) return "";
    if (typeof input[key] !== "string" || (input[key] as string).length > max) return null;
    return (input[key] as string).trim();
  };
  const name = text("name", 120);
  const email = text("email", 254)?.toLowerCase();
  const publication = text("publication", 40) || "not_sure";
  const headline = text("headline", 200);
  const pitch = text("pitch", 5000);
  const whyNow = text("why_now", 2000);
  const format = text("format", 20) || "essay";
  const writingLinks = text("writing_links", 1000);
  const bio = text("bio", 2000);
  if (!name || !email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ||
      !PUBLICATIONS.has(publication) || headline === null || !pitch ||
      whyNow === null || !FORMATS.has(format) || writingLinks === null || bio === null) return null;
  return { name, email, publication, headline, pitch, whyNow, format, writingLinks, bio };
}

Deno.serve(async req => {
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  try {
    const base44 = createClientFromRequest(req);
    const guard = await enforcePublicAccess(base44, {
      req, requestType: "story_pitch", maxRequests: 5,
      windowMs: 60 * 60 * 1000, restrictedMaxRequests: 3, allowSearchCrawlers: false,
    });
    if (!guard.allowed) return reply({ error: "Request unavailable. Please try later." }, guard.status);
    const raw = await req.text();
    if (raw.length > 20000) return reply({ error: "Request too large" }, 413);
    let input;
    try { input = JSON.parse(raw); } catch { return reply({ error: "Invalid request" }, 400); }
    if (!input || typeof input !== "object" || Array.isArray(input)) return reply({ error: "Invalid request" }, 400);
    if (typeof input.company === "string" && input.company.trim()) return reply({ error: "Request unavailable" }, 400);
    const valid = validateStoryPitch(input);
    if (!valid) return reply({ error: "Please add your name, email, and the pitch." }, 400);

    // A resubmitted identical pitch is harmless and never creates a duplicate.
    const prior = await base44.asServiceRole.entities.StoryPitch.filter({
      email: valid.email, pitch: valid.pitch,
    }, "-created_date", 3);
    if (prior.some(row => Date.now() - new Date(row.created_date).getTime() < 24 * 60 * 60 * 1000)) {
      return reply({ success: true });
    }

    await base44.asServiceRole.entities.StoryPitch.create({
      name: valid.name,
      email: valid.email,
      publication: valid.publication,
      headline: valid.headline,
      pitch: valid.pitch,
      why_now: valid.whyNow,
      format: valid.format,
      writing_links: valid.writingLinks,
      bio: valid.bio,
      status: "pending",
    });
    return reply({ success: true });
  } catch {
    return reply({ error: "Unable to save your pitch. Please try again later." }, 503);
  }
});