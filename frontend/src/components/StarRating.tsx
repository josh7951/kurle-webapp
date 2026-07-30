import { Star, StarHalf } from 'lucide-react';

interface StarRatingProps {
  rating: number;
  ratingCount?: number;
  size?: number;
}

export function StarRating({ rating, ratingCount, size = 14 }: StarRatingProps) {
  const full = Math.floor(rating);
  const hasHalf = rating - full >= 0.25 && rating - full < 0.75;
  const rounded = rating - full >= 0.75 ? full + 1 : full;

  return (
    <span className="icon-text has-text-warning" title={`${rating.toFixed(1)} stars`}>
      {Array.from({ length: 5 }, (_, i) => {
        if (i < (hasHalf ? full : rounded)) {
          return <Star key={i} size={size} fill="currentColor" strokeWidth={0} />;
        }
        if (i === full && hasHalf) {
          return (
            <span key={i} style={{ position: 'relative', display: 'inline-flex' }}>
              <Star size={size} fill="none" strokeWidth={1.5} />
              <StarHalf
                size={size}
                fill="currentColor"
                strokeWidth={0}
                style={{ position: 'absolute', left: 0 }}
              />
            </span>
          );
        }
        return <Star key={i} size={size} fill="none" strokeWidth={1.5} />;
      })}
      <span className="has-text-grey is-size-7 ml-1">
        {rating.toFixed(1)}
        {ratingCount !== undefined && ` (${ratingCount})`}
      </span>
    </span>
  );
}
