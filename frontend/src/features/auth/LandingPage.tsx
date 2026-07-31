import { useNavigate } from 'react-router';
import { Scissors } from 'lucide-react';

import { useAuth } from './AuthContext';
import type { SocialProvider } from './AuthContext';

const PROVIDERS: { name: SocialProvider; icon: string }[] = [
  { name: 'Google', icon: 'G' },
  { name: 'Apple', icon: '' },
  { name: 'Facebook', icon: 'f' },
];

export function LandingPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = (provider: SocialProvider) => {
    login(provider); // mock auth — instantly "signed in"
    navigate('/home');
  };

  return (
    <section className="hero landing-hero is-fullheight">
      <div className="hero-body">
        <div className="container has-text-centered">
          <span className="icon has-text-white mb-2">
            <Scissors size={40} />
          </span>
          <h1 className="title is-2 has-text-white">Kurle</h1>
          <p
            className="subtitle is-5 has-text-white-ter mt-2"
            style={{ maxWidth: '26rem', margin: '0 auto' }}
          >
            Find barbers &amp; stylists who truly know curly and coily hair — from knotless braids
            to the perfect fade.
          </p>

          <div
            className="is-flex is-flex-direction-column is-align-items-center mt-6"
            style={{ gap: '0.75rem' }}
          >
            {PROVIDERS.map(({ name, icon }) => (
              <button
                key={name}
                className="button is-medium is-rounded social-login-btn"
                onClick={() => handleLogin(name)}
              >
                <span className="has-text-weight-bold" style={{ width: '1.25rem' }}>
                  {icon}
                </span>
                <span>Continue with {name}</span>
              </button>
            ))}
          </div>

          <p className="is-size-7 has-text-white-ter mt-5" style={{ opacity: 0.75 }}>
            Mockup — any option signs you in with a demo account.
          </p>
        </div>
      </div>
    </section>
  );
}
