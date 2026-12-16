import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { requireAdminAutomation } from '../../shared/automationAuth.ts';
import { escapeHtml } from '../../shared/security.ts';
import { creatorEmail } from '../../shared/creatorContact.ts';
import { vendorVisibleContact } from '../../shared/rfpContact.ts';

const APP_URL = 'https://gainpower.org';

// Mirrors the client-side normalization in src/lib/standardQuestions.js — the two must agree,
// since a vendor's standing answer is looked up by this key on both sides.
function questionKey(question) {
  return String(question || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 120);
}

// Alerts the vendors who can respond fastest: those whose standing answer library
// already covers the questions this standard solicitation asks. The generic
// organization broadcast is handled separately by notifyRfpMatches.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    if (!(await requireAdminAutomation(base44))) return Response.json({ error: 'Forbidden' }, { status: 403 });

    const payload = await req.json().catch(() => ({}));
    const rfpId = typeof payload?.rfp_id === 'string' ? payload.rfp_id : '';
    if (!rfpId) return Response.json({ error: 'rfp_id is required' }, { status: 400 });

    // A malformed id throws rather than returning an empty result.
    const rfps = await base44.asServiceRole.entities.RFP.filter({ id: rfpId }).catch(() => []);
    const rfp = rfps[0];
    if (!rfp || rfp.status !== 'active') return Response.json({ message: 'RFP is not active' });
    if (!rfp.standard_solicitation_name) return Response.json({ message: 'Not a standard solicitation' });
    if (rfp.standard_alert_notified_at) return Response.json({ message: 'Standard alert already sent' });

    const questionKeys = (rfp.questions || [])
      .map((entry) => questionKey(entry.question))
      .filter(Boolean);
    if (!questionKeys.length) return Response.json({ message: 'No standard questions to match on' });

    // One bounded query per question, so this stays cheap however many vendors exist.
    const answerSets = await Promise.all(
      questionKeys.map((key) =>
        base44.asServiceRole.entities.VendorAnswer.filter({ question_key: key }).catch(() => [])
      )
    );

    const coverage = new Map();
    answerSets.flat().forEach((answer) => {
      const key = answer.question_key || questionKey(answer.question);
      if (!questionKeys.includes(key)) return;
      const email = String(answer.owner_email || '').toLowerCase().trim();
      if (!email) return;
      if (!coverage.has(email)) coverage.set(email, new Set());
      coverage.get(email).add(key);
    });

    // The poster's own address is resolved server-side so they are not alerted about their own solicitation.
    const ownerEmail =
      (await creatorEmail(base44, rfp)) || String(rfp.contact_email || '').toLowerCase().trim();
    const minimum = Math.ceil(questionKeys.length / 2);
    const ready = [...coverage.entries()]
      .filter(([email, keys]) => email !== ownerEmail && keys.size >= minimum)
      .sort((a, b) => b[1].size - a[1].size)
      .slice(0, 100);

    const proposals = await base44.asServiceRole.entities.Proposal.filter({ rfp_id: rfp.id }).catch(() => []);
    const alreadySubmitted = new Set(proposals.map((p) => String(p.vendor_email || '').toLowerCase().trim()));

    let notified = 0;
    let failed = 0;
    for (const [email, keys] of ready) {
      if (alreadySubmitted.has(email)) continue;

      // One refused address must not stop the rest of the batch.
      try {
        await base44.asServiceRole.entities.Notification.create({
          user_email: email,
          type: 'rfp_match',
          title: `New ${rfp.standard_solicitation_name}`,
          message: `You already have ${keys.size} of ${questionKeys.length} answers for "${rfp.title}". Respond in minutes.`,
          link: `/RFPDetail?id=${rfp.id}`,
          // Shown to the vendor, so the poster's name appears only if shared.
          actor_name: rfp.organization_name || vendorVisibleContact(rfp).name || 'GAIN Power',
        });
        notified += 1;
      } catch (error) {
        failed += 1;
        continue;
      }

      try {
        await base44.asServiceRole.integrations.Core.SendEmail({
        to: email,
        subject: `${rfp.standard_solicitation_name}: ${rfp.title}`,
        body: `Hello,\n\nA new ${escapeHtml(rfp.standard_solicitation_name)} solicitation is open.\n\n${escapeHtml(rfp.title)}${
          rfp.organization_name ? `\nPosted by: ${escapeHtml(rfp.organization_name)}` : ''
        }\nDeadline: ${
          rfp.deadline ? new Date(rfp.deadline).toLocaleDateString() : 'Not specified'
        }\n\nYour answer library already covers ${keys.size} of ${
          questionKeys.length
        } questions, so most of your response is written.\n\nReview and respond: ${APP_URL}/RFPDetail?id=${rfp.id}\n\nGAIN Power`,
        });
      } catch (error) {
        failed += 1;
      }
    }

    // Marker set either way, so a replayed trigger never alerts the same vendors twice.
    await base44.asServiceRole.entities.RFP.update(rfp.id, {
      standard_alert_notified_at: new Date().toISOString(),
    });

    return Response.json({
      message: 'Standard solicitation alerts processed',
      candidateCount: ready.length,
      notifiedCount: notified,
      failedCount: failed,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}