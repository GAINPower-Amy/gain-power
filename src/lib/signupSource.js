const KEY = "gainpower_signup_source";

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign"];

const clip = (value, max) => String(value || "").trim().slice(0, max);

/**
 * Records how a visitor arrived, once, at first landing.
 *
 * The signup form lives behind a redirect, so the arrival has to be captured
 * before that redirect happens or the attribution is lost. A fresh campaign
 * click always wins; otherwise the first source we saw is kept.
 */
export function captureSignupSource() {
  try {
    const params = new URLSearchParams(window.location.search);
    const source = {};
    let hasUtm = false;
    for (const key of UTM_KEYS) {
      source[key] = clip(params.get(key), 200);
      if (source[key]) hasUtm = true;
    }

    const referrer = clip(document.referrer, 500);
    // Our own pages aren't a source — only outside sites count.
    const isInternal = referrer.startsWith(window.location.origin);
    source.referrer_url = isInternal ? "" : referrer;
    // Where on the site they landed, so the source can be read in context.
    source.landing_path = clip(window.location.pathname + window.location.search, 300);

    if (!hasUtm && !source.referrer_url && localStorage.getItem(KEY)) return;

    localStorage.setItem(KEY, JSON.stringify(source));
  } catch {
    // Attribution is best-effort — never block the app on storage access.
  }
}

export function getSignupSource() {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) || "{}");
    return stored && typeof stored === "object" ? stored : {};
  } catch {
    return {};
  }
}