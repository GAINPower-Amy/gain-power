import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';

/**
 * Returns a function that gates an action behind authentication.
 * If the user is not logged in, redirects to /login with a return redirect param.
 * If logged in, calls the provided action.
 */
export function useAuthAction() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  return (action) => {
    if (!isAuthenticated) {
      const redirect = window.location.pathname + window.location.search;
      navigate(`/login?redirect=${encodeURIComponent(redirect)}`);
      return;
    }
    action();
  };
}