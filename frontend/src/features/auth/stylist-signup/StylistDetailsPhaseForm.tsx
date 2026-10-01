import { Building2, Cake, Compass, Map, MapPin, Store, User } from 'lucide-react';

import { AuthSignupField } from '../components/AuthSignupField';
import { AuthSignupSelectField } from '../components/AuthSignupSelectField';
import { DetailsPhaseActions } from '../components/DetailsPhaseActions';
import { SignupTermsField } from '../components/SignupTermsField';
import type { DetailsPhaseProps } from '../components/SignupFlowPage';
import {
  ADDRESS_MAX_LENGTH,
  CITY_MAX_LENGTH,
  NAME_MAX_LENGTH,
  ZIP_MAX_LENGTH,
} from '../signupValidation';
import { US_STATES } from '../usStates';

import type { StylistSignupForm } from './useStylistSignupForm';

type StylistDetailsPhaseFormProps = DetailsPhaseProps & {
  form: StylistSignupForm;
};

/** Phase 2 of the stylist wizard: business details and the terms agreement. */
export function StylistDetailsPhaseForm({
  form,
  autoFocusFirstField,
  onOpenTerms,
  onBack,
  onSubmit,
  isSubmitting,
  signupError,
  fieldErrors,
}: StylistDetailsPhaseFormProps) {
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
        id="signup-businessname"
        label="Business Name"
        icon={Store}
        type="text"
        autoComplete="organization"
        maxLength={NAME_MAX_LENGTH}
        placeholder="Kurle's Salon"
        value={fields.businessName.value}
        onChange={fields.businessName.setValue}
        onBlur={fields.businessName.markTouched}
        showValidation={fields.businessName.touched || Boolean(fieldErrors.BusinessName?.length)}
        isValid={validation.businessName.isValid && !fieldErrors.BusinessName?.length}
        validationMessage={fieldErrors.BusinessName?.[0] ?? validation.businessName.message}
        helperText="This is what clients will see when they find you."
        autoFocus={autoFocusFirstField}
        required
      />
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
        helperText="Account holder's full name as it appears on your ID."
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
        id="signup-business-address"
        label="Business Address"
        icon={Building2}
        type="text"
        autoComplete="street-address"
        maxLength={ADDRESS_MAX_LENGTH}
        placeholder="1234 Kurle St, Ste 100"
        value={fields.businessAddress.value}
        onChange={fields.businessAddress.setValue}
        onBlur={fields.businessAddress.markTouched}
        showValidation={
          fields.businessAddress.touched || Boolean(fieldErrors.BusinessAddress?.length)
        }
        isValid={validation.businessAddress.isValid && !fieldErrors.BusinessAddress?.length}
        validationMessage={fieldErrors.BusinessAddress?.[0] ?? validation.businessAddress.message}
        required
      />
      <AuthSignupField
        id="signup-business-city"
        label="City"
        icon={MapPin}
        type="text"
        autoComplete="address-level2"
        maxLength={CITY_MAX_LENGTH}
        placeholder="Sacramento"
        value={fields.businessCity.value}
        onChange={fields.businessCity.setValue}
        onBlur={fields.businessCity.markTouched}
        showValidation={fields.businessCity.touched || Boolean(fieldErrors.BusinessCity?.length)}
        isValid={validation.businessCity.isValid && !fieldErrors.BusinessCity?.length}
        validationMessage={fieldErrors.BusinessCity?.[0] ?? validation.businessCity.message}
        required
      />
      <AuthSignupSelectField
        id="signup-business-state"
        label="State"
        icon={Map}
        autoComplete="address-level1"
        options={US_STATES.map((state) => ({ value: state.value, label: state.label }))}
        placeholder="Select a state"
        value={fields.businessState.value}
        onChange={fields.businessState.setValue}
        onBlur={fields.businessState.markTouched}
        showValidation={fields.businessState.touched || Boolean(fieldErrors.BusinessState?.length)}
        isValid={validation.businessState.isValid && !fieldErrors.BusinessState?.length}
        validationMessage={fieldErrors.BusinessState?.[0] ?? validation.businessState.message}
        required
      />
      <AuthSignupField
        id="signup-business-zipcode"
        label="Business Zip Code"
        icon={Compass}
        type="text"
        inputMode="numeric"
        autoComplete="postal-code"
        maxLength={ZIP_MAX_LENGTH}
        placeholder="12345"
        value={fields.businessZipCode.value}
        onChange={fields.businessZipCode.setValue}
        onBlur={fields.businessZipCode.markTouched}
        showValidation={
          fields.businessZipCode.touched || Boolean(fieldErrors.BusinessZipCode?.length)
        }
        isValid={validation.businessZipCode.isValid && !fieldErrors.BusinessZipCode?.length}
        validationMessage={fieldErrors.BusinessZipCode?.[0] ?? validation.businessZipCode.message}
        helperText="Clients search for stylists by ZIP code."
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
