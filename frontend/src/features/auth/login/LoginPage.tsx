import { Lock, Mail } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';

import { BrandLogo } from '../../shared/BrandLogo';
import { AuthSignupField } from '../components/AuthSignupField';
import { useAuth } from '../session/useAuth';

import { LoginApiError, login } from './loginApi';
import { useLoginForm } from './useLoginForm';

type LocationState = { from?: { pathname?: string } };

/** The rate limiter answers with no body, so the page supplies the explanation itself. */
function messageFor(error: unknown): string {
  if (error instanceof LoginApiError) {
    return error.status === 429
      ? 'Too many sign-in attempts. Please wait a minute and try again.'
      : error.message;
  }

  return 'We could not sign you in. Please try again.';
}

export function LoginPage() {
  const form = useLoginForm();
  const auth = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  // Set by RequireAuth when it intercepts a protected route; falls back to the role-based home.
  const redirectTo = (location.state as LocationState | null)?.from?.pathname ?? '/home';

  if (auth.status === 'authenticated') {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async () => {
    if (!form.submit()) {
      return;
    }

    setIsSubmitting(true);
    setLoginError(null);

    try {
      const user = await login({
        email: form.email.value.trim(),
        password: form.password.value,
      });

      auth.signIn(user);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setLoginError(messageFor(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="login-page" aria-labelledby="login-heading">
      <div className="login-panel">
        <div className="login-page-header">
          <Link className="login-back-link" to="/" aria-label="Back to home">
            <span aria-hidden="true">&larr;</span> Back
          </Link>
          <BrandLogo className="login-brand" imageClassName="login-brand-image" />
        </div>

        <h1 id="login-heading" className="login-title heading-two">
          Welcome back
        </h1>
        <p className="login-subtitle body-three">Sign in to your Kurle account.</p>

        <form
          className="signup-phase-form"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void handleSubmit();
          }}
        >
          <AuthSignupField
            id="login-email"
            label="Email"
            icon={Mail}
            type="email"
            autoComplete="email"
            placeholder="example@kurleuni.com"
            value={form.email.value}
            onChange={form.email.setValue}
            onBlur={form.email.markTouched}
            showValidation={form.email.touched}
            isValid={form.emailValidation.isValid}
            validationMessage={form.emailValidation.message}
            required
          />
          <AuthSignupField
            id="login-password"
            label="Password"
            icon={Lock}
            type="password"
            autoComplete="current-password"
            placeholder="Password"
            value={form.password.value}
            onChange={form.password.setValue}
            onBlur={form.password.markTouched}
            showValidation={form.password.touched}
            isValid={form.passwordValidation.isValid}
            validationMessage={form.passwordValidation.message}
            required
          />

          {loginError ? (
            <p className="login-error" role="alert">
              {loginError}
            </p>
          ) : null}

          <button type="submit" className="login-submit" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="login-footer body-three">
          New to Kurle? <Link to="/signup">Create an account</Link>
        </p>
      </div>
    </main>
  );
}
