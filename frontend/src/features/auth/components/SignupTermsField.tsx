import type { TermsState } from '../useSignupWizard';

type SignupTermsFieldProps = {
  terms: TermsState;
  onOpenTerms: () => void;
};

/** The terms-of-service checkbox shared by every role's phase-2 form. */
export function SignupTermsField({ terms, onOpenTerms }: SignupTermsFieldProps) {
  const showTermsError = terms.touched && !terms.isValid;

  return (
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
  );
}
