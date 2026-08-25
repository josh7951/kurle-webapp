/* global fetch */

import type { ApiProblemDetails, ClientRegisterRequest, UserResponse } from '../../../types/auth';

/**
 * Represents a non-2xx response from the signup endpoint, including any
 * backend validation messages that can be associated with individual fields.
 */
export class ClientSignupApiError extends Error {
  readonly status: number;
  readonly fieldErrors: Record<string, string[]>;

  constructor(status: number, problem: ApiProblemDetails) {
    super(problem.message ?? problem.detail ?? problem.title ?? 'Unable to create your account.');
    this.name = 'ClientSignupApiError';
    this.status = status;
    this.fieldErrors = problem.errors ?? {};
  }
}

/**
 * Creates a client account through the backend signup endpoint.
 *
 * The caller should validate and normalize the form values before calling
 * this function. Backend errors are exposed as ClientSignupApiError so the
 * form can show a general message and field-level messages independently.
 */
export async function registerClient(payload: ClientRegisterRequest): Promise<UserResponse> {
  const response = await fetch('/api/users/client', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let problem: ApiProblemDetails = {};

    try {
      problem = (await response.json()) as ApiProblemDetails;
    } catch {
      // The response may be empty or non-JSON; retain the generic error message below.
    }

    throw new ClientSignupApiError(response.status, problem);
  }

  return (await response.json()) as UserResponse;
}
