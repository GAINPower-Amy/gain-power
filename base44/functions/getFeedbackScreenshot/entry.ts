import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { isPrivateUri } from '../../shared/fileOwnership.ts';

// Opens the screenshot on one report for an admin. The file comes from the saved
// report, and must have been uploaded by the person who sent it.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user?.id) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const { feedback_id } = await req.json().catch(() => ({}));
    if (!feedback_id) return Response.json({ error: 'feedback_id is required' }, { status: 400 });
    const svc = base44.asServiceRole;
    const report = await svc.entities.SiteFeedback.get(String(feedback_id)).catch(() => null);
    const uri = String(report?.screenshot_uri || '');
    if (!isPrivateUri(uri)) return Response.json({ error: 'No screenshot on this report' }, { status: 404 });

    const owners = await svc.entities.PrivateFileOwner.filter({ file_uri: uri });
    const sender = String(report.user_email || '').toLowerCase();
    if (!owners.some((o: any) => String(o.owner_email || '').toLowerCase() === sender)) {
      return Response.json({ error: 'This screenshot could not be verified' }, { status: 403 });
    }
    const { signed_url } = await svc.integrations.Core.CreateFileSignedUrl({ file_uri: uri });
    return Response.json({ signed_url });
  } catch (error) {
    console.error('getFeedbackScreenshot failed:', (error as Error)?.message);
    return Response.json({ error: 'Could not open the screenshot' }, { status: 500 });
  }
}
