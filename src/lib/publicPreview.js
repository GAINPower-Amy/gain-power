const KEY = "gain_public_preview";

// Lets a builder or admin look at the public (logged-out) site while the
// waitlist gate is up. Add ?preview=public to any URL to switch it on for this
// browser tab; add ?preview=off to switch it back off.
export function isPublicPreview() {
  if (typeof window === "undefined") return false;
  try {
    const flag = new URLSearchParams(window.location.search).get("preview");
    if (flag === "off") {
      sessionStorage.removeItem(KEY);
      return false;
    }
    if (flag === "public") sessionStorage.setItem(KEY, "1");
    return sessionStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}