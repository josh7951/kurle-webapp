import { EmailVerificationBanner } from '../auth/session/EmailVerificationBanner';
import { useAuth } from '../auth/session/useAuth';
import { SignOutButton } from '../shared/SignOutButton';

export function AdminHomePage() {
  const { user } = useAuth();

  return (
    <main className="role-home-page" aria-labelledby="admin-home-heading">
      <EmailVerificationBanner />
      <h1 id="admin-home-heading" className="heading-two">
        Welcome, {user?.fullName}
      </h1>
      <p className="body-three">Admin tools are coming soon.</p>
      <SignOutButton />
    </main>
  );
}
