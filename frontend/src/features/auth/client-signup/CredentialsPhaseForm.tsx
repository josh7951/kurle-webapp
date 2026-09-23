import { Lock, Mail, Phone, ShieldCheck } from 'lucide-react';

import { AuthSignupField } from '../components/AuthSignupField';
import { PasswordRequirementsList } from '../components/PasswordRequirementsList';
import { PHONE_MAX_LENGTH } from '../signupValidation';

import type { ClientSignupForm } from './useClientSignupForm';

type CredentialsPhaseFormProps = {
  form: ClientSignupForm;
  /** Focus the first field when the user navigates back to this phase. */
  autoFocusFirstField: boolean;
  onSubmit: () => void;
  fieldErrors: Record<string, string[]>;
};

/** Phase 1 of the client wizard: the credentials the account is created with. */
export function CredentialsPhaseForm({
  form,
  autoFocusFirstField,
  onSubmit,
  fieldErrors,
}: CredentialsPhaseFormProps) {
  const { fields, validation, passwordRequirements, isCredentialsPhaseValid, hasFailedSubmit } =
    form;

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
        showValidation={fields.email.touched || Boolean(fieldErrors.Email?.length)}
        isValid={validation.email.isValid && !fieldErrors.Email?.length}
        validationMessage={fieldErrors.Email?.[0] ?? validation.email.message}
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
        showValidation={fields.phoneNumber.touched || Boolean(fieldErrors.PhoneNumber?.length)}
        isValid={validation.phoneNumber.isValid && !fieldErrors.PhoneNumber?.length}
        validationMessage={fieldErrors.PhoneNumber?.[0] ?? validation.phoneNumber.message}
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
        showValidation={fields.password.touched || Boolean(fieldErrors.Password?.length)}
        isValid={validation.password.isValid && !fieldErrors.Password?.length}
        validationMessage={
          showPasswordChecklist
            ? undefined
            : (fieldErrors.Password?.[0] ?? validation.password.message)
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
