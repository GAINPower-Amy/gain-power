import { Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import BannedScreen from '@/pages/BannedScreen';

// No functional page is public. Only the explicit public routes in App.jsx
// (/waitlist, /login, /register, /forgot-password, /reset-password) render
// without authentication — everything ProtectedRoute wraps now requires an
// authenticated, approved member.
// Employer Services is a public sales page: it always renders, signed in or not.
const PUBLIC_PATHS = new Set(['/employer-services', '/programmpx']);

const DefaultFallback = () => (
  <div className="fixed inset-0 flex items-center justify-center">
    <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
  </div>
);

export default function ProtectedRoute({ fallback = <DefaultFallback />, unauthenticatedElement }) {
  const { user, isAuthenticated, isLoadingAuth, authError } = useAuth();
  const location = useLocation();

  // Public pages render without authentication
  if (PUBLIC_PATHS.has(location.pathname.toLowerCase())) {
    return <Outlet />;
  }

  if (isLoadingAuth) {
    return fallback;
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    }
    return unauthenticatedElement;
  }

  if (!isAuthenticated) {
    return unauthenticatedElement;
  }

  if (user?.is_banned) {
    return <BannedScreen />;
  }

  return <Outlet />;
}