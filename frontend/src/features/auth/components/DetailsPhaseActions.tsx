type DetailsPhaseActionsProps = {
  /** True once a submit attempt failed while the phase was still invalid. */
  showValidationError: boolean;
  /** Drives the not-ready styling, matching the phase-1 "Next" button. */
  isPhaseValid: boolean;
  signupError: string | null;
  isSubmitting: boolean;
  onBack: () => void;
};

/** The error banners and back/submit controls shared by every role's phase-2 form. */
export function DetailsPhaseActions({
  showValidationError,
  isPhaseValid,
  signupError,
  isSubmitting,
  onBack,
}: DetailsPhaseActionsProps) {
  return (
    <>
      {showValidationError ? (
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
        <button
          className="signup-flow-button"
          type="submit"
          disabled={isSubmitting}
          // Visual-only cue: the button stays operable so submitting still reveals
          // the errors, so `disabled`/`aria-disabled` (which assistive tech reads
          // as unavailable) would misrepresent the control.
          data-visually-disabled={(!isPhaseValid && !isSubmitting) || undefined}
        >
          {isSubmitting ? 'Creating Account...' : 'Create Account'}
        </button>
      </div>
    </>
  );
}
