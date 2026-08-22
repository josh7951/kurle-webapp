import { Check } from 'lucide-react';

type SignupPhaseIndicatorProps = {
  currentPhase: number;
  totalPhases: number;
  /** Name of the current phase, announced to screen readers. */
  phaseLabel: string;
};

/**
 * Numbered progress dots for the signup wizard.
 *
 * The dots themselves are decorative, so the equivalent information is exposed
 * to assistive tech through a visually hidden live region instead.
 */
export function SignupPhaseIndicator({
  currentPhase,
  totalPhases,
  phaseLabel,
}: SignupPhaseIndicatorProps) {
  const phases = Array.from({ length: totalPhases }, (_, index) => index + 1);

  return (
    <>
      <p className="sr-only" role="status">
        {`Step ${currentPhase} of ${totalPhases}: ${phaseLabel}`}
      </p>
      <div className="signup-phase-indicator" aria-hidden="true">
        {phases.map((phase) => {
          const isComplete = phase < currentPhase;
          const isActive = phase === currentPhase;

          return (
            <span
              key={phase}
              className={`signup-phase-dot ${isActive ? 'is-active' : ''} ${
                isComplete ? 'is-complete' : ''
              }`.trim()}
            >
              {isComplete ? (
                <Check className="signup-phase-dot-icon" size={14} aria-hidden="true" />
              ) : (
                phase
              )}
            </span>
          );
        })}
      </div>
    </>
  );
}
