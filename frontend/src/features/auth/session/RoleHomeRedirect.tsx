import { Navigate } from 'react-router';

import { homePathForUser } from './roleRoutes';
import { useAuth } from './useAuth';

/**
 * Sends a signed-in user to the home page for their role.
 *
 * Routing lives here rather than in the login submit handler so `/home` also works for a bookmark,
 * a direct visit, or a refresh, not only in the moment after signing in.
 */
export function RoleHomeRedirect() {
  const { user } = useAuth();

  return <Navigate to={user ? homePathForUser(user) : '/login'} replace />;
}
