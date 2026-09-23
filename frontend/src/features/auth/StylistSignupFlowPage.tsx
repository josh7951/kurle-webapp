import { Link } from 'react-router';

import { BrandLogo } from '../shared/BrandLogo';

export function StylistSignupFlowPage() {
  return (
    <main className="signup-flow-page signup-flow-stylist" aria-labelledby="signup-flow-heading">
      <div className="signup-flow-panel">
        <div className="signup-page-header">
          <Link className="signup-back-link" to="/signup" aria-label="Back to signup options">
            <span aria-hidden="true">&larr;</span> Choose another path
          </Link>
          <BrandLogo className="signup-brand" imageClassName="signup-brand-image" />
        </div>
        <p className="signup-flow-eyebrow">Stylist signup</p>
        <h1 id="signup-flow-heading">Your stylist journey starts here.</h1>
        <p className="signup-flow-lede">
          Set up your professional profile, services, and availability.
        </p>
        <button className="signup-flow-button" type="button" disabled>
          Signup form coming next
        </button>
      </div>
    </main>
  );
}
