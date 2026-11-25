import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { normalizeCriteria, gradeSubmission, thresholdStatus, averageScores } from '../../shared/rfpScoring.ts';

// The organization that posted an RFP reviews the proposals it received:
// scoring against the published rubric, and the shortlist/decline/award decision.
// Both live here so the same rules decide every outcome, and so the posting
// organization can act on proposals it does not own.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const proposalId = typeof body?.proposal_id === 'string' ? body.proposal_id : '';
    if (!proposalId) return Response.json({ error: 'proposal_id is required' }, { status: 400 });

    // Malformed ids throw rather than returning an empty list, so a stale link reads as not found.
    const proposals = await base44.asServiceRole.entities.Proposal.filter({ id: proposalId }).catch(() => []);
    const proposal = proposals[0];
    if (!proposal) return Response.json({ error: 'Proposal not found' }, { status: 404 });

    const rfps = await base44.asServiceRole.entities.RFP.filter({ id: proposal.rfp_id }).catch(() => []);
    const rfp = rfps[0];
    if (!rfp) return Response.json({ error: 'RFP not found' }, { status: 404 });

    const ownerEmail = proposal.rfp_owner_email || rfp.contact_email || '';
    // Ownership is anchored on the creator id; the stored contact address is only a fallback.
    const isOwner = rfp.created_by_id === user.id || (Boolean(ownerEmail) && ownerEmail === user.email);
    const isAdmin = user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return Response.json({ error: 'Only the organization that posted this RFP can review its proposals.' }, { status: 403 });
    }

    // Manual decision: the reviewer overrides whatever the thresholds suggested.
    if (body?.action === 'set_status') {
      const status = typeof body?.status === 'string' ? body.status : '';
      const allowed = ['under_review', 'shortlisted', 'declined', 'awarded'];
      if (!allowed.includes(status)) return Response.json({ error: 'Unsupported status' }, { status: 400 });

      const tiers = Array.isArray(rfp.award_tiers) ? rfp.award_tiers : [];
      const update = { status };
      if (status === 'awarded' && tiers.length) {
        const tierName = typeof body?.award_tier === 'string' ? body.award_tier.trim() : '';
        if (!tierName || !tiers.some((t) => t && t.name === tierName)) {
          return Response.json({ error: 'Select a valid award tier' }, { status: 400 });
        }
        update.award_tier = tierName;
      } else {
        // Clear any stale tier whenever the proposal leaves the awarded state,
        // or when the RFP has no tiered structure.
        update.award_tier = null;
      }

      await base44.asServiceRole.entities.Proposal.update(proposalId, update);
      return Response.json({ success: true, status, auto_applied: false, award_tier: update.award_tier ?? null });
    }

    const criteria = normalizeCriteria(rfp.rubric_criteria);
    if (!criteria.length) {
      return Response.json({ error: 'This RFP has no scoring rubric yet. Add criteria to the RFP before scoring proposals.' }, { status: 400 });
    }

    const graded = gradeSubmission(criteria, body?.criterion_scores);
    const feedback = typeof body?.feedback === 'string' ? body.feedback.slice(0, 4000) : '';

    // One score record per reviewer, so a panel averages rather than overwrites.
    const existing = await base44.asServiceRole.entities.ProposalScore.filter({
      proposal_id: proposalId,
      evaluator_email: user.email,
    });
    const scorePayload = {
      proposal_id: proposalId,
      rfp_id: proposal.rfp_id,
      evaluator_email: user.email,
      evaluator_name: user.full_name || user.email,
      rfp_owner_email: ownerEmail || user.email,
      vendor_email: proposal.vendor_email || '',
      criterion_scores: graded.scored,
      total_points: graded.total_points,
      max_points: graded.max_points,
      percentage: graded.percentage,
      feedback,
    };
    if (existing[0]) {
      await base44.asServiceRole.entities.ProposalScore.update(existing[0].id, scorePayload);
    } else {
      await base44.asServiceRole.entities.ProposalScore.create(scorePayload);
    }

    const allScores = await base44.asServiceRole.entities.ProposalScore.filter({ proposal_id: proposalId });
    const average = averageScores(allScores);

    // Thresholds only move a proposal that has not been decided yet.
    let nextStatus = proposal.status;
    const suggested = thresholdStatus(average?.percentage ?? 0, rfp);
    if (suggested && ['submitted', 'under_review'].includes(proposal.status)) nextStatus = suggested;

    // The combined result is written onto the proposal — and read by the vendor —
    // only when the RFP shares scores. Private scoring stays inside the organization.
    const isShared = rfp.rubric_visibility === 'public';
    const proposalUpdate = isShared && average
      ? {
          status: nextStatus,
          score_count: average.count,
          score_total: average.total_points,
          score_max: average.max_points,
          score_percentage: average.percentage,
          score_feedback: feedback,
        }
      : {
          status: nextStatus,
          score_count: null,
          score_total: null,
          score_max: null,
          score_percentage: null,
          score_feedback: null,
        };
    await base44.asServiceRole.entities.Proposal.update(proposalId, proposalUpdate);

    return Response.json({
      success: true,
      score: { ...graded, feedback },
      average,
      shared: isShared,
      status: nextStatus,
      auto_applied: nextStatus !== proposal.status,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}