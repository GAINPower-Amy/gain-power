export type RubricCriterion = {
  criterion: string;
  description?: string;
  max_points?: number;
};

export type CriterionScore = {
  criterion: string;
  max_points: number;
  points: number;
  comment?: string;
};

// Rubric criteria as stored on an RFP, cleaned of anything unusable.
export function normalizeCriteria(criteria: unknown): RubricCriterion[] {
  if (!Array.isArray(criteria)) return [];
  return criteria
    .filter((c) => c && typeof c === "object" && typeof (c as any).criterion === "string" && (c as any).criterion.trim())
    .map((c: any) => ({
      criterion: c.criterion.trim(),
      description: typeof c.description === "string" ? c.description : "",
      max_points: Number(c.max_points) > 0 ? Number(c.max_points) : 0,
    }));
}

export function totalMaxPoints(criteria: RubricCriterion[]): number {
  return criteria.reduce((sum, c) => sum + (Number(c.max_points) || 0), 0);
}

// Grades a reviewer's submitted points against the RFP's own stored rubric.
// Points are clamped to each criterion's maximum, and every criterion is counted
// even when the payload omits it, so the totals always match the published rubric.
export function gradeSubmission(criteria: RubricCriterion[], submitted: unknown) {
  const byName = new Map(criteria.map((c) => [c.criterion.toLowerCase(), c]));
  const scored: CriterionScore[] = [];

  for (const entry of Array.isArray(submitted) ? submitted : []) {
    if (!entry || typeof entry !== "object") continue;
    const key = typeof (entry as any).criterion === "string" ? (entry as any).criterion.toLowerCase() : "";
    const criterion = byName.get(key);
    if (!criterion) continue;
    const max = Number(criterion.max_points) || 0;
    const raw = Number((entry as any).points);
    const points = Number.isFinite(raw) ? Math.min(Math.max(raw, 0), max) : 0;
    const comment = typeof (entry as any).comment === "string" ? (entry as any).comment.slice(0, 1000) : "";
    scored.push({ criterion: criterion.criterion, max_points: max, points, comment });
  }

  for (const criterion of criteria) {
    if (!scored.some((s) => s.criterion === criterion.criterion)) {
      scored.push({ criterion: criterion.criterion, max_points: Number(criterion.max_points) || 0, points: 0, comment: "" });
    }
  }

  const total = scored.reduce((sum, s) => sum + s.points, 0);
  const max = scored.reduce((sum, s) => sum + s.max_points, 0);

  return {
    scored,
    total_points: total,
    max_points: max,
    percentage: max > 0 ? Math.round((total / max) * 1000) / 10 : 0,
  };
}

// Which status the RFP's thresholds call for, or null when no threshold applies.
export function thresholdStatus(percentage: number, rfp: any): string | null {
  const declineBelow = Number(rfp?.auto_decline_score);
  const shortlistAt = Number(rfp?.auto_shortlist_score);
  if (Number.isFinite(declineBelow) && declineBelow > 0 && percentage < declineBelow) return "declined";
  if (Number.isFinite(shortlistAt) && shortlistAt > 0 && percentage >= shortlistAt) return "shortlisted";
  return null;
}

// Combined result across everyone who scored a proposal.
export function averageScores(rows: unknown) {
  const list = Array.isArray(rows) ? rows.filter(Boolean) : [];
  if (!list.length) return null;
  const mean = (key: string) => list.reduce((sum: number, r: any) => sum + (Number(r?.[key]) || 0), 0) / list.length;
  const round = (n: number) => Math.round(n * 10) / 10;
  return {
    count: list.length,
    total_points: round(mean("total_points")),
    max_points: round(mean("max_points")),
    percentage: round(mean("percentage")),
  };
}