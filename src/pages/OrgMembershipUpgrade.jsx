import { Navigate, useLocation } from "react-router-dom";

// Organization plans now live on the single membership page. Every existing
// /OrgMembershipUpgrade link lands on its Organization / Team tab.
export default function OrgMembershipUpgrade() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  params.set("tab", "org");
  return <Navigate to={`/MembershipManagement?${params.toString()}`} replace />;
}