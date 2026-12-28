const KEY = "gain_public_preview";

// The public preview is an admin tool only: it lets a signed-in admin look at the
// public (logged-out) site while the waitlist gate is up. Add ?preview=public to
// any URL to switch it on for this browser tab; add ?preview=off to switch it back off.
//
// AuthContext registers the signed-in user here so the check stays synchronous at
// render time. Anyone who is not a signed-in admin gets false, so the waitlist gate
// applies to them exactly as it does without the parameter.
let viewerRole = null;

export function setPreviewViewer(user) {
  viewerRole = user?.role || null;
}

export function isPublicPreview() {
  if (typeof window === "undefined") return false;
  if (viewerRole !== "admin") return false;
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