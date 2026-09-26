/**
 * Pure validation and input-sanitizing helpers for the signup flows.
 *
 * These are intentionally free of React state so they can be unit tested in
 * isolation and reused by the stylist flow (and mirrored against the backend
 * contract) without duplicating the rules.
 */

import { isUsStateCode } from './usStates';

export type ValidationResult = {
  isValid: boolean;
  /** User-facing error text. Empty string when the value is valid. */
  message: string;
};

export type PasswordRequirement = {
  label: string;
  met: boolean;
};

export type DateOfBirthBounds = {
  /** Earliest accepted birth date, as `YYYY-MM-DD`. */
  min: string;
  /** Latest accepted birth date, as `YYYY-MM-DD`. */
  max: string;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ZIP_PATTERN = /^\d{5}(-\d{4})?$/;

export const MIN_SIGNUP_AGE_YEARS = 18;
export const MAX_SIGNUP_AGE_YEARS = 120;

/** Digits only, so it covers US (10) through the E.164 maximum (15). */
const MIN_PHONE_DIGITS = 10;
const MAX_PHONE_DIGITS = 15;

/** Length of a fully formatted `(123) 456-7890` value. */
export const PHONE_MAX_LENGTH = 32;
/** Length of a fully formatted `12345-6789` value. */
export const ZIP_MAX_LENGTH = 10;
/** Mirrors `ProfileConstraints.AddressMaxLength` on the backend. */
export const ADDRESS_MAX_LENGTH = 128;
/** Mirrors `ProfileConstraints.CityMaxLength` on the backend. */
export const CITY_MAX_LENGTH = 64;
/** Mirrors `UserConstraints.NameMaxLength`/`ProfileConstraints.DisplayNameMaxLength` on the backend. */
export const NAME_MAX_LENGTH = 100;

const valid = (): ValidationResult => ({ isValid: true, message: '' });
const invalid = (message: string): ValidationResult => ({ isValid: false, message });

/** Keeps digits and the punctuation people naturally type into a phone field. */
export function sanitizePhoneInput(value: string): string {
  return value.replace(/[^\d\s()+-]/g, '').slice(0, PHONE_MAX_LENGTH);
}

/** Keeps digits and the ZIP+4 separator. */
export function sanitizeZipInput(value: string): string {
  return value.replace(/[^\d-]/g, '').slice(0, ZIP_MAX_LENGTH);
}

/**
 * Formats a date as `YYYY-MM-DD` using local time.
 *
 * `Date.prototype.toISOString()` is deliberately avoided because it converts to
 * UTC first, which shifts the calendar day for users west of Greenwich.
 */
export function toIsoDateString(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Birth-date range that satisfies the 18-120 year old age requirement.
 *
 * Computed from UTC calendar fields so the bounds match the backend's
 * `DateOnly.FromDateTime(DateTime.UtcNow)` cutoff; comparing against the
 * browser's local calendar day could disagree with the server by a day
 * around local midnight in non-UTC time zones.
 */
export function getDateOfBirthBounds(today: Date = new Date()): DateOfBirthBounds {
  return {
    min: formatIsoDateUtc(subtractYearsClamped(today, MAX_SIGNUP_AGE_YEARS)),
    max: formatIsoDateUtc(subtractYearsClamped(today, MIN_SIGNUP_AGE_YEARS)),
  };
}

/**
 * Subtracts `years` from `date` using UTC calendar fields, clamping to the last valid day of the
 * target month.
 *
 * Mirrors the backend's `DateOnly.AddYears`, which rolls a leap-day birthday back to
 * February 28 in a non-leap target year instead of forward to March 1.
 */
function subtractYearsClamped(date: Date, years: number): Date {
  const targetYear = date.getUTCFullYear() - years;
  const month = date.getUTCMonth();
  const lastDayOfTargetMonth = new Date(Date.UTC(targetYear, month + 1, 0)).getUTCDate();
  return new Date(Date.UTC(targetYear, month, Math.min(date.getUTCDate(), lastDayOfTargetMonth)));
}

/** Formats a date as `YYYY-MM-DD` using its UTC calendar fields. */
function formatIsoDateUtc(date: Date): string {
  const year = String(date.getUTCFullYear()).padStart(4, '0');
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/** Password rules rendered as a live checklist while the user types. */
export function getPasswordRequirements(password: string): PasswordRequirement[] {
  return [
    { label: 'At least 8 characters', met: password.length >= 8 },
    { label: 'No more than 100 characters', met: password.length <= 100 }, // API max is set to 100
    { label: 'One uppercase letter', met: /[A-Z]/.test(password) },
    { label: 'One lowercase letter', met: /[a-z]/.test(password) },
    { label: 'One number', met: /\d/.test(password) },
    { label: 'One special character', met: /[^A-Za-z0-9]/.test(password) },
  ];
}

export function validateEmail(value: string): ValidationResult {
  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return invalid('Email is required.');
  }

  if (trimmed.length > 254) {
    return invalid('Email must be 254 characters or fewer.');
  }

  return EMAIL_PATTERN.test(trimmed) ? valid() : invalid('Enter a valid email address.');
}

export function validatePhoneNumber(value: string): ValidationResult {
  const digits = value.replace(/\D/g, '');

  if (digits.length === 0) {
    return invalid('Phone number is required.');
  }

  return digits.length >= MIN_PHONE_DIGITS && digits.length <= MAX_PHONE_DIGITS
    ? valid()
    : invalid('Enter a valid phone number.');
}

export function validatePassword(value: string): ValidationResult {
  if (value.length === 0) {
    return invalid('Password is required.');
  }

  const isStrongEnough = getPasswordRequirements(value).every((requirement) => requirement.met);

  return isStrongEnough ? valid() : invalid('Password does not meet the required strength.');
}

export function validatePasswordConfirmation(
  password: string,
  confirmation: string,
): ValidationResult {
  if (confirmation.length === 0) {
    return invalid('Confirm your password.');
  }

  return confirmation === password ? valid() : invalid('Passwords do not match.');
}

export function validateRequiredText(value: string, fieldLabel: string): ValidationResult {
  return value.trim().length > 0 ? valid() : invalid(`${fieldLabel} is required.`);
}

/**
 * `<input type="date">` always yields `YYYY-MM-DD` (or an empty string), so the
 * bounds can be compared lexicographically without parsing back into a `Date`.
 */
export function validateDateOfBirth(value: string, bounds: DateOfBirthBounds): ValidationResult {
  if (value.trim().length === 0) {
    return invalid('Date of birth is required.');
  }

  if (value > bounds.max) {
    return invalid(`You must be ${MIN_SIGNUP_AGE_YEARS} or older to sign up.`);
  }

  return value < bounds.min ? invalid('Enter a valid birth date.') : valid();
}

export function validateZipCode(value: string): ValidationResult {
  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return invalid('Zip code is required.');
  }

  return ZIP_PATTERN.test(trimmed) ? valid() : invalid('Enter a valid 5-digit ZIP code.');
}

/** Mirrors `ProfileConstraints.StateCodePattern` on the backend. */
export function validateStateCode(value: string): ValidationResult {
  const trimmed = value.trim();

  if (trimmed.length === 0) {
    return invalid('State is required.');
  }

  return isUsStateCode(trimmed.toUpperCase()) ? valid() : invalid('Select a valid state.');
}
