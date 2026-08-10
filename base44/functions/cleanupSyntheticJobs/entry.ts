import { createClientFromRequest } from "npm:@base44/sdk";

const SYNTHETIC_JOB_IDS = [
  "698dfa2a6428a8dfff62baf3",
  "698dfa2a6428a8dfff62baf4",
  "698dfa2a6428a8dfff62baf5",
  "698dfa2a6428a8dfff62baf6",
];

Deno.serve(async (req) => {
  const base44 = createClientFromRequest(req);
  const jobs = base44.asServiceRole.entities.Job;
  const deleted = [];
  const preserved = [];

  for (const id of SYNTHETIC_JOB_IDS) {
    try {
      const job = await jobs.get(id);
      const isImported =
        job.source === "career_center" ||
        Boolean(job.external_id) ||
        /careercenter\.gainpower\.org|ats\.rippling\.com\/democratic-national-committee/i.test(job.external_url || "");

      if (isImported) {
        preserved.push({ id, title: job.title, reason: "imported source metadata present" });
        continue;
      }

      await jobs.delete(id);
      deleted.push({ id, title: job.title });
    } catch (error) {
      preserved.push({ id, reason: error instanceof Error ? error.message : String(error) });
    }
  }

  return Response.json({ deleted, preserved });
});
