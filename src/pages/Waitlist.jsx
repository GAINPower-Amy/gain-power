import { Navigate, useLocation } from "react-router-dom";

// /waitlist is now unified with /apply — the single Join page.
// Preserve any query params (?code=, ?ref=, ?intent=) on the redirect.
export default function Waitlist() {
  const loc = useLocation();
  return <Navigate to={`/Apply${loc.search}${loc.hash}`} replace />;
}