import { base44 } from "@/api/base44Client";

const STORAGE_KEY = "gain_ad_visitor";
const TOKEN_PATTERN = /^[A-Za-z0-9-]{16,64}$/;

function randomToken() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

// A random per-browser id, used only so one visitor is not counted twice for the
// same ad. It holds no personal detail and the server keeps only a one-way hash.
function getVisitorToken() {
  try {
    const existing = localStorage.getItem(STORAGE_KEY);
    if (existing && TOKEN_PATTERN.test(existing)) return existing;
    const token = randomToken();
    localStorage.setItem(STORAGE_KEY, token);
    return token;
  } catch {
    return null;
  }
}

export function trackAdEvent(adId, event) {
  const visitor_token = getVisitorToken();
  if (!adId || !visitor_token) return;
  base44.functions.invoke("trackAdEvent", { ad_id: adId, event, visitor_token }).catch(() => {});
}