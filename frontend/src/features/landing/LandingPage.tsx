import { Link } from 'react-router';

import kurleMarketingPhoto from '../../assets/marketing/kurle-assets-11.png';
import kurleBlueTextFull from '../../assets/logos/brand-name-blue-text-full.png';
import { Footer } from '../shared/Footer';

export function LandingPage() {
  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <main id="main-content" className="hero landing-hero is-fullheight">
        <div className="hero-body">
          <div className="container landing-shell">
            <img
              className="landing-brandname"
              src={kurleBlueTextFull}
              alt="Kurle University"
              width={2254}
              height={171}
              fetchPriority="high"
              decoding="async"
            />
            <div className="landing-content">
              <h1 id="landing-heading" className="landing-tagline">
                For curls, coils, and care you can actually trust.
              </h1>
              <img
                className="landing-marketing-image"
                src={kurleMarketingPhoto}
                alt="Four people representing the Kurle University community"
                width={1667}
                height={2103}
                decoding="async"
              />
              <div className="landing-actions">
                <Link className="button is-medium is-rounded landing-btn is-login" to="/login">
                  Login
                </Link>
                <Link className="button is-medium is-rounded landing-btn is-signup" to="/signup">
                  Sign Up
                </Link>
                <p className="landing-help">
                  Can&apos;t access your account?{' '}
                  <a className="landing-help-link" href="#contact">
                    Contact us
                  </a>
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
