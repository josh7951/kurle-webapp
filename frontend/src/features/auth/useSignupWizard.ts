import { useCallback, useMemo, useState } from 'react';

import {
  getDateOfBirthBounds,
  getPasswordRequirements,
  sanitizePhoneInput,
  validateDateOfBirth,
  validateEmail,
  validatePassword,
  validatePasswordConfirmation,
  validatePhoneNumber,
  validateRequiredText,
  type DateOfBirthBounds,
  type PasswordRequirement,
  type ValidationResult,
} from './signupValidation';
import { useSignupField, type SignupFieldState } from './useSignupField';

/** 1 = account credentials, 2 = role-specific details. */
export type SignupPhase = 1 | 2;

/** The phase-1 fields every role signs up with. */
export type CredentialFields = {
  email: SignupFieldState;
  phoneNumber: SignupFieldState;
  password: SignupFieldState;
  confirmPassword: SignupFieldState;
};

/** The phase-2 fields every role signs up with. */
export type SharedDetailFields = {
  fullName: SignupFieldState;
  dateOfBirth: SignupFieldState;
};

export type CredentialValidation = Record<keyof CredentialFields, ValidationResult>;
export type SharedDetailValidation = Record<keyof SharedDetailFields, ValidationResult>;

/** Account-level values every role posts, normalized for the API. */
export type CredentialValues = {
  email: string;
  /** Digits only, ready for the API. */
  phoneNumber: string;
  password: string;
  fullName: string;
  dateOfBirth: string;
};

export type TermsState = {
  accepted: boolean;
  touched: boolean;
  isValid: boolean;
  setAccepted: (accepted: boolean) => void;
  markTouched: () => void;
};

export type SignupWizard = {
  phase: SignupPhase;
  credentialFields: CredentialFields;
  sharedDetailFields: SharedDetailFields;
  credentialValidation: CredentialValidation;
  sharedDetailValidation: SharedDetailValidation;
  passwordRequirements: PasswordRequirement[];
  dateOfBirthBounds: DateOfBirthBounds;
  terms: TermsState;
  isCredentialsPhaseValid: boolean;
  /** True after a submit attempt failed, used to show the form-level error. */
  hasFailedSubmit: boolean;
  /** Advances to phase 2 when valid; otherwise reveals every phase 1 error. */
  submitCredentialsPhase: () => void;
  goToCredentialsPhase: () => void;
  /** Marks the shared phase-2 fields touched. Roles call this alongside their own fields. */
  markSharedDetailsTouched: () => void;
  /** Gates a details-phase submit on validity and records the failure for the form-level error. */
  completeDetailsPhase: <TValues>(isValid: boolean, buildValues: () => TValues) => TValues | null;
  credentialValues: () => CredentialValues;
};

/**
 * Owns every part of the two-phase signup wizard that does not depend on the role:
 * the credential fields, full name and date of birth, terms acceptance, and phase navigation.
 *
 * Role hooks compose this and contribute only their own profile fields, so a change to
 * the shared rules lands in both the client and stylist flows at once.
 */
export function useSignupWizard(): SignupWizard {
  const [phase, setPhase] = useState<SignupPhase>(1);
  const [hasFailedSubmit, setHasFailedSubmit] = useState(false);

  const email = useSignupField();
  const phoneNumber = useSignupField('', sanitizePhoneInput);
  const password = useSignupField();
  const confirmPassword = useSignupField();
  const fullName = useSignupField();
  const dateOfBirth = useSignupField();

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [termsTouched, setTermsTouched] = useState(false);

  // Bounds are pinned for the lifetime of the page so the date input's min/max
  // never shift mid-session.
  const dateOfBirthBounds = useMemo(() => getDateOfBirthBounds(), []);

  const passwordRequirements = getPasswordRequirements(password.value);

  const credentialValidation: CredentialValidation = {
    email: validateEmail(email.value),
    phoneNumber: validatePhoneNumber(phoneNumber.value),
    password: validatePassword(password.value),
    confirmPassword: validatePasswordConfirmation(password.value, confirmPassword.value),
  };

  const sharedDetailValidation: SharedDetailValidation = {
    fullName: validateRequiredText(fullName.value, 'Full name'),
    dateOfBirth: validateDateOfBirth(dateOfBirth.value, dateOfBirthBounds),
  };

  const isCredentialsPhaseValid =
    credentialValidation.email.isValid &&
    credentialValidation.phoneNumber.isValid &&
    credentialValidation.password.isValid &&
    credentialValidation.confirmPassword.isValid;

  const markTermsTouched = useCallback(() => setTermsTouched(true), []);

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

  const goToCredentialsPhase = () => {
    setHasFailedSubmit(false);
    setPhase(1);
  };

  // Submission marks every field in the current phase as touched so an
  // invalid submit exposes all actionable errors at once.
  const markSharedDetailsTouched = () => {
    fullName.markTouched();
    dateOfBirth.markTouched();
    setTermsTouched(true);
  };

  const completeDetailsPhase = <TValues>(isValid: boolean, buildValues: () => TValues) => {
    if (!isValid) {
      setHasFailedSubmit(true);
      return null;
    }

    setHasFailedSubmit(false);
    return buildValues();
  };

  return {
    phase,
    credentialFields: { email, phoneNumber, password, confirmPassword },
    sharedDetailFields: { fullName, dateOfBirth },
    credentialValidation,
    sharedDetailValidation,
    passwordRequirements,
    dateOfBirthBounds,
    terms: {
      accepted: acceptedTerms,
      touched: termsTouched,
      isValid: acceptedTerms,
      setAccepted: setAcceptedTerms,
      markTouched: markTermsTouched,
    },
    isCredentialsPhaseValid,
    hasFailedSubmit,
    submitCredentialsPhase,
    goToCredentialsPhase,
    markSharedDetailsTouched,
    completeDetailsPhase,
    credentialValues: () => ({
      email: email.value.trim(),
      phoneNumber: phoneNumber.value.replace(/\D/g, ''),
      password: password.value,
      fullName: fullName.value.trim(),
      dateOfBirth: dateOfBirth.value,
    }),
  };
}
