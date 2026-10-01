import { EmailVerificationBanner } from '../auth/session/EmailVerificationBanner';
import { useAuth } from '../auth/session/useAuth';
import { SignOutButton } from '../shared/SignOutButton';

export function StylistHomePage() {
  const { user } = useAuth();

  return (
    <main className="role-home-page" aria-labelledby="stylist-home-heading">
      <EmailVerificationBanner />
      <h1 id="stylist-home-heading" className="heading-two">
        Welcome, {user?.fullName}
      </h1>
      <p className="body-three">Your stylist dashboard is coming soon.</p>
      <SignOutButton />
    </main>
  );
}
