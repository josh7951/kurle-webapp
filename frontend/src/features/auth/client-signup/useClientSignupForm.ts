import {
  sanitizeZipInput,
  validateRequiredText,
  validateZipCode,
  type DateOfBirthBounds,
  type PasswordRequirement,
  type ValidationResult,
} from '../signupValidation';
import { useSignupField, type SignupFieldState } from '../useSignupField';
import {
  useSignupWizard,
  type CredentialFields,
  type SharedDetailFields,
  type SignupPhase,
  type TermsState,
} from '../useSignupWizard';

export type ClientSignupFields = CredentialFields &
  SharedDetailFields & {
    displayName: SignupFieldState;
    zipCode: SignupFieldState;
  };

export type ClientSignupValidation = Record<keyof ClientSignupFields, ValidationResult>;

/**
 * Normalized payload handed to the caller once every phase passes validation.
 *
 * Mirrors `ClientRegisterDto` on the backend, so the form never passes raw
 * display values to the API.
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
  terms: TermsState;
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
 * Single source of truth for the two-phase client signup wizard.
 *
 * Everything role-independent comes from `useSignupWizard`; this hook adds only
 * the client profile fields and the final payload shape.
 */
export function useClientSignupForm(): ClientSignupForm {
  const wizard = useSignupWizard();

  const displayName = useSignupField();
  const zipCode = useSignupField('', sanitizeZipInput);

  const fields: ClientSignupFields = {
    ...wizard.credentialFields,
    ...wizard.sharedDetailFields,
    displayName,
    zipCode,
  };

  const validation: ClientSignupValidation = {
    ...wizard.credentialValidation,
    ...wizard.sharedDetailValidation,
    displayName: validateRequiredText(displayName.value, 'Display name'),
    zipCode: validateZipCode(zipCode.value),
  };

  const isDetailsPhaseValid =
    validation.fullName.isValid &&
    validation.displayName.isValid &&
    validation.dateOfBirth.isValid &&
    validation.zipCode.isValid &&
    wizard.terms.accepted;

  const submitDetailsPhase = (): ClientSignupValues | null => {
    wizard.markSharedDetailsTouched();
    displayName.markTouched();
    zipCode.markTouched();

    return wizard.completeDetailsPhase(isDetailsPhaseValid, () => ({
      ...wizard.credentialValues(),
      displayName: displayName.value.trim(),
      zipCode: zipCode.value.trim(),
      acceptedTerms: true as const,
    }));
  };

  return {
    phase: wizard.phase,
    fields,
    validation,
    passwordRequirements: wizard.passwordRequirements,
    dateOfBirthBounds: wizard.dateOfBirthBounds,
    terms: wizard.terms,
    isCredentialsPhaseValid: wizard.isCredentialsPhaseValid,
    isDetailsPhaseValid,
    hasFailedSubmit: wizard.hasFailedSubmit,
    submitCredentialsPhase: wizard.submitCredentialsPhase,
    submitDetailsPhase,
    goToCredentialsPhase: wizard.goToCredentialsPhase,
  };
}
