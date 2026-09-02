import { Link } from 'react-router';
    
import { BrandLogo } from '../shared/BrandLogo';

export function LoginPage() {
  return (
    <main className="login-page" aria-labelledby="login-heading">
      <div className="login-page-header">
        TBD - Login stuff goes here
        <Link className="login-back-link" to="/" aria-label="Back to home">
          <span aria-hidden="true">&larr;</span> Back
        </Link>
        <BrandLogo className="login-brand" imageClassName="login-brand-image" />
      </div>
    </main>
  );
}