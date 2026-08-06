import { Navigate, Outlet } from 'react-router';

import { BottomNav } from '../components/BottomNav';
import { TopNav } from '../components/TopNav';
import { useAuth } from '../features/auth/AuthContext';

/**
 * Shell for the logged-in app: top navbar on desktop (md+),
 * fixed bottom tab bar on phones/tablets (xs/sm).
 */
export function AppLayout() {
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="app-main">
      <TopNav />
      <Outlet />
      <BottomNav />
    </div>
  );
}
