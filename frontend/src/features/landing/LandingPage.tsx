import { Link } from 'react-router';

import kurleMarketingPhoto from '../../assets/marketing/kurle-assets-11.png';
import kurleBlueTextFull from '../../assets/logos/brand-name-blue-text-full.png';
import kurleNetworkText from '../../assets/logos/kurle-network-text-orange.png';

import { GuestNav } from './GuestNav';

export function LandingPage() {
  return (
    <>
      <GuestNav />
      <main id="main-content" className="hero landing-hero is-fullheight">
        <div className="hero-body">
          <div className="container landing-shell is-flex is-flex-direction-column is-align-items-center">
            <img
              className="landing-network"
              src={kurleNetworkText}
              alt="The Beauty Network Built for Textured Hair"
              width={1895}
              height={118}
              fetchPriority="high"
              decoding="async"
            />
            <img
              className="landing-brandname"
              src={kurleBlueTextFull}
              alt="Kurle University"
              width={2254}
              height={171}
              fetchPriority="high"
              decoding="async"
            />
            <div className="landing-content is-flex">
              <img
                className="landing-marketing-image"
                src={kurleMarketingPhoto}
                alt="Four people representing the Kurle University community"
                width={1667}
                height={2103}
                decoding="async"
              />
              <div className="landing-copy is-flex is-flex-direction-column">
                <h1 id="landing-heading" className="has-text-weight-semibold">
                  For curls, coils, and care you can actually trust.
                </h1>
                <div className="landing-actions">
                  <Link className="button is-medium is-rounded landing-btn is-login" to="/login">
                    Login
                  </Link>
                  <Link className="button is-medium is-rounded landing-btn is-signup" to="/signup">
                    Sign Up
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
