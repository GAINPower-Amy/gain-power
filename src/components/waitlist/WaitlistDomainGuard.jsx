import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const WAITLIST_URL = "https://gainpower.org/waitlist";

export default function WaitlistDomainGuard({ children }) {
  const { pathname } = useLocation();
  const isWaitlist = pathname.toLowerCase().replace(/\/+$/, "") === "/waitlist";
  // Keep the editor usable; published waitlist visits belong to gainpower.org only.
  const redirect = isWaitlist && !import.meta.env.DEV &&
    (window.location.hostname.toLowerCase() !== "gainpower.org" ||
      window.location.protocol !== "https:" || pathname !== "/waitlist");

  useEffect(() => {
    if (redirect) window.location.replace(WAITLIST_URL);
  }, [redirect]);

  useEffect(() => {
    if (!isWaitlist || redirect) return;
    const existing = document.querySelector('link[rel="canonical"]');
    const previousHref = existing?.getAttribute("href");
    const canonical = existing || document.createElement("link");
    canonical.setAttribute("rel", "canonical");
    canonical.setAttribute("href", WAITLIST_URL);
    if (!existing) document.head.appendChild(canonical);
    return () => {
      if (!existing) canonical.remove();
      else if (previousHref !== null) canonical.setAttribute("href", previousHref);
      else canonical.removeAttribute("href");
    };
  }, [isWaitlist, redirect]);

  // Do not mount the waitlist, its form, or other routing while handing off.
  return redirect ? null : children;
}