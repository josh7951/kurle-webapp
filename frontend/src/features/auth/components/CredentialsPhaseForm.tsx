import { Lock, Mail, Phone, ShieldCheck } from 'lucide-react';

import { PHONE_MAX_LENGTH, type PasswordRequirement } from '../signupValidation';
import type { CredentialFields, CredentialValidation } from '../useSignupWizard';

import { AuthSignupField } from './AuthSignupField';
import { PasswordRequirementsList } from './PasswordRequirementsList';

/**
 * DTO property names the backend keys phase-1 validation errors by. Roles whose payload
 * renames a credential (the stylist's `BusinessPhoneNumber`) override the matching entry.
 */
export type CredentialErrorKeys = {
  email: string;
  phoneNumber: string;
  password: string;
};

export const DEFAULT_CREDENTIAL_ERROR_KEYS: CredentialErrorKeys = {
  email: 'Email',
  phoneNumber: 'PhoneNumber',
  password: 'Password',
};

/** The slice of a role's signup form that phase 1 renders. */
export type CredentialsCapableForm = {
  fields: CredentialFields;
  validation: CredentialValidation;
  passwordRequirements: PasswordRequirement[];
  isCredentialsPhaseValid: boolean;
  hasFailedSubmit: boolean;
};

type CredentialsPhaseFormProps = {
  form: CredentialsCapableForm;
  /** Focus the first field when the user navigates back to this phase. */
  autoFocusFirstField: boolean;
  onSubmit: () => void;
  fieldErrors: Record<string, string[]>;
  errorKeys?: CredentialErrorKeys;
};

/** Phase 1 of every signup wizard: the credentials the account is created with. */
export function CredentialsPhaseForm({
  form,
  autoFocusFirstField,
  onSubmit,
  fieldErrors,
  errorKeys = DEFAULT_CREDENTIAL_ERROR_KEYS,
}: CredentialsPhaseFormProps) {
  const { fields, validation, passwordRequirements, isCredentialsPhaseValid, hasFailedSubmit } =
    form;

  const emailErrors = fieldErrors[errorKeys.email];
  const phoneErrors = fieldErrors[errorKeys.phoneNumber];
  const passwordErrors = fieldErrors[errorKeys.password];

  // The checklist already explains what is missing, so the generic strength
  // message would just duplicate it.
  const showPasswordChecklist = fields.password.value.length > 0 && !validation.password.isValid;

  return (
    <form
      className="signup-phase-form"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit();
      }}
    >
      <AuthSignupField
        id="signup-email"
        label="Email"
        icon={Mail}
        type="email"
        autoComplete="email"
        placeholder="example@kurleuni.com"
        value={fields.email.value}
        onChange={fields.email.setValue}
        onBlur={fields.email.markTouched}
        showValidation={fields.email.touched || Boolean(emailErrors?.length)}
        isValid={validation.email.isValid && !emailErrors?.length}
        validationMessage={emailErrors?.[0] ?? validation.email.message}
        autoFocus={autoFocusFirstField}
        required
      />
      <AuthSignupField
        id="signup-phone"
        label="Phone Number"
        icon={Phone}
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        maxLength={PHONE_MAX_LENGTH}
        placeholder="(123) 456-7890"
        value={fields.phoneNumber.value}
        onChange={fields.phoneNumber.setValue}
        onBlur={fields.phoneNumber.markTouched}
        showValidation={fields.phoneNumber.touched || Boolean(phoneErrors?.length)}
        isValid={validation.phoneNumber.isValid && !phoneErrors?.length}
        validationMessage={phoneErrors?.[0] ?? validation.phoneNumber.message}
        required
      />
      <AuthSignupField
        id="signup-password"
        label="Password"
        icon={Lock}
        type="password"
        autoComplete="new-password"
        placeholder="Password"
        value={fields.password.value}
        onChange={fields.password.setValue}
        onBlur={fields.password.markTouched}
        showValidation={fields.password.touched || Boolean(passwordErrors?.length)}
        isValid={validation.password.isValid && !passwordErrors?.length}
        validationMessage={
          showPasswordChecklist ? undefined : (passwordErrors?.[0] ?? validation.password.message)
        }
        additionalDescriptionId={showPasswordChecklist ? 'signup-password-requirements' : undefined}
        required
      >
        {showPasswordChecklist ? (
          <PasswordRequirementsList requirements={passwordRequirements} />
        ) : null}
      </AuthSignupField>
      <AuthSignupField
        id="signup-confirm-password"
        label="Confirm Password"
        icon={ShieldCheck}
        type="password"
        autoComplete="new-password"
        placeholder="Confirm Password"
        value={fields.confirmPassword.value}
        onChange={fields.confirmPassword.setValue}
        onBlur={fields.confirmPassword.markTouched}
        showValidation={fields.confirmPassword.touched}
        isValid={validation.confirmPassword.isValid}
        validationMessage={validation.confirmPassword.message}
        required
      />

      {hasFailedSubmit && !isCredentialsPhaseValid ? (
        <p className="signup-form-error" role="alert">
          Fix the highlighted fields to continue.
        </p>
      ) : null}

      <button
        className="signup-flow-button"
        type="submit"
        // Visual-only cue: the button stays operable so submitting still reveals
        // the errors, so `disabled`/`aria-disabled` (which assistive tech reads
        // as unavailable) would misrepresent the control.
        data-visually-disabled={!isCredentialsPhaseValid || undefined}
      >
        Next
      </button>
    </form>
  );
}
