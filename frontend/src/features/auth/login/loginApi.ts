import type { ApiProblemDetails, LoginRequest, UserResponse } from '../../../types/auth';

/**
 * Represents a non-2xx response from the login endpoint, including any backend validation
 * messages that can be associated with individual fields.
 */
export class LoginApiError extends Error {
  readonly status: number;
  readonly fieldErrors: Record<string, string[]>;

  constructor(status: number, problem: ApiProblemDetails) {
    super(problem.message ?? problem.detail ?? problem.title ?? 'Unable to sign you in.');
    this.name = 'LoginApiError';
    this.status = status;
    this.fieldErrors = problem.errors ?? {};
  }
}

/**
 * Signs in and establishes the session.
 *
 * On success the backend returns an HttpOnly cookie that the browser stores and attaches to later
 * requests, so nothing sensitive is returned to or held by JavaScript.
 */
export async function login(payload: LoginRequest): Promise<UserResponse> {
  const response = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let problem: ApiProblemDetails = {};

    try {
      problem = (await response.json()) as ApiProblemDetails;
    } catch {
      // The response may be empty or non-JSON; retain the generic error message below.
    }

    throw new LoginApiError(response.status, problem);
  }

  return (await response.json()) as UserResponse;
}
