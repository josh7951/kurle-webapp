/* global fetch */

import type { ApiProblemDetails, ClientRegisterRequest, UserResponse } from '../../../types/auth';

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
      // Some server or proxy failures have no JSON body.
    }

    throw new ClientSignupApiError(response.status, problem);
  }

  return (await response.json()) as UserResponse;
}
