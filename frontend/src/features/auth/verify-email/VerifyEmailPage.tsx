import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';

import { BrandLogo } from '../../shared/BrandLogo';

import { verifyEmail, VerifyEmailApiError } from './verifyEmailApi';

type VerificationStatus = 'pending' | 'success' | 'error';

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
};

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const [status, setStatus] = useState<VerificationStatus>('pending');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      return;
    }

    let isCancelled = false;

    verifyEmail(token)
      .then(() => {
        if (!isCancelled) {
          setStatus('success');
        }
      })
      .catch((error: unknown) => {
        if (!isCancelled) {
          setStatus('error');
        }

        if (!(error instanceof VerifyEmailApiError)) {
          throw error;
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
