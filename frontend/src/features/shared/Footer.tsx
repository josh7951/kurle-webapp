import { BrandLogo } from './BrandLogo';

/** Standard footer for signed-out marketing pages; carries the contact link the removed nav used to hold. */
export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <BrandLogo
          className="site-footer-brand"
          imageClassName="site-footer-brand-image"
          to="/"
          ariaLabel="Kurle University home"
          alt="Kurle University Logo"
        />
        <p className="site-footer-copyright">
          &copy; {currentYear} Kurle University. All rights reserved.
        </p>
        <a className="site-footer-contact" href="#contact">
          Contact us
        </a>
      </div>
    </footer>
  );
}
