import { Cake, Compass, User } from 'lucide-react';

import { AuthSignupField } from '../components/AuthSignupField';
import { NAME_MAX_LENGTH, ZIP_MAX_LENGTH } from '../signupValidation';

import type { ClientSignupForm } from './useClientSignupForm';

type PersonalDetailsPhaseFormProps = {
  form: ClientSignupForm;
  autoFocusFirstField: boolean;
  onOpenTerms: () => void;
  onBack: () => void;
  onSubmit: () => void | Promise<void>;
  isSubmitting: boolean;
  signupError: string | null;
  fieldErrors: Record<string, string[]>;
};

/** Phase 2 of the client wizard: profile details and the terms agreement. */
export function PersonalDetailsPhaseForm({
  form,
  autoFocusFirstField,
  onOpenTerms,
  onBack,
  onSubmit,
  isSubmitting,
  signupError,
  fieldErrors,
}: PersonalDetailsPhaseFormProps) {
  const { fields, validation, terms, dateOfBirthBounds, isDetailsPhaseValid, hasFailedSubmit } =
    form;

  const showTermsError = terms.touched && !terms.isValid;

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
        id="signup-fullname"
        label="Full Name"
        icon={User}
        type="text"
        autoComplete="name"
        maxLength={NAME_MAX_LENGTH}
        placeholder="Jane Doe"
        value={fields.fullName.value}
        onChange={fields.fullName.setValue}
        onBlur={fields.fullName.markTouched}
        showValidation={fields.fullName.touched || Boolean(fieldErrors.FullName?.length)}
        isValid={validation.fullName.isValid && !fieldErrors.FullName?.length}
        validationMessage={fieldErrors.FullName?.[0] ?? validation.fullName.message}
        autoFocus={autoFocusFirstField}
        required
      />
      <AuthSignupField
        id="signup-displayname"
        label="Display Name"
        icon={User}
        type="text"
        autoComplete="nickname"
        maxLength={NAME_MAX_LENGTH}
        placeholder="Jane D."
        value={fields.displayName.value}
        onChange={fields.displayName.setValue}
        onBlur={fields.displayName.markTouched}
        showValidation={fields.displayName.touched || Boolean(fieldErrors.DisplayName?.length)}
        isValid={validation.displayName.isValid && !fieldErrors.DisplayName?.length}
        validationMessage={fieldErrors.DisplayName?.[0] ?? validation.displayName.message}
        helperText="This is what stylists and other users will see on reviews."
        required
      />
      <AuthSignupField
        id="signup-date-of-birth"
        label="Date of Birth"
        icon={Cake}
        type="date"
        autoComplete="bday"
        value={fields.dateOfBirth.value}
        onChange={fields.dateOfBirth.setValue}
        onBlur={fields.dateOfBirth.markTouched}
        showValidation={fields.dateOfBirth.touched || Boolean(fieldErrors.DateOfBirth?.length)}
        isValid={validation.dateOfBirth.isValid && !fieldErrors.DateOfBirth?.length}
        validationMessage={validation.dateOfBirth.message}
        helperText={fieldErrors.DateOfBirth?.[0] ?? 'Must be 18+ to create an account'}
        min={dateOfBirthBounds.min}
        max={dateOfBirthBounds.max}
        required
      />
      <AuthSignupField
        id="signup-zipcode"
        label="Zip Code"
        icon={Compass}
        type="text"
        inputMode="numeric"
        autoComplete="postal-code"
        maxLength={ZIP_MAX_LENGTH}
        placeholder="12345"
        value={fields.zipCode.value}
        onChange={fields.zipCode.setValue}
        onBlur={fields.zipCode.markTouched}
        showValidation={fields.zipCode.touched || Boolean(fieldErrors.ZipCode?.length)}
        isValid={validation.zipCode.isValid && !fieldErrors.ZipCode?.length}
        validationMessage={validation.zipCode.message}
        helperText={
          fieldErrors.ZipCode?.[0] ??
          'Enter your primary ZIP code so we can recommend stylists near you.'
        }
        required
      />

      <div className="signup-terms-field">
        <label className="signup-terms-label" htmlFor="signup-terms">
          <input
            id="signup-terms"
            type="checkbox"
            checked={terms.accepted}
            onChange={(event) => {
              terms.setAccepted(event.target.checked);
              terms.markTouched();
            }}
            onBlur={terms.markTouched}
            aria-invalid={showTermsError}
            aria-describedby={showTermsError ? 'signup-terms-message' : undefined}
            required
          />
          <span>
            I agree to the{' '}
            <button className="signup-terms-link" type="button" onClick={onOpenTerms}>
              Terms and Agreement
            </button>
            .
          </span>
        </label>
        {showTermsError ? (
          <p className="signup-field-message is-invalid" id="signup-terms-message">
            You must accept the terms to continue.
          </p>
        ) : null}
      </div>

      {hasFailedSubmit && !isDetailsPhaseValid ? (
        <p className="signup-form-error" role="alert">
          Fix the highlighted fields to continue.
        </p>
      ) : null}

      {signupError ? (
        <p className="signup-form-error" role="alert">
          {signupError}
        </p>
      ) : null}

      <div className="signup-flow-actions">
        <button className="signup-phase-back-link" type="button" onClick={onBack}>
          &larr; Back to User Credentials
        </button>
        <button className="signup-flow-button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Creating Account...' : 'Create Account'}
        </button>
      </div>
    </form>
  );
}
