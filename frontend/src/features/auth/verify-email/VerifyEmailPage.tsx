import { useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router';

import { BrandLogo } from '../../shared/BrandLogo';

import { verifyEmail, VerifyEmailApiError } from './verifyEmailApi';

type VerificationStatus = 'pending' | 'success' | 'error' | 'unavailable';

const STATUS_COPY: Record<VerificationStatus, { heading: string; body: string }> = {
  pending: {
    heading: 'Verifying your email...',
    body: 'Hang tight while we confirm your verification link.',
  },
  success: {
    heading: 'Email verified successfully!',
    body: 'Your email has been verified successfully. You can now proceed to log in.',
  },
  error: {
    heading: 'We could not verify your email',
    body: 'This verification link is invalid or has expired. Request a new one from the login page.',
  },
  unavailable: {
    heading: 'We could not verify your email right now',
    body: 'Something went wrong on our end. Please try the link again in a few minutes.',
  },
};

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState<VerificationStatus>('pending');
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
  }, [token]);

  const copy = STATUS_COPY[status];

  return (
    <main className="signup-page verify-email-page" aria-labelledby="verify-email-heading">
      <div className="verify-email-card" role="status" aria-live="polite" aria-atomic="true">
        <BrandLogo className="signup-brand" imageClassName="signup-brand-image" />
        <h1 id="verify-email-heading">{copy.heading}</h1>
        <p>{copy.body}</p>
        {status !== 'pending' ? (
          <div className="verify-email-actions">
            <Link className="signup-flow-button verify-email-link" to="/login">
              Continue to login
            </Link>
          </div>
        ) : null}
      </div>
    </main>
  );
}
