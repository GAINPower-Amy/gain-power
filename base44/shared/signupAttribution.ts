import { hostOf, sanitizeWebUrl } from "./security.ts";

export const SIGNUP_TYPES = ["member_account", "waitlist", "organization", "talent_transition"] as const;
export type SignupType = (typeof SIGNUP_TYPES)[number];

/** Our own hosts: arriving from one of these is not an outside source. */
const OWN_HOSTS = [
  "gainpower.org",
  "gainpower.app",
  "campaignprofessionals.org",
  "gain-org-link.base44.app",
];

const clip = (value: unknown, max: number) => String(value ?? "").trim().slice(0, max);

const isOwnHost = (host: string) => {
  const h = String(host || "").toLowerCase().replace(/^www\./, "");
  if (!h) return false;
  return OWN_HOSTS.some((own) => h === own || h.endsWith(`.${own}`));
};

const looksLikeHost = (value: string) => /^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(value);

/**
 * The site a signup came from.
 *
 * A real outside referrer wins. When there is none (in-app navigation, a link
 * that strips the referrer, a redirect through the signup page), a utm_source
 * that names a site stands in for it. Anything else is direct.
 */
export function resolveSourceDomain(referrerUrl: unknown, utmSource: unknown): string {
  const referrerHost = hostOf(String(referrerUrl || ""));
  if (referrerHost && !isOwnHost(referrerHost)) return referrerHost;

  const raw = clip(utmSource, 200)
    .toLowerCase()
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .split(/[/?#]/)[0];

  if (raw && looksLikeHost(raw) && !isOwnHost(raw)) return raw;
  return "direct";
}

export type SignupSourceInput = {
  email?: unknown;
  signup_type?: unknown;
  referrer_url?: unknown;
  utm_source?: unknown;
  utm_medium?: unknown;
  utm_campaign?: unknown;
  landing_path?: unknown;
};

/**
 * Records how one person arrived. Idempotent: the first record for an email and
 * signup type is kept, so a retry or a second page visit never overwrites the
 * original attribution.
 */
export async function recordSignupSource(base44: any, input: SignupSourceInput) {
  const email = clip(input?.email, 254).toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return { recorded: false, reason: "invalid_email" };
  }

  const requested = String(input?.signup_type || "");
  const signup_type: SignupType = (SIGNUP_TYPES as readonly string[]).includes(requested)
    ? (requested as SignupType)
    : "member_account";

  const existing = await base44.asServiceRole.entities.SignupSource.filter({ email, signup_type });
  if (Array.isArray(existing) ? existing.length > 0 : Boolean(existing?.items?.length)) {
    return { recorded: false, reason: "already_recorded" };
  }

  // Only real http(s) URLs are kept; the domain is derived from it server-side.
  const referrer_url = sanitizeWebUrl(input?.referrer_url, 500);
  const utm_source = clip(input?.utm_source, 200);

  const record = {
    email,
    signup_type,
    source_domain: resolveSourceDomain(referrer_url, utm_source),
    referrer_url,
    utm_source,
    utm_medium: clip(input?.utm_medium, 200),
    utm_campaign: clip(input?.utm_campaign, 200),
    landing_path: clip(input?.landing_path, 300),
  };

  await base44.asServiceRole.entities.SignupSource.create(record);
  return { recorded: true, source_domain: record.source_domain };
}

/** True when this account was created recently enough to be attributed now. */
export function isFreshAccount(createdDate: unknown, windowMs = 2 * 60 * 60 * 1000): boolean {
  const created = new Date(String(createdDate || "")).getTime();
  if (!Number.isFinite(created)) return false;
  const age = Date.now() - created;
  return age >= 0 && age < windowMs;
}