import { useNavigate } from 'react-router';

import { useAuth } from '../auth/session/useAuth';

/** Signs the user out and returns them to the landing page. */
export function SignOutButton() {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const handleClick = async () => {
    await signOut();
    navigate('/', { replace: true });
  };

  return (
    <button type="button" className="sign-out-button" onClick={() => void handleClick()}>
      Sign Out
    </button>
  );
}
