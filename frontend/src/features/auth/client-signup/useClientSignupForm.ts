import { useMemo, useState } from 'react';

import {
  getDateOfBirthBounds,
  getPasswordRequirements,
  sanitizePhoneInput,
  sanitizeZipInput,
  validateDateOfBirth,
  validateEmail,
  validatePassword,
  validatePasswordConfirmation,
  validatePhoneNumber,
  validateRequiredText,
  validateZipCode,
  type DateOfBirthBounds,
  type PasswordRequirement,
  type ValidationResult,
} from '../signupValidation';
import { useSignupField, type SignupFieldState } from '../useSignupField';

/** 1 = account credentials, 2 = personal details. */
export type SignupPhase = 1 | 2;

export type ClientSignupFields = {
  email: SignupFieldState;
  phoneNumber: SignupFieldState;
  password: SignupFieldState;
  confirmPassword: SignupFieldState;
  fullName: SignupFieldState;
  displayName: SignupFieldState;
  dateOfBirth: SignupFieldState;
  zipCode: SignupFieldState;
};

export type ClientSignupValidation = Record<keyof ClientSignupFields, ValidationResult>;

/**
 * Normalized payload handed to the caller once every phase passes validation.
 *
 * A stylist form should return the equivalent role-specific payload from its
 * final submit method rather than passing raw display values to the API.
 */
export type ClientSignupValues = {
  email: string;
  /** Digits only, ready for the API. */
  phoneNumber: string;
  password: string;
  fullName: string;
  displayName: string;
  dateOfBirth: string;
  zipCode: string;
  acceptedTerms: true;
};

export type ClientSignupForm = {
  phase: SignupPhase;
  fields: ClientSignupFields;
  validation: ClientSignupValidation;
  passwordRequirements: PasswordRequirement[];
  dateOfBirthBounds: DateOfBirthBounds;
  terms: {
    accepted: boolean;
    touched: boolean;
    isValid: boolean;
    setAccepted: (accepted: boolean) => void;
    markTouched: () => void;
  };
  isCredentialsPhaseValid: boolean;
  isDetailsPhaseValid: boolean;
  /** True after a submit attempt failed, used to show the form-level error. */
  hasFailedSubmit: boolean;
  /** Advances to phase 2 when valid; otherwise reveals every phase 1 error. */
  submitCredentialsPhase: () => void;
  /** Returns the normalized payload when valid; otherwise reveals every phase 2 error. */
  submitDetailsPhase: () => ClientSignupValues | null;
  goToCredentialsPhase: () => void;
};

/**
 * Single source of truth for the two-phase client signup wizard: field state,
 * derived validation, phase navigation and the final payload.
 *
 * Keeping this outside the page component lets the phase forms stay purely
 * presentational and makes the rules easy to swap for a schema library later.
 */
export function useClientSignupForm(): ClientSignupForm {
  const [phase, setPhase] = useState<SignupPhase>(1);
  const [hasFailedSubmit, setHasFailedSubmit] = useState(false);

  const email = useSignupField();
  const phoneNumber = useSignupField('', sanitizePhoneInput);
  const password = useSignupField();
  const confirmPassword = useSignupField();
  const fullName = useSignupField();
  const displayName = useSignupField();
  const dateOfBirth = useSignupField();
  const zipCode = useSignupField('', sanitizeZipInput);

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [termsTouched, setTermsTouched] = useState(false);

  // Bounds are pinned for the lifetime of the page so the date input's min/max
  // never shift mid-session.
  const dateOfBirthBounds = useMemo(() => getDateOfBirthBounds(), []);

  const passwordRequirements = getPasswordRequirements(password.value);

  const validation: ClientSignupValidation = {
    email: validateEmail(email.value),
    phoneNumber: validatePhoneNumber(phoneNumber.value),
    password: validatePassword(password.value),
    confirmPassword: validatePasswordConfirmation(password.value, confirmPassword.value),
    fullName: validateRequiredText(fullName.value, 'Full name'),
    displayName: validateRequiredText(displayName.value, 'Display name'),
    dateOfBirth: validateDateOfBirth(dateOfBirth.value, dateOfBirthBounds),
    zipCode: validateZipCode(zipCode.value),
  };

  const isCredentialsPhaseValid =
    validation.email.isValid &&
    validation.phoneNumber.isValid &&
    validation.password.isValid &&
    validation.confirmPassword.isValid;

  const isDetailsPhaseValid =
    validation.fullName.isValid &&
    validation.displayName.isValid &&
    validation.dateOfBirth.isValid &&
    validation.zipCode.isValid &&
    acceptedTerms;

  const submitCredentialsPhase = () => {
    email.markTouched();
    phoneNumber.markTouched();
    password.markTouched();
    confirmPassword.markTouched();

    if (!isCredentialsPhaseValid) {
      setHasFailedSubmit(true);
      return;
    }

    setHasFailedSubmit(false);
    setPhase(2);
  };

  // Submission marks every field in the current phase as touched so an
  // invalid submit exposes all actionable errors at once.
  const submitDetailsPhase = (): ClientSignupValues | null => {
    fullName.markTouched();
    displayName.markTouched();
    dateOfBirth.markTouched();
    zipCode.markTouched();
    setTermsTouched(true);

    if (!isDetailsPhaseValid) {
      setHasFailedSubmit(true);
      return null;
    }

    setHasFailedSubmit(false);

    return {
      email: email.value.trim(),
      phoneNumber: phoneNumber.value.replace(/\D/g, ''),
      password: password.value,
      fullName: fullName.value.trim(),
      displayName: displayName.value.trim(),
      dateOfBirth: dateOfBirth.value,
      zipCode: zipCode.value.trim(),
      acceptedTerms: true,
    };
  };

  const goToCredentialsPhase = () => {
    setHasFailedSubmit(false);
    setPhase(1);
  };

  return {
    phase,
    fields: {
      email,
      phoneNumber,
      password,
      confirmPassword,
      fullName,
      displayName,
      dateOfBirth,
      zipCode,
    },
    validation,
    passwordRequirements,
    dateOfBirthBounds,
    terms: {
      accepted: acceptedTerms,
      touched: termsTouched,
      isValid: acceptedTerms,
      setAccepted: setAcceptedTerms,
      markTouched: () => setTermsTouched(true),
    },
    isCredentialsPhaseValid,
    isDetailsPhaseValid,
    hasFailedSubmit,
    submitCredentialsPhase,
    submitDetailsPhase,
    goToCredentialsPhase,
  };
}
