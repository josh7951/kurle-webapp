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
  // Guards against StrictMode's dev-only double-invoke of mount effects: without it, two redeem
  // requests fire for the same token and the second sees it as already consumed.
  const requestedTokenRef = useRef<string | null>(null);

  useEffect(() => {
    if (!token) {
      setStatus('error');
      return;
    }

    if (requestedTokenRef.current === token) {
      return;
    }

    requestedTokenRef.current = token;

    let isCancelled = false;

    verifyEmail(token)
      .then(() => {
        if (!isCancelled) {
          setStatus('success');
        }
      })
      .catch((error: unknown) => {
        if (!(error instanceof VerifyEmailApiError)) {
          throw error;
        }

        if (!isCancelled) {
          // 400 means the token itself is bad; 429/5xx are transient and not the link's fault.
          setStatus(error.status === 400 ? 'error' : 'unavailable');
        }
      });

    return () => {
      isCancelled = true;
    };
  }, [token]);

  const copy = STATUS_COPY[status];

  return (
    <main className="signup-page verify-email-page" aria-labelledby="verify-email-heading">
      <div className="verify-email-card">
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
