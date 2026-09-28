import { Navigate } from "react-router-dom";

/**
 * The activity feed has been merged into the logged-in home dashboard.
 * This route now redirects there so existing links keep working.
 */
export default function ActivityFeed() {
  return <Navigate to="/" replace />;
}