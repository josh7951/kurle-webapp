import { Navigate, Outlet, useLocation } from 'react-router';

import { useAuth } from './useAuth';

/** Gates a route subtree on having any session at all. */
export function RequireAuth() {
  const { status } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return <div className="session-loading" role="status" aria-live="polite" aria-busy="true" />;
  }

  if (status === 'anonymous') {
    // `from` lets the login page return the user to the page they originally asked for.
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
