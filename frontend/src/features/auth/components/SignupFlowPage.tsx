import { Fragment, useCallback, useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router';

import type { UserResponse } from '../../../types/auth';
import { BrandLogo } from '../../shared/BrandLogo';
import { SignupApiError } from '../signupApi';
import { useAuth } from '../session/useAuth';
import type { SignupPhase, TermsState } from '../useSignupWizard';

import {
  CredentialsPhaseForm,
  DEFAULT_CREDENTIAL_ERROR_KEYS,
  type CredentialErrorKeys,
  type CredentialsCapableForm,
} from './CredentialsPhaseForm';
import { SignupPhaseIndicator } from './SignupPhaseIndicator';
import { SocialSignInOptions } from './SocialSignInOptions';
import { TermsAgreementModal } from './TermsAgreementModal';

const TOTAL_PHASES = 2;

/** The parts of a role's signup form this page drives, independent of the role's own fields. */
export type SignupWizardForm<TValues> = CredentialsCapableForm & {
  phase: SignupPhase;
  terms: TermsState;
  submitCredentialsPhase: () => void;
  submitDetailsPhase: () => TValues | null;
  goToCredentialsPhase: () => void;
};

/** Everything a role's phase-2 form needs from the page that hosts it. */
export type DetailsPhaseProps = {
  autoFocusFirstField: boolean;
  onOpenTerms: () => void;
  onBack: () => void;
  onSubmit: () => void | Promise<void>;
  isSubmitting: boolean;
  signupError: string | null;
  fieldErrors: Record<string, string[]>;
};

type SignupFlowPageProps<TValues> = {
  form: SignupWizardForm<TValues>;
  /** Subtitle shown while phase 2 is active, e.g. "Stylist Details". */
  detailsPhaseLabel: string;
  register: (values: TValues) => Promise<UserResponse>;
  renderDetailsPhase: (props: DetailsPhaseProps) => ReactNode;
  credentialErrorKeys?: CredentialErrorKeys;
  /** Selects the role's colour scheme; see `.signup-flow-client`/`.signup-flow-stylist`. */
  variant?: 'client' | 'stylist';
};

/**
 * Two-phase signup wizard shell shared by every role.
 *
 * This component only handles layout, phase navigation and submission. All field state
 * and validation lives in the role's form hook, and each phase renders its own form.
 */
export function SignupFlowPage<TValues>({
  form,
  detailsPhaseLabel,
  register,
  renderDetailsPhase,
  credentialErrorKeys = DEFAULT_CREDENTIAL_ERROR_KEYS,
  variant = 'client',
}: SignupFlowPageProps<TValues>) {
  const pageClassName = `signup-flow-page signup-flow-${variant}`;

  const auth = useAuth();
  const navigate = useNavigate();

  const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [signupError, setSignupError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});
  const [isSignupComplete, setIsSignupComplete] = useState(false);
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
    // A retry supersedes the previous attempt's server feedback, which would otherwise
    // follow the user into phase 2 and linger until the next submit starts.
    setSignupError(null);
    setFieldErrors({});
    form.submitCredentialsPhase();
  };

  const backToCredentials = () => {
    setShouldAutoFocusPhase(true);
    form.goToCredentialsPhase();
  };

  const createAccount = async () => {
    const values = form.submitDetailsPhase();

    if (!values) {
      return;
    }

    setIsSubmitting(true);
    setSignupError(null);
    setFieldErrors({});

    try {
      const user = await register(values);

      // Registration also establishes the session, so the user continues straight into the app.
      auth.signIn(user);
      setIsSignupComplete(true);
    } catch (error) {
      if (error instanceof SignupApiError) {
        setSignupError(error.message);
        setFieldErrors(error.fieldErrors);

        // Phase 1's fields are unmounted while phase 2 is showing, so an error keyed to one of
        // them must send the user back to see it instead of vanishing behind the generic message.
        const phaseOneKeys = Object.values(credentialErrorKeys);
        if (Object.keys(error.fieldErrors).some((key) => phaseOneKeys.includes(key))) {
          form.goToCredentialsPhase();
        }
      } else {
        setSignupError('We could not create your account. Please try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const phaseLabel = form.phase === 1 ? 'User Credentials' : detailsPhaseLabel;

  if (isSignupComplete) {
    return (
      <main className={pageClassName} aria-labelledby="signup-complete-heading">
        <div className="signup-flow-panel signup-complete-panel">
          <BrandLogo className="signup-brand" imageClassName="signup-brand-image" />
          <h1 id="signup-complete-heading" className="signup-client-title">
            Check your email
          </h1>
          <p className="signup-client-subtitle">
            Your account is ready. We sent a verification link to your email — confirm it to unlock
            bookings. You can start looking around in the meantime.
          </p>
          <button
            type="button"
            className="signup-flow-button"
            onClick={() => navigate('/home', { replace: true })}
          >
            Continue
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className={pageClassName} aria-labelledby="signup-flow-heading">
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
            fieldErrors={fieldErrors}
            errorKeys={credentialErrorKeys}
          />
        ) : (
          <Fragment key="details">
            {renderDetailsPhase({
              autoFocusFirstField: shouldAutoFocusPhase,
              onOpenTerms: () => setIsTermsModalOpen(true),
              onBack: backToCredentials,
              onSubmit: createAccount,
              isSubmitting,
              signupError,
              fieldErrors,
            })}
          </Fragment>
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
