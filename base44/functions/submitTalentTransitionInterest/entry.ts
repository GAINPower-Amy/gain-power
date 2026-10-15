import { createClientFromRequest } from "npm:@base44/sdk";
import { enforcePublicAccess, PUBLIC_DATA_HEADERS } from "../../shared/abuseGuard.ts";

// Rate limiting uses the shared abuse guard; the company field is a honeypot.
// Public inquiry intake only. No account creation, employer sharing, emails,
// identity claims, or publication. Reuses the admin-only SiteFeedback queue.
const INTENTS = new Set(["support", "updates", "task_force", "employer", "resource", "correction"]);
const STATES = new Set(["AL","AK","AZ","AR","CA","CO","CT","DE","DC","FL","GA","HI","ID","IL","IN","IA","KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ","NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT","VA","WA","WV","WI","WY","AS","GU","MP","PR","VI"]);
const INTERESTS = new Set(["Health coverage","Unemployment / practical support","Résumé / interviews","Job opportunities","Career fairs","Networking / mentorship","Professional development","Rest / wellbeing","Resource review","Career coaching / mentoring","Employer / recruiter","State / community connector","Session hosting","Participant perspective"]);
const headers = { ...PUBLIC_DATA_HEADERS, "Cache-Control": "no-store" };
const reply = (body: Record<string, unknown>, status = 200) => Response.json(body, { status, headers });
export function validateTalentInterest(input: Record<string, unknown>) {
  const text = (key: string, max: number) => {
    if (typeof input[key] !== "string" || (input[key] as string).length > max) return null;
    return (input[key] as string).trim();
  };
  const name = text("name", 120);
  const email = text("email", 254)?.toLowerCase();
  const state = text("state", 2);
  const intent = text("intent", 30);
  const message = text("message", 2000);
  if (!name || !email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ||
      state === null || (state && !STATES.has(state)) ||
      !intent || !INTENTS.has(intent) || message === null || input.consent !== true ||
      !Array.isArray(input.interests) || input.interests.length > 12 ||
      input.interests.some(item => typeof item !== "string" || !INTERESTS.has(item))) return null;
  return { name, email, state, intent, message, interests: [...new Set(input.interests as string[])] };
}
Deno.serve(async req => {
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);
  try {
    const base44 = createClientFromRequest(req);
    const guard = await enforcePublicAccess(base44, {
      req, requestType: "talent_transition_interest", maxRequests: 5,
      windowMs: 60 * 60 * 1000, restrictedMaxRequests: 3, allowSearchCrawlers: false,
    });
    if (!guard.allowed) return reply({ error: "Request unavailable. Please try later." }, guard.status);
    const raw = await req.text();
    if (raw.length > 12000) return reply({ error: "Request too large" }, 413);
    let input;
    try { input = JSON.parse(raw); } catch { return reply({ error: "Invalid request" }, 400); }
    if (!input || typeof input !== "object" || Array.isArray(input)) return reply({ error: "Invalid request" }, 400);
    if (typeof input.company === "string" && input.company.trim()) return reply({ error: "Request unavailable" }, 400);
    const valid = validateTalentInterest(input);
    if (!valid) return reply({ error: "Check the required fields and consent." }, 400);
    const title = "[Talent in Transition] " + valid.intent;
    const description = [
      "Program: Talent in Transition",
      "Intent: " + valid.intent,
      "Location: " + (valid.state || "Not provided"),
      "Interests: " + (valid.interests.join(", ") || "Not provided"),
      "Message: " + (valid.message || "Not provided"),
      "Consent: permission to store and follow up on this inquiry.",
      "Contact is self-reported and unverified. No mailing-list enrollment or employer sharing.",
    ].join("\n");
    // Repeated identical submissions are safe; never return private record ids.
    const prior = await base44.asServiceRole.entities.SiteFeedback.filter({
      user_email: valid.email, title, description, source: "form",
    }, "-created_date", 5);
    if (prior.some(row => Date.now() - new Date(row.created_date).getTime() < 24 * 60 * 60 * 1000)) return reply({ success: true });
    // Best-effort: link the submission to an existing member profile by email so
    // admins reviewing the queue can open the submitter's profile directly. The
    // link is a convenience only; the self-reported email is not ownership proof.
    let member_profile_id: string | undefined;
    let member_profile_slug: string | undefined;
    try {
      const profiles = await base44.asServiceRole.entities.MemberProfile.filter(
        { user_email: valid.email }, "-created_date", 5,
      );
      const match = (profiles as any[]).find(p => p && p.slug);
      if (match) { member_profile_id = match.id; member_profile_slug = match.slug; }
    } catch { /* profile lookup failed; treat as unattached */ }
    // This form must attach to the submitter's member profile — no orphan entries.
    if (!member_profile_id) return reply({ error: "A GAIN Power member profile is required to submit this request." }, 400);
    await base44.asServiceRole.entities.SiteFeedback.create({
      user_email: valid.email, user_name: valid.name, feedback_type: valid.intent === "correction" ? "bug" : "general",
      category: "resources", title, description, page_url: "/talent-in-transition",
      status: "new", source: "form",
      member_profile_id, member_profile_slug,
    });
    return reply({ success: true });
  } catch {
    return reply({ error: "Unable to save your request. Please try again later." }, 503);
  }
});