import { Outlet, Navigate } from 'react-router-dom';
import { isLaunchWindowOpen } from '@/lib/launchWindow';

// While the temporary launch window is open, a signed-out visitor is not bounced
// to the waitlist — the page renders so the site can be browsed. Once the window
// closes this goes straight back to the normal redirect.
export default function LaunchWindowOutlet() {
  return isLaunchWindowOpen() ? <Outlet /> : <Navigate to="/Apply" replace />;
}