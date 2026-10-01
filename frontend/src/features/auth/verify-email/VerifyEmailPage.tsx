import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router';

import { BrandLogo } from '../../shared/BrandLogo';
import { useAuth } from '../session/useAuth';

import { resendVerificationEmail, verifyEmail, VerifyEmailApiError } from './verifyEmailApi';

type VerificationStatus = 'pending' | 'success' | 'error' | 'unavailable';
type ResendStatus = 'idle' | 'submitting' | 'sent' | 'failed';

const STATUS_COPY: Record<VerificationStatus, { heading: string; body: string }> = {
  pending: {
    heading: 'Verifying your email...',
    body: 'Hang tight while we confirm your verification link.',
  },
  success: {
    heading: 'Email verified successfully!',
    body: 'Your email has been verified successfully.',
  },
  error: {
    heading: 'We could not verify your email',
    body: 'This verification link is invalid or has expired. Enter your email below to get a new one.',
  },
  unavailable: {
    heading: 'We could not verify your email right now',
    body: 'Something went wrong on our end. Try the link again, or request a new one below.',
  },
};

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const { status: sessionStatus, refresh } = useAuth();
  const [status, setStatus] = useState<VerificationStatus>('pending');
  const [resendEmail, setResendEmail] = useState('');
  const [resendStatus, setResendStatus] = useState<ResendStatus>('idle');
  // Shared across StrictMode's dev-only double-invoke of mount effects so both invocations attach
  // result handlers to the same request instead of the second firing a duplicate redeem call.
  const inFlightRef = useRef<{ token: string; promise: Promise<void> } | null>(null);

  useEffect(() => {
    if (!token) {
      setStatus('error');
      return;
    }

    let isCancelled = false;

    let inFlight = inFlightRef.current;
    if (!inFlight || inFlight.token !== token) {
      inFlight = { token, promise: verifyEmail(token) };
      inFlightRef.current = inFlight;
    }

    inFlight.promise
      .then(() => {
        if (!isCancelled) {
          setStatus('success');

          // An already-signed-in user is carrying a session that still reads as unverified;
          // re-reading it here clears the reminder banner without a full page reload.
          void refresh();
        }
      })
      .catch((error: unknown) => {
        if (isCancelled) {
          return;
        }

        // Non-VerifyEmailApiError failures (e.g. a network error from fetch) aren't tied to the
        // token's validity, so treat them as transient instead of throwing an unhandled rejection.
        if (!(error instanceof VerifyEmailApiError)) {
          setStatus('unavailable');
          return;
        }

        // 400 means the token itself is bad; 429/5xx are transient and not the link's fault.
        setStatus(error.status === 400 ? 'error' : 'unavailable');
      });

    return () => {
      isCancelled = true;
    };
  }, [token, refresh]);

  const submitResend = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedEmail = resendEmail.trim();
    if (!trimmedEmail || resendStatus === 'submitting') {
      return;
    }

    setResendStatus('submitting');

    try {
      await resendVerificationEmail(trimmedEmail);
      setResendStatus('sent');
    } catch {
      setResendStatus('failed');
    }
  };

  const copy = STATUS_COPY[status];
  // Only shown once the original token has proven unusable; a success needs no replacement link.
  const canResend = status === 'error' || status === 'unavailable';
  // Signing up signs the user in, so whoever follows the link is often already authenticated.
  const isSignedIn = sessionStatus === 'authenticated';

  return (
    <main className="signup-page verify-email-page" aria-labelledby="verify-email-heading">
      <div className="verify-email-card" role="status" aria-live="polite" aria-atomic="true">
        <BrandLogo className="signup-brand" imageClassName="signup-brand-image" />
        <h1 id="verify-email-heading">{copy.heading}</h1>
        <p>
          {copy.body}
          {status === 'success'
            ? isSignedIn
              ? ' You are all set.'
              : ' You can now log in.'
            : null}
        </p>
        {canResend ? (
          resendStatus === 'sent' ? (
            <p className="verify-email-resend-confirmation">
              If an account exists for that address, a new verification link is on its way.
            </p>
          ) : (
            <form className="verify-email-resend-form" onSubmit={submitResend}>
              <label className="verify-email-resend-label" htmlFor="verify-email-resend-address">
                Email address
              </label>
              <input
                id="verify-email-resend-address"
                className="verify-email-resend-input"
                type="email"
                autoComplete="email"
                placeholder="example@kurleuni.com"
                value={resendEmail}
                onChange={(event) => setResendEmail(event.target.value)}
                required
              />
              <button
                className="signup-flow-button"
                type="submit"
                disabled={resendStatus === 'submitting'}
              >
                {resendStatus === 'submitting' ? 'Sending...' : 'Resend verification email'}
              </button>
              {resendStatus === 'failed' ? (
                <p className="verify-email-resend-error" role="alert">
                  We could not send that right now. Please try again in a moment.
                </p>
              ) : null}
            </form>
          )
        ) : null}
        {status !== 'pending' ? (
          <div className="verify-email-actions">
            <Link
              className="signup-flow-button verify-email-link"
              to={isSignedIn ? '/home' : '/login'}
            >
              {isSignedIn ? 'Continue to Kurle' : 'Continue to login'}
            </Link>
          </div>
        ) : null}
      </div>
    </main>
  );
}
