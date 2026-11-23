import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Testimonials arrive from a shared link, so the page is reachable without an
// account. The record is created server-side after validation and always lands
// as "pending" for admin review: submitters never publish to the site themselves.

const str = (value: unknown, max: number) =>
  typeof value === "string" ? value.trim().slice(0, max) : "";

const link = (value: unknown) => {
  const raw = str(value, 1000);
  return /^https?:\/\//i.test(raw) ? raw : "";
};

export default async function (req: Request): Promise<Response> {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return Response.json({ error: "Invalid request" }, { status: 400 });
    }

    const data = {
      quote: str((body as any).quote, 2000),
      author_name: str((body as any).author_name, 120),
      author_title: str((body as any).author_title, 120),
      author_org: str((body as any).author_org, 160),
      author_headshot: link((body as any).author_headshot),
      featured_image: link((body as any).featured_image),
      video_link: link((body as any).video_link),
      video_file_url: link((body as any).video_file_url),
    };

    if (!data.quote || !data.author_name) {
      return Response.json({ error: "Please add your testimonial and your name." }, { status: 400 });
    }

    const base44 = createClientFromRequest(req);
    const record = await base44.asServiceRole.entities.SiteTestimonial.create({
      ...data,
      status: "pending",
      sort_order: 0,
    });

    return Response.json({ ok: true, id: record.id });
  } catch (error) {
    return Response.json({ error: (error as Error).message }, { status: 500 });
  }
}