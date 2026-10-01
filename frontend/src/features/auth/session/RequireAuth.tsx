import { Navigate, Outlet, useLocation } from 'react-router';

import { useAuth } from './useAuth';

/** Gates a route subtree on having any session at all. */
export function RequireAuth() {
  const { status, refresh } = useAuth();
  const location = useLocation();

  if (status === 'loading') {
    return <div className="session-loading" role="status" aria-live="polite" aria-busy="true" />;
  }

  // The session could not be read, which is not the same as not having one; sending the user to
  // the login page here would discard a cookie that is probably still valid.
  if (status === 'unavailable') {
    return (
      <main className="session-error" aria-labelledby="session-error-heading">
        <h1 id="session-error-heading" className="heading-three">
          We could not reach your account
        </h1>
        <p className="body-three">
          Check your connection and try again. You will not need to sign in again if your session is
          still active.
        </p>
        <button type="button" className="session-error-retry" onClick={() => void refresh()}>
          Try again
        </button>
      </main>
    );
  }

  if (status === 'anonymous') {
    // `from` lets the login page return the user to the page they originally asked for.
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
}
