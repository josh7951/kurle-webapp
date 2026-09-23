import { Link } from 'react-router';

import kurleLogo from '../../assets/logos/k-logo-blue-cream.png';

type BrandLogoProps = {
  className?: string;
  imageClassName?: string;
  alt?: string;
  to?: string;
  ariaLabel?: string;
};

export function BrandLogo({
  className,
  imageClassName,
  alt = 'Kurle University Circle Logo',
  to,
  ariaLabel,
}: BrandLogoProps) {
  const image = <img className={imageClassName} src={kurleLogo} alt={alt} />;

  if (to) {
    return (
      <Link className={className} to={to} aria-label={ariaLabel}>
        {image}
      </Link>
    );
  }

  return <div className={className}>{image}</div>;
}
