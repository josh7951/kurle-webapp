import { EmailVerificationBanner } from '../auth/session/EmailVerificationBanner';
import { useAuth } from '../auth/session/useAuth';
import { SignOutButton } from '../shared/SignOutButton';

export function ClientHomePage() {
  const { user } = useAuth();

  return (
    <main className="role-home-page" aria-labelledby="client-home-heading">
      <EmailVerificationBanner />
      <h1 id="client-home-heading" className="heading-two">
        Welcome, {user?.fullName}
      </h1>
      <p className="body-three">Your client dashboard is coming soon.</p>
      <SignOutButton />
    </main>
  );
}
