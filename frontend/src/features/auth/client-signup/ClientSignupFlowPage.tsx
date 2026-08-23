import { useCallback, useState } from 'react';
import { Link } from 'react-router';

import { BrandLogo } from '../../shared/BrandLogo';
import { SignupPhaseIndicator } from '../components/SignupPhaseIndicator';
import { SocialSignInOptions } from '../components/SocialSignInOptions';
import { TermsAgreementModal } from '../components/TermsAgreementModal';

import { CredentialsPhaseForm } from './CredentialsPhaseForm';
import { PersonalDetailsPhaseForm } from './PersonalDetailsPhaseForm';
import { useClientSignupForm, type ClientSignupValues } from './useClientSignupForm';

const TOTAL_PHASES = 2;

/**
 * Two-phase signup wizard for client accounts.
 *
 * This component only handles layout and phase navigation. All field state and
 * validation lives in `useClientSignupForm`, and each phase renders its own
 * form component.
 */
export function ClientSignupFlowPage() {
  const form = useClientSignupForm();
  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);
  // Suppressed on first paint so the page does not steal focus on load.
  const [shouldAutoFocusPhase, setShouldAutoFocusPhase] = useState(false);

  // Stable identity: TermsAgreementModal keys its keydown/focus effect on it.
  const closeTermsModal = useCallback(() => setIsTermsModalOpen(false), []);

  const acceptTermsFromModal = () => {
    form.terms.setAccepted(true);
    form.terms.markTouched();
    setIsTermsModalOpen(false);
  };

  const submitCredentials = () => {
    setShouldAutoFocusPhase(true);
    form.submitCredentialsPhase();
  };

  const backToCredentials = () => {
    setShouldAutoFocusPhase(true);
    form.goToCredentialsPhase();
  };

  const createAccount = () => {
    const values: ClientSignupValues | null = form.submitDetailsPhase();

    if (!values) {
      return;
    }

    // TODO: POST `values` to the registration endpoint once the API is wired up.
    console.info('Client signup payload ready', values);
  };

  const phaseLabel = form.phase === 1 ? 'User Credentials' : 'User Details';

  return (
    <main className="signup-flow-page signup-flow-client" aria-labelledby="signup-flow-heading">
      <div className="signup-flow-panel">
        <div className="signup-page-header">
          <Link className="signup-back-link" to="/signup" aria-label="Back to signup options">
            <span aria-hidden="true">&larr;</span> Back to signup options
          </Link>
          <BrandLogo className="signup-brand" imageClassName="signup-brand-image" />
        </div>

        <h1 id="signup-flow-heading" className="signup-client-title">
          Sign Up
        </h1>
        <p className="signup-client-subtitle">{phaseLabel}</p>

        <SignupPhaseIndicator
          currentPhase={form.phase}
          totalPhases={TOTAL_PHASES}
          phaseLabel={phaseLabel}
        />

        {/* Keying by phase forces a fresh <form> subtree so React never reuses
            phase 1's inputs (and their browser state) for phase 2's fields. */}
        {form.phase === 1 ? (
          <CredentialsPhaseForm
            key="credentials"
            form={form}
            autoFocusFirstField={shouldAutoFocusPhase}
            onSubmit={submitCredentials}
          />
        ) : (
          <PersonalDetailsPhaseForm
            key="details"
            form={form}
            autoFocusFirstField={shouldAutoFocusPhase}
            onOpenTerms={() => setIsTermsModalOpen(true)}
            onBack={backToCredentials}
            onSubmit={createAccount}
          />
        )}

        {form.phase === 1 ? <SocialSignInOptions /> : null}

        <p className="signup-login-prompt">
          Already have an account?{' '}
          <Link className="signup-login-link" to="/login">
            Login
          </Link>
        </p>
      </div>

      <TermsAgreementModal
        isOpen={isTermsModalOpen}
        onClose={closeTermsModal}
        onAccept={acceptTermsFromModal}
      />
    </main>
  );
}
