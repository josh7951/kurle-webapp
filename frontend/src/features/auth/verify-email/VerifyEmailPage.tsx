import { Link } from 'react-router';

import { BrandLogo } from '../../shared/BrandLogo';

export function VerifyEmailPage() {
  return (
    <main className="signup-page verify-email-page" aria-labelledby="verify-email-heading">
      <div className="verify-email-card">
        <BrandLogo className="signup-brand" imageClassName="signup-brand-image" />
        <h1 id="verify-email-heading">Email verified successfully!</h1>
        <p>Your email has been verified successfully. You can now proceed to log in.</p>
        <div className="verify-email-actions">
          <Link className="signup-flow-button verify-email-link" to="/login">
            Continue to login
          </Link>
        </div>
      </div>
    </main>
  );
}
