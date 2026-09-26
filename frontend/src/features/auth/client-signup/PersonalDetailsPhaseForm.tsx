import { Cake, Compass, User } from 'lucide-react';

import { AuthSignupField } from '../components/AuthSignupField';
import { DetailsPhaseActions } from '../components/DetailsPhaseActions';
import { SignupTermsField } from '../components/SignupTermsField';
import type { DetailsPhaseProps } from '../components/SignupFlowPage';
import { NAME_MAX_LENGTH, ZIP_MAX_LENGTH } from '../signupValidation';

import type { ClientSignupForm } from './useClientSignupForm';

type PersonalDetailsPhaseFormProps = DetailsPhaseProps & {
  form: ClientSignupForm;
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
        validationMessage={fieldErrors.ZipCode?.[0] ?? validation.zipCode.message}
        helperText="Enter your primary ZIP code so we can recommend stylists near you."
        required
      />

      <SignupTermsField terms={terms} onOpenTerms={onOpenTerms} />

      <DetailsPhaseActions
        showValidationError={hasFailedSubmit && !isDetailsPhaseValid}
        isPhaseValid={isDetailsPhaseValid}
        signupError={signupError}
        isSubmitting={isSubmitting}
        onBack={onBack}
      />
    </form>
  );
}
