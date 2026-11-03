import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { registerPrivateFile, resolveCallerProfile } from '../../shared/fileOwnership.ts';

// Records that the authenticated user uploaded a private file. The client calls
// this immediately after UploadPrivateFile so the ownership ledger
// (PrivateFileOwner) — not a user-writable field — authorizes later signed-URL
// minting in parseResume / analyzeResumeFeedback / secureResourceDownload.
export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user?.id) return Response.json({ error: 'Authentication required' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const file_uri = String(body?.file_uri || '').trim();
    if (!file_uri || !(file_uri.startsWith('private/') || file_uri.includes('mp/private/'))) {
      return Response.json({ error: 'A private file URI is required' }, { status: 400 });
    }

    const outcome = await registerPrivateFile(base44, user, file_uri);
    // A URI that already belongs to someone else was not uploaded by this caller:
    // refuse rather than claiming (or sharing) ownership of another member's file.
    if (outcome === "conflict") {
      return Response.json({ error: "This file is not available for registration" }, { status: 409 });
    }
    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error?.message || 'Unable to register upload' }, { status: 500 });
  }
}