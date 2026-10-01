import { Navigate, Outlet } from 'react-router';

import { homePathForUser, normalizeRole, type AppRole } from './roleRoutes';
import { useAuth } from './useAuth';

/**
 * Gates a route subtree on the signed-in user's role.
 *
 * Must sit inside `RequireAuth`, which guarantees a user is present.
 */
export function RequireRole({ allow }: { allow: AppRole[] }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Wrong role sends them to their own home rather than to login: they are signed in, just misrouted.
  return allow.includes(normalizeRole(user.role)) ? (
    <Outlet />
  ) : (
    <Navigate to={homePathForUser(user)} replace />
  );
}
