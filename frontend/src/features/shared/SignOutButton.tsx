import { useState } from 'react';
import { useNavigate } from 'react-router';

import { useAuth } from '../auth/session/useAuth';

/** Signs the user out and returns them to the landing page. */
export function SignOutButton() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const [hasFailed, setHasFailed] = useState(false);

  const handleClick = async () => {
    setHasFailed(false);

    try {
      await signOut();
      navigate('/', { replace: true });
    } catch {
      // The cookie is still live, so saying "signed out" here would be a lie on a shared computer.
      setHasFailed(true);
    }
  };

  return (
    <div className="sign-out">
      <button type="button" className="sign-out-button" onClick={() => void handleClick()}>
        Sign Out
      </button>
      {hasFailed ? (
        <p className="sign-out-error" role="alert">
          We could not sign you out. Please try again.
        </p>
      ) : null}
    </div>
  );
}
