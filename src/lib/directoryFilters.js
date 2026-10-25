// Shared helpers for the directory filter sidebars.

// A filter section is only worth showing when at least two records can match it,
// so empty and single-option sections never appear on any directory page.
export const hasChoices = (items) => Array.isArray(items) && items.length >= 2;

const ACRONYMS = { ai: "AI", hr: "HR", tv: "TV", saas: "SaaS", pr: "PR", it: "IT", gotv: "GOTV", pac: "PAC", crm: "CRM" };

export const prettyLabel = (value) =>
  String(value)
    .split(/[_\-\s]+/)
    .filter(Boolean)
    .map((word) => ACRONYMS[word.toLowerCase()] || word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");

// Service options come from what the organizations list about themselves, keeping
// only the values shared by at least two of them, so no offered service is a dead end.
export const serviceOptions = (orgs, fields = ["categories"], minCount = 2) => {
  const counts = new Map();
  orgs.forEach((org) => {
    fields.forEach((field) => {
      if (!Array.isArray(org[field])) return;
      org[field].forEach((value) => counts.set(value, (counts.get(value) || 0) + 1));
    });
  });
  return Array.from(counts.entries())
    .filter(([, count]) => count >= minCount)
    .map(([value]) => ({ value, label: prettyLabel(value) }))
    .sort((a, b) => a.label.localeCompare(b.label));
};