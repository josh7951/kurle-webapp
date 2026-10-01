import {
  DEFAULT_CREDENTIAL_ERROR_KEYS,
  type CredentialErrorKeys,
} from '../components/CredentialsPhaseForm';
import { SignupFlowPage } from '../components/SignupFlowPage';
import { registerStylist } from '../signupApi';

import { StylistDetailsPhaseForm } from './StylistDetailsPhaseForm';
import { useStylistSignupForm } from './useStylistSignupForm';

/** `StylistRegisterDto` posts the account phone as the business phone number. */
const CREDENTIAL_ERROR_KEYS: CredentialErrorKeys = {
  ...DEFAULT_CREDENTIAL_ERROR_KEYS,
  phoneNumber: 'BusinessPhoneNumber',
};

/** Two-phase signup wizard for stylist accounts. */
export function StylistSignupFlowPage() {
  const form = useStylistSignupForm();

  return (
    <SignupFlowPage
      form={form}
      detailsPhaseLabel="Stylist Details"
      register={registerStylist}
      credentialErrorKeys={CREDENTIAL_ERROR_KEYS}
      variant="stylist"
      renderDetailsPhase={(props) => <StylistDetailsPhaseForm form={form} {...props} />}
    />
  );
}
