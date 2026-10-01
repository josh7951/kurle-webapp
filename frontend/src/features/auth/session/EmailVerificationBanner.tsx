import { useState } from 'react';

import { resendVerificationEmail } from '../verify-email/verifyEmailApi';

import { normalizeRole, type AppRole } from './roleRoutes';
import { useAuth } from './useAuth';

type ResendState = 'idle' | 'sending' | 'sent' | 'failed';

/** What each role loses until it verifies, so the prompt names a consequence they care about. */
const PROMPT_BY_ROLE: Record<AppRole, string> = {
  client: 'Verify your email address to book appointments.',
  stylist: 'Verify your email address to accept bookings.',
  admin: 'Verify your email address to finish setting up your account.',
};

/**
 * Reminds a signed-in user to verify their email.
 *
 * Verification does not block sign-in; it gates privileged actions, so the prompt follows the user
 * into the app instead of stopping them at the door.
 */
export function EmailVerificationBanner() {
  const { user } = useAuth();
  const [state, setState] = useState<ResendState>('idle');

  if (!user || user.isEmailVerified) {
    return null;
  }

  const resend = async () => {
    setState('sending');

    try {
      await resendVerificationEmail(user.email);
      setState('sent');
    } catch {
      setState('failed');
    }
  };

  return (
    <div className="verification-banner" role="status">
      <p className="verification-banner-message">{PROMPT_BY_ROLE[normalizeRole(user.role)]}</p>
      <p className="verification-banner-note">We sent a link to {user.email}.</p>
      {state === 'sent' ? (
        <p className="verification-banner-note">A new verification link is on its way.</p>
      ) : (
        <button
          type="button"
          className="verification-banner-action"
          onClick={() => void resend()}
          disabled={state === 'sending'}
        >
          {state === 'sending' ? 'Sending...' : 'Resend verification email'}
        </button>
      )}
      {state === 'failed' && (
        <p className="verification-banner-note">
          We could not send that email just now. Please try again shortly.
        </p>
      )}
    </div>
  );
}
