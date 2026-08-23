import { useEffect, useRef, useState } from 'react';

import { BrandLogo } from '../shared/BrandLogo';

// Placeholder anchors until dedicated marketing sections/pages exist.
const NAV_LINKS = [
  { href: '#what-we-offer', label: 'What We Offer' },
  { href: '#our-story', label: 'Our Story' },
];

/**
 * Marketing header for signed-out visitors.
 *
 * Below 1024px the links collapse behind a burger. The collapsed panel is
 * hidden with `visibility` (see `.guest-nav-menu`) rather than height alone, so
 * its links leave the tab order and the accessibility tree while it is shut.
 */
export function GuestNav() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const burgerRef = useRef<HTMLButtonElement>(null);

  const closeMenu = () => setIsMenuOpen(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!isMenuOpen) return;

    const onPointerDown = (event: PointerEvent) => {
      if (!navRef.current?.contains(event.target as Node)) closeMenu();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      closeMenu();
      burgerRef.current?.focus();
    };

    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isMenuOpen]);

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <nav
        className={`guest-nav ${isScrolled ? 'is-scrolled' : ''}`}
        aria-label="Main"
        ref={navRef}
      >
        <div className="guest-nav-inner">
          <BrandLogo
            className="guest-nav-brand"
            imageClassName="guest-nav-brand-image"
            to="/"
            ariaLabel="Kurle University home"
            alt="Kurle University Logo"
          />

          <button
            type="button"
            ref={burgerRef}
            className={`guest-nav-burger ${isMenuOpen ? 'is-active' : ''}`}
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={isMenuOpen}
            aria-controls="guest-nav-menu"
            onClick={() => setIsMenuOpen((open) => !open)}
          >
            <span className="guest-nav-burger-bars" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
          </button>

          <div id="guest-nav-menu" className={`guest-nav-menu ${isMenuOpen ? 'is-active' : ''}`}>
            <div className="guest-nav-menu-inner">
              {NAV_LINKS.map(({ href, label }) => (
                <a key={href} className="guest-nav-link" href={href} onClick={closeMenu}>
                  {label}
                </a>
              ))}
              <a className="guest-nav-contact" href="#contact" onClick={closeMenu}>
                Contact
              </a>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
