import { useEffect } from 'react';

type TermsAgreementModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onAccept: () => void;
};

export function TermsAgreementModal({ isOpen, onClose, onAccept }: TermsAgreementModalProps) {
  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onClose]);

  if (!isOpen) {
    return null;
  }

  return (
    <div className="signup-terms-modal-backdrop" role="presentation" onClick={onClose}>
      <div
        className="signup-terms-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="signup-terms-title"
        onClick={(event) => event.stopPropagation()}
      >
        <h2 id="signup-terms-title">Terms and Agreement</h2>
        <div className="signup-terms-modal-body">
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
