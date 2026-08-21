import { Link, useLocation } from 'react-router';

export function SignupFlowPage() {
  const location = useLocation();
  const isStylist = location.pathname.endsWith('/stylist');
  const roleName = isStylist ? 'Business' : 'Client';
  const nextStep = isStylist
    ? 'Set up your professional profile, services, and availability.'
    : 'Create your account and start finding care you can trust.';

  return (
    <main className="signup-flow-page" aria-labelledby="signup-flow-heading">
      <div className="signup-flow-panel">
        <Link className="signup-back-link" to="/signup">
          <span aria-hidden="true">&larr;</span> Choose another path
        </Link>
        <p className="signup-kicker">KURLE UNIVERSITY</p>
        <p className="signup-flow-eyebrow">{roleName} signup</p>
        <h1 id="signup-flow-heading">Your {roleName.toLowerCase()} journey starts here.</h1>
        <p>{nextStep}</p>
        <button className="signup-flow-button" type="button" disabled>
          Signup form coming next
        </button>
      </div>
    </main>
  );
}
