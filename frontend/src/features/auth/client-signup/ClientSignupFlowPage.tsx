import { SignupFlowPage } from '../components/SignupFlowPage';
import { registerClient } from '../signupApi';

import { PersonalDetailsPhaseForm } from '././PersonalDetailsPhaseForm';
import { useClientSignupForm } from './useClientSignupForm';

/** Two-phase signup wizard for client accounts. */
export function ClientSignupFlowPage() {
  const form = useClientSignupForm();

  return (
    <SignupFlowPage
      form={form}
      detailsPhaseLabel="User Details"
      register={registerClient}
      renderDetailsPhase={(props) => <PersonalDetailsPhaseForm form={form} {...props} />}
    />
  );
}
