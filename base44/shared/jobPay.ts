// Server copy of the job pay rules in src/lib/jobPay.js. Keep the two in step.
// Hourly pay is annualized (x2080) for comparison; a "yearly" amount under
// MIN_PLAUSIBLE_YEARLY is treated as unclear and never matches a salary bucket.
const HOURS_PER_YEAR = 2080;
const MIN_PLAUSIBLE_YEARLY = 20000;

const num = (v: unknown) => {
  const n = parseFloat(String(v ?? "").replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : null;
};

export function jobPay(job: any = {}) {
  const low = num(job.salary_range_from);
  const high = num(job.salary_range_to);
  if (low === null && high === null) return null;
  const lo = (low ?? high) as number;
  const hi = (high ?? low) as number;
  if (job.pay_type === "hourly") return { low: lo, high: hi, unit: "hourly" };
  if (hi < MIN_PLAUSIBLE_YEARLY) return { low: lo, high: hi, unit: "unclear" };
  return { low: lo, high: hi, unit: "yearly" };
}

export function annualPay(job: any, which: "low" | "high" = "low"): number | null {
  const p = jobPay(job);
  if (!p || p.unit === "unclear") return null;
  const v = which === "high" ? p.high : p.low;
  return p.unit === "hourly" ? v * HOURS_PER_YEAR : v;
}

const BUCKETS: Record<string, (a: number) => boolean> = {
  under_50k: (a) => a < 50000,
  "50k_100k": (a) => a >= 50000 && a <= 100000,
  "100k_150k": (a) => a > 100000 && a <= 150000,
  over_150k: (a) => a > 150000,
};

// True when the job's yearly-equivalent pay falls in the alert's salary bucket.
export function matchesSalaryBucket(job: any, bucket: string): boolean {
  const test = BUCKETS[bucket];
  if (!test) return true;
  const a = annualPay(job);
  return a !== null && test(a);
}

const money = (n: number, hourly: boolean) =>
  "$" + n.toLocaleString("en-US", { minimumFractionDigits: hourly && n % 1 ? 2 : 0, maximumFractionDigits: hourly ? 2 : 0 });

// "$75,000 – $95,000/yr", "$26 – $32/hr", or a bare range when the unit is unclear.
export function formatJobPay(job: any = {}): string {
  if (job.compensation_range) return String(job.compensation_range);
  const p = jobPay(job);
  if (!p) return "";
  const hourly = p.unit === "hourly";
  const range = p.low === p.high ? money(p.low, hourly) : `${money(p.low, hourly)} – ${money(p.high, hourly)}`;
  if (p.unit === "hourly") return `${range}/hr`;
  if (p.unit === "yearly") return `${range}/yr`;
  return range;
}
