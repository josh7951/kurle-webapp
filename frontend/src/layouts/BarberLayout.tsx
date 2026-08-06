import { Navigate, Outlet } from 'react-router';
import { Store } from 'lucide-react';

import { useAuth } from '../features/auth/AuthContext';
import { BarberProvider } from '../features/barber/BarberContext';
import { BarberBottomNav, BarberTopNav } from '../features/barber/BarberNav';

/**
 * Shell for the barber / business console. Mirrors AppLayout but swaps in the
 * business navigation, so the client tabs are never visible in business mode.
 */
export function BarberLayout() {
  const { isAuthenticated, user, switchRole } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  // Deep links land here as a CLIENT; ask before flipping the mock role rather
  // than switching as a render side effect.
  if (user?.role !== 'BARBER') {
    return (
      <div className="app-main">
        <div className="container px-4 py-6" style={{ maxWidth: '28rem' }}>
          <div className="box has-text-centered">
            <Store size={32} className="has-text-primary" />
            <h1 className="title is-5 mt-3 mb-2">Business view</h1>
            <p className="is-size-7 has-text-grey mb-4">
              Switch to the business console to manage requests, your shop profile, and payments.
              You can switch back to the client app at any time.
            </p>
            <button className="button is-primary is-fullwidth" onClick={() => switchRole('BARBER')}>
              Enter business view
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <BarberProvider>
      <div className="app-main">
        <BarberTopNav />
        <Outlet />
        <BarberBottomNav />
      </div>
    </BarberProvider>
  );
}
