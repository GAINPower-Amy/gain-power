// Turns stored rubric scores into a vendor leaderboard.
// A vendor's score is the average of their scored proposals, and each proposal
// counts once — so a proposal reviewed by five people doesn't outweigh one
// reviewed by a single reviewer.

const round = (n) => Math.round(n * 10) / 10;

function averageOf(values) {
  if (!values.length) return 0;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

export function buildVendorScoreboard(scores = [], proposals = []) {
  const proposalById = new Map(proposals.filter(Boolean).map((p) => [p.id, p]));

  // Group every reviewer's row under the proposal it belongs to.
  const byProposal = new Map();
  for (const score of scores) {
    if (!score || !score.proposal_id) continue;
    const percentage = Number(score.percentage);
    if (!Number.isFinite(percentage)) continue;

    const entry = byProposal.get(score.proposal_id) || {
      proposal_id: score.proposal_id,
      percentages: [],
      reviews: 0,
      latest: null,
    };
    entry.percentages.push(percentage);
    entry.reviews += 1;
    if (score.created_date && (!entry.latest || score.created_date > entry.latest)) {
      entry.latest = score.created_date;
    }
    byProposal.set(score.proposal_id, entry);
  }

  const byVendor = new Map();
  for (const entry of byProposal.values()) {
    const proposal = proposalById.get(entry.proposal_id) || {};
    const email = String(proposal.vendor_email || "").toLowerCase();
    const name = proposal.vendor_org_name || proposal.vendor_email || "Unknown vendor";
    const key = proposal.vendor_org_id || email || entry.proposal_id;

    const vendor = byVendor.get(key) || {
      key,
      name,
      email: proposal.vendor_email || "",
      proposalScores: [],
      reviews: 0,
      latest: null,
    };
    if (vendor.name === "Unknown vendor" && name !== "Unknown vendor") vendor.name = name;
    if (!vendor.email && proposal.vendor_email) vendor.email = proposal.vendor_email;

    vendor.proposalScores.push(averageOf(entry.percentages));
    vendor.reviews += entry.reviews;
    if (entry.latest && (!vendor.latest || entry.latest > vendor.latest)) vendor.latest = entry.latest;
    byVendor.set(key, vendor);
  }

  return [...byVendor.values()]
    .map((vendor) => ({
      key: vendor.key,
      name: vendor.name,
      email: vendor.email,
      average: round(averageOf(vendor.proposalScores)),
      best: round(Math.max(...vendor.proposalScores)),
      proposalCount: vendor.proposalScores.length,
      reviews: vendor.reviews,
      latest: vendor.latest,
    }))
    .sort((a, b) => b.average - a.average || b.proposalCount - a.proposalCount);
}

export function summarizeScoreboard(rows = []) {
  const proposalCount = rows.reduce((sum, row) => sum + row.proposalCount, 0);
  const reviews = rows.reduce((sum, row) => sum + row.reviews, 0);
  return {
    vendorCount: rows.length,
    proposalCount,
    reviews,
    average: rows.length ? round(averageOf(rows.map((row) => row.average))) : 0,
    top: rows[0] || null,
  };
}