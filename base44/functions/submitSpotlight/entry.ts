import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { enforcePublicAccess } from '../../shared/abuseGuard.ts';

// Story submissions arrive from a page anyone can reach, signed in or not,
// so the record is created server-side after the input is validated.
// Everything lands as "pending" for admin review: submitters never self-approve.

const STORY_TYPES = new Set([
  "found_a_job",
  "won_a_campaign",
  "used_a_resource",
  "used_a_training",
  "election_day_joy",
  "other",
]);
const MAX_MEDIA = 10;

const str = (v: unknown, max: number) =>
  typeof v === "string" ? v.trim().slice(0, max) : "";

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);

    // Open to anyone, so the endpoint is throttled per caller instead of requiring a login.
    const guard = await enforcePublicAccess(base44, {
      req, requestType: "spotlight_submit", maxRequests: 5, windowMs: 10 * 60 * 1000,
      restrictedMaxRequests: 2,
    });
    if (!guard.allowed) {
      return Response.json(
        { error: "Too many submissions from this connection. Please try again later." },
        { status: guard.status }
      );
    }

    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return Response.json({ error: "Invalid request" }, { status: 400 });
    }

    const data = {
      submitter_name: str((body as any).submitter_name, 120),
      submitter_email: str((body as any).submitter_email, 254).toLowerCase(),
      submitter_phone: str((body as any).submitter_phone, 40),
      headline: str((body as any).headline, 200),
      story: str((body as any).story, 8000),
      story_type: STORY_TYPES.has((body as any).story_type) ? (body as any).story_type : "",
    };

    if (!data.submitter_name || !data.headline || !data.story || !data.story_type) {
      return Response.json({ error: "Please fill in every required field." }, { status: 400 });
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.submitter_email)) {
      return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
    }
    if (data.submitter_phone.replace(/\D/g, "").length < 10) {
      return Response.json({ error: "Please enter a valid phone number." }, { status: 400 });
    }

    const incoming = Array.isArray((body as any).media) ? (body as any).media : [];
    const media = incoming
      .slice(0, MAX_MEDIA)
      .map((m: any) => ({
        url: str(m?.url, 1000),
        type: ["image", "video", "link"].includes(m?.type) ? m.type : "link",
        name: str(m?.name, 200),
      }))
      .filter((m: any) => /^https?:\/\//i.test(m.url));

    const releaseAccepted = (body as any).media_release_agreed === true;
    if (media.length > 0 && !releaseAccepted) {
      return Response.json(
        { error: "Please accept the photo and video release so we're able to share what you send." },
        { status: 400 }
      );
    }

    const firstImage = media.find((m: any) => m.type === "image");

    const record = await base44.asServiceRole.entities.MemberSpotlight.create({
      ...data,
      media,
      media_release_agreed: media.length > 0 && releaseAccepted,
      submitter_headshot: firstImage?.url || "",
      status: "pending",
    });

    return Response.json({ ok: true, id: record.id });
  } catch (error) {
    return Response.json({ error: (error as Error).message }, { status: 500 });
  }
}