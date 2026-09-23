import { Apple } from 'lucide-react';

type SocialSignInOptionsProps = {
  onGoogleSignIn?: () => void;
  onAppleSignIn?: () => void;
};

/**
 * Third-party sign-in shortcuts.
 *
 * Handlers are optional because OAuth is not wired up yet; pass them in once the
 * providers are available.
 */
export function SocialSignInOptions({ onGoogleSignIn, onAppleSignIn }: SocialSignInOptionsProps) {
  return (
    <div className="signup-social-section" aria-label="One click sign in options">
      <p className="signup-social-label">Or Sign in With:</p>
      <div className="signup-social-buttons">
        <button
          className="signup-social-button"
          type="button"
          aria-label="Continue with Google"
          onClick={onGoogleSignIn}
          disabled={!onGoogleSignIn}
        >
          <span className="signup-social-google-glyph" aria-hidden="true">
            G
          </span>
        </button>
        <button
          className="signup-social-button"
          type="button"
          aria-label="Continue with Apple"
          onClick={onAppleSignIn}
          disabled={!onAppleSignIn}
        >
          <Apple size={28} strokeWidth={2.3} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
