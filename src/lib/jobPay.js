// Shared pay helpers for job listings.
// The Career Center feed mixes hourly, yearly and (mislabeled) monthly or stipend
// amounts in salary_range_from / salary_range_to. These helpers keep the board's
// display, salary filter and salary sort consistent and honest:
//  - hourly pay is shown as /hr and annualized (x2080) only for filtering/sorting
//  - a "yearly" amount under MIN_PLAUSIBLE_YEARLY is treated as unclear: it is
//    shown without a unit and left out of salary buckets and salary sorting
// Keep in step with base44/shared/jobPay.ts (used by job alert emails).
const HOURS_PER_YEAR = 2080;
const MIN_PLAUSIBLE_YEARLY = 20000;

const num = (v) => {
  const n = parseFloat(String(v ?? "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
};

// Returns { low, high, unit } where unit is "hourly", "yearly" or "unclear"; null when no pay.
export function jobPay(job = {}) {
  const low = num(job.salary_range_from);
  const high = num(job.salary_range_to);
  if (low === null && high === null) return null;
  const lo = low ?? high;
  const hi = high ?? low;
  if (job.pay_type === "hourly") return { low: lo, high: hi, unit: "hourly" };
  if (hi < MIN_PLAUSIBLE_YEARLY) return { low: lo, high: hi, unit: "unclear" };
  return { low: lo, high: hi, unit: "yearly" };
}

// Yearly-equivalent pay used by salary filters and sorting; null when not comparable.
export function annualPay(job, which = "low") {
  const p = jobPay(job);
  if (!p || p.unit === "unclear") return null;
  const v = which === "high" ? p.high : p.low;
  return p.unit === "hourly" ? v * HOURS_PER_YEAR : v;
}

const money = (n, hourly) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: hourly && n % 1 ? 2 : 0, maximumFractionDigits: hourly ? 2 : 0 });

// Display string such as "$75,000 – $95,000/yr" or "$26 – $32/hr".
export function formatJobPay(job = {}) {
  if (job.compensation_range) return job.compensation_range;
  const p = jobPay(job);
  if (!p) return "";
  const hourly = p.unit === "hourly";
  const range = p.low === p.high ? money(p.low, hourly) : `${money(p.low, hourly)} – ${money(p.high, hourly)}`;
  if (p.unit === "hourly") return `${range}/hr`;
  if (p.unit === "yearly") return `${range}/yr`;
  return range;
}

export const SALARY_BUCKETS = [
  { value: "under_50k", label: "Under $50k", test: (a) => a < 50000 },
  { value: "50k_100k", label: "$50k – $100k", test: (a) => a >= 50000 && a <= 100000 },
  { value: "100k_150k", label: "$100k – $150k", test: (a) => a > 100000 && a <= 150000 },
  { value: "over_150k", label: "Over $150k", test: (a) => a > 150000 },
];

// Short employer-sector labels stored on Job.organization_type.
export const EMPLOYER_SECTOR_LABELS = {
  political: "Political / Campaign",
  nonprofit: "Nonprofit / Advocacy",
  business: "Business / Consultant",
  media: "Media",
  government: "Government",
};
