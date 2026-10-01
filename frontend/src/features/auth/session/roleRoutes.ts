import type { UserResponse } from '../../../types/auth';

export type AppRole = 'client' | 'stylist' | 'admin';

/** Mirrors the ordinals of the backend `UserRole` enum. */
const ROLE_BY_ORDINAL: Record<number, AppRole> = {
  0: 'client',
  1: 'stylist',
  2: 'admin',
};

const HOME_PATH_BY_ROLE: Record<AppRole, string> = {
  client: '/client',
  stylist: '/stylist',
  admin: '/admin',
};

/**
 * Resolves a role from either representation the API may send.
 *
 * `UserRole` serializes as a number by default, but a future `JsonStringEnumConverter` would make it
 * a name, so both are accepted and every guard compares the same normalized value.
 */
export function normalizeRole(role: UserResponse['role']): AppRole {
  if (typeof role === 'number') {
    return ROLE_BY_ORDINAL[role] ?? 'client';
  }

  const name = role.trim().toLowerCase();

  return name === 'stylist' || name === 'admin' || name === 'client' ? name : 'client';
}

export function homePathForRole(role: AppRole): string {
  return HOME_PATH_BY_ROLE[role];
}

export function homePathForUser(user: UserResponse): string {
  return homePathForRole(normalizeRole(user.role));
}
