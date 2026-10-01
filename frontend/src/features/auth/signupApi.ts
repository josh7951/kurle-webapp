import type {
  ApiProblemDetails,
  ClientRegisterRequest,
  StylistRegisterRequest,
  UserResponse,
} from '../../types/auth';

/**
 * Represents a non-2xx response from a signup endpoint, including any
 * backend validation messages that can be associated with individual fields.
 */
export class SignupApiError extends Error {
  readonly status: number;
  readonly fieldErrors: Record<string, string[]>;

  constructor(status: number, problem: ApiProblemDetails) {
    super(problem.message ?? problem.detail ?? problem.title ?? 'Unable to create your account.');
    this.name = 'SignupApiError';
    this.status = status;
    this.fieldErrors = problem.errors ?? {};
  }
}

/**
 * Creates an account through the backend signup endpoint for the given role.
 *
 * The caller should validate and normalize the form values before calling this
 * function. Backend errors are exposed as SignupApiError so the form can show a
 * general message and field-level messages independently.
 */
async function register(
  role: 'client' | 'stylist',
  payload: ClientRegisterRequest | StylistRegisterRequest,
): Promise<UserResponse> {
  const response = await fetch(`/api/users/register/${role}`, {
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

    throw new SignupApiError(response.status, problem);
  }

  return (await response.json()) as UserResponse;
}

export const registerClient = (payload: ClientRegisterRequest): Promise<UserResponse> =>
  register('client', payload);

export const registerStylist = (payload: StylistRegisterRequest): Promise<UserResponse> =>
  register('stylist', payload);
