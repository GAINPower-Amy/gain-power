// Placeholder — career center is behind Cloudflare protection.
// Jobs are shown via iframe embed on the Jobs page instead.
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.23';

Deno.serve(async (req) => {
  return Response.json({ message: 'Career center scraping is not available (Cloudflare protected). Jobs are shown via iframe embed.' });
});