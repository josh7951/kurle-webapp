import { useEffect, useRef } from 'react';

type TermsAgreementModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onAccept: () => void;
};

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Modal dialog containing the terms of service.
 *
 * Handles the behaviour browsers do not give us for free with a plain `<div>`
 * dialog: locking background scroll, closing on Escape or backdrop click,
 * trapping Tab inside the dialog, and returning focus to whatever opened it.
 */
export function TermsAgreementModal({ isOpen, onClose, onAccept }: TermsAgreementModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const previouslyFocused = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }

      if (event.key !== 'Tab' || !dialogRef.current) {
        return;
      }

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      );

      if (focusable.length === 0) {
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && (active === first || active === dialogRef.current)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="signup-terms-modal-backdrop"
      role="presentation"
      onClick={(event) => {
        // Only a click on the backdrop itself closes; clicks inside bubble here too.
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="signup-terms-modal"
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="signup-terms-title"
        aria-describedby="signup-terms-body"
        tabIndex={-1}
      >
        <h2 id="signup-terms-title">Terms and Agreement</h2>
        <div className="signup-terms-modal-body" id="signup-terms-body" tabIndex={0}>
          <p>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Curabitur finibus, nibh et
            pulvinar volutpat, eros mauris gravida quam, ut iaculis sem massa vel mauris.
          </p>
          <p>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed non interdum urna, sed
            imperdiet sapien. Proin vel sem quis lectus tincidunt interdum et at odio.
          </p>
          <p>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere nisi vitae ante
            dictum, non euismod eros volutpat. Praesent posuere pretium quam, et varius libero
            volutpat in.
          </p>
          <p>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Fusce vehicula dictum mi, a
            facilisis nulla. Integer non turpis ac justo tincidunt tincidunt. Lorem ipsum dolor sit
            amet, consectetur adipiscing elit. Sed non interdum urna, sed imperdiet sapien. Proin
            vel sem quis lectus tincidunt interdum et at odio. Lorem ipsum dolor sit amet,
            consectetur adipiscing elit. Integer posuere nisi vitae ante dictum, non euismod eros
            volutpat. Praesent posuere pretium quam, et varius libero volutpat in. Lorem ipsum dolor
            sit amet, consectetur adipiscing elit. Fusce vehicula dictum mi, a facilisis nulla.
            Integer non turpis ac justo tincidunt tincidunt.
          </p>
          <p>
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Fusce vehicula dictum mi, a
            facilisis nulla. Integer non turpis ac justo tincidunt tincidunt. Lorem ipsum dolor sit
            amet, consectetur adipiscing elit. Sed non interdum urna, sed imperdiet sapien. Proin
            vel sem quis lectus tincidunt interdum et at odio. Lorem ipsum dolor sit amet,
            consectetur adipiscing elit. Integer posuere nisi vitae ante dictum, non euismod eros
            volutpat. Praesent posuere pretium quam, et varius libero volutpat in. Lorem ipsum dolor
            sit amet, consectetur adipiscing elit. Fusce vehicula dictum mi, a facilisis nulla.
            Integer non turpis ac justo tincidunt tincidunt.
          </p>
        </div>
        <div className="signup-terms-modal-actions">
          <button
            type="button"
            className="signup-terms-modal-button is-secondary"
            onClick={onClose}
          >
            Close
          </button>
          <button type="button" className="signup-terms-modal-button is-primary" onClick={onAccept}>
            Accept Terms
          </button>
        </div>
      </div>
    </div>
  );
}
