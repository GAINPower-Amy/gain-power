import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const WAITLIST_URL = "https://gainpower.org/waitlist";
// The Campaign Professionals microsite never shows the waitlist: a waitlist
// visit there goes to the microsite's own registration page instead.
const MICROSITE_HOSTS = ["campaignprofessionals.org", "www.campaignprofessionals.org"];
const MICROSITE_REGISTER_URL = "https://campaignprofessionals.org/talent-in-transition/register";

const onMicrosite = () =>
  typeof window !== "undefined" && MICROSITE_HOSTS.includes(window.location.hostname.toLowerCase());

export default function WaitlistDomainGuard({ children }) {
  const { pathname } = useLocation();
  const isWaitlist = pathname.toLowerCase().replace(/\/+$/, "") === "/waitlist";
  const microsite = isWaitlist && !import.meta.env.DEV && onMicrosite();
  // Keep the editor usable; published waitlist visits belong to gainpower.org only.
  const redirect = isWaitlist && !import.meta.env.DEV &&
    (microsite || window.location.hostname.toLowerCase() !== "gainpower.org" ||
      window.location.protocol !== "https:" || pathname !== "/waitlist");

  useEffect(() => {
    if (redirect) window.location.replace(microsite ? MICROSITE_REGISTER_URL : WAITLIST_URL);
  }, [redirect, microsite]);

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