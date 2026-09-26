import {
  sanitizeZipInput,
  validateRequiredText,
  validateStateCode,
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

export type StylistSignupFields = CredentialFields &
  SharedDetailFields & {
    businessName: SignupFieldState;
    businessAddress: SignupFieldState;
    businessCity: SignupFieldState;
    businessState: SignupFieldState;
    businessZipCode: SignupFieldState;
  };

export type StylistSignupValidation = Record<keyof StylistSignupFields, ValidationResult>;

/**
 * Normalized payload handed to the caller once every phase passes validation.
 *
 * Mirrors `StylistRegisterDto` on the backend: the account-level phone is posted
 * as the business phone number, which is the only credential the DTO renames.
 */
export type StylistSignupValues = {
  email: string;
  password: string;
  fullName: string;
  dateOfBirth: string;
  businessName: string;
  /** Digits only, ready for the API. */
  businessPhoneNumber: string;
  businessAddress: string;
  businessCity: string;
  /** Two-letter USPS state code. */
  businessState: string;
  businessZipCode: string;
  acceptedTerms: true;
};

export type StylistSignupForm = {
  phase: SignupPhase;
  fields: StylistSignupFields;
  validation: StylistSignupValidation;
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
  submitDetailsPhase: () => StylistSignupValues | null;
  goToCredentialsPhase: () => void;
};

/**
 * Single source of truth for the two-phase stylist signup wizard.
 *
 * Everything role-independent comes from `useSignupWizard`; this hook adds only
 * the stylist business fields and the final payload shape.
 */
export function useStylistSignupForm(): StylistSignupForm {
  const wizard = useSignupWizard();

  const businessName = useSignupField();
  const businessAddress = useSignupField();
  const businessCity = useSignupField();
  const businessState = useSignupField();
  const businessZipCode = useSignupField('', sanitizeZipInput);

  const fields: StylistSignupFields = {
    ...wizard.credentialFields,
    ...wizard.sharedDetailFields,
    businessName,
    businessAddress,
    businessCity,
    businessState,
    businessZipCode,
  };

  const validation: StylistSignupValidation = {
    ...wizard.credentialValidation,
    ...wizard.sharedDetailValidation,
    businessName: validateRequiredText(businessName.value, 'Business name'),
    businessAddress: validateRequiredText(businessAddress.value, 'Business address'),
    businessCity: validateRequiredText(businessCity.value, 'City'),
    businessState: validateStateCode(businessState.value),
    businessZipCode: validateZipCode(businessZipCode.value),
  };

  const isDetailsPhaseValid =
    validation.fullName.isValid &&
    validation.dateOfBirth.isValid &&
    validation.businessName.isValid &&
    validation.businessAddress.isValid &&
    validation.businessCity.isValid &&
    validation.businessState.isValid &&
    validation.businessZipCode.isValid &&
    wizard.terms.accepted;

  const submitDetailsPhase = (): StylistSignupValues | null => {
    wizard.markSharedDetailsTouched();
    businessName.markTouched();
    businessAddress.markTouched();
    businessCity.markTouched();
    businessState.markTouched();
    businessZipCode.markTouched();

    return wizard.completeDetailsPhase(isDetailsPhaseValid, () => {
      const { phoneNumber, ...account } = wizard.credentialValues();

      return {
        ...account,
        businessName: businessName.value.trim(),
        businessPhoneNumber: phoneNumber,
        businessAddress: businessAddress.value.trim(),
        businessCity: businessCity.value.trim(),
        businessState: businessState.value.trim().toUpperCase(),
        businessZipCode: businessZipCode.value.trim(),
        acceptedTerms: true as const,
      };
    });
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
