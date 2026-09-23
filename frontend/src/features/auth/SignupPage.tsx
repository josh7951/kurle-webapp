import { Link } from 'react-router';

import { BrandLogo } from '../shared/BrandLogo';

const roles = [
  {
    title: 'Client',
    href: '/signup/client',
    image:
      'https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&w=720&q=85',
    imageAlt: 'Client smiling with natural textured hair',
    benefits: ['Find Stylists', 'Book Services', 'Save Favorites', 'Read Reviews'],
  },
  {
    title: 'Stylist',
    href: '/signup/stylist',
    image:
      'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=720&q=85',
    imageAlt: 'Beauty professional working with a client',
    benefits: ['Build Visibility', 'Fill Calendar', 'Earn Reviews', 'Grow Revenue'],
  },
];

export function SignupPage() {
  return (
    <main className="signup-page" aria-labelledby="signup-heading">
      <div className="signup-page-header">
        <Link className="signup-back-link" to="/" aria-label="Back to home">
          <span aria-hidden="true">&larr;</span> Back
        </Link>
        <BrandLogo className="signup-brand" imageClassName="signup-brand-image" />
      </div>

      <header className="signup-intro">
        <p className="signup-greeting">Hey Cutie!</p>
        <h1 id="signup-heading">Which one of these sounds like you?</h1>
      </header>

      <section className="signup-board">
        <div className="signup-board-clip" aria-hidden="true" />
        <div className="signup-role-grid">
          {roles.map((role) => (
            <Link className="signup-role-card" key={role.title} to={role.href}>
              <h2>{role.title}</h2>
              <img src={role.image} alt={role.imageAlt} />
              <ul>
                {role.benefits.map((benefit) => (
                  <li key={benefit}>{benefit}</li>
                ))}
              </ul>
              <span className="signup-role-cta">
                Continue <span aria-hidden="true">&rarr;</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
