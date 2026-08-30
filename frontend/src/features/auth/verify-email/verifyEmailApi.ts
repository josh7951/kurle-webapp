export class VerifyEmailApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message || 'Unable to verify your email address.');
    this.name = 'VerifyEmailApiError';
    this.status = status;
  }
}

export async function verifyEmail(token: string): Promise<void> {
  const response = await fetch(`/api/users/verify-email?token=${encodeURIComponent(token)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token }),
  });

  if (!response.ok) {
    let message = 'Unable to verify your email address.';

    try {
      const problem = (await response.json()) as { message?: string };
      message = problem.message || message;
    } catch {
      // The response may be empty or non-JSON; retain the generic error message above.
    }
    throw new VerifyEmailApiError(response.status, message);
  }
}

export async function resendVerificationEmail(email: string): Promise<void> {
  const response = await fetch('/api/users/resend-verification-email', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  if (!response.ok) {
    let message = 'Unable to resend verification email.';

    try {
      const problem = (await response.json()) as { message?: string };
      message = problem.message || message;
    } catch {
      // The response may be empty or non-JSON; retain the generic error message above.
    }
    throw new VerifyEmailApiError(response.status, message);
  }
}
