import { useNavigate } from 'react-router';
import { BadgeCheck, MapPin } from 'lucide-react';

import { StarRating } from '../../components/StarRating';
import { TagPill } from '../../components/TagPill';
import { tagsByIds } from '../../mocks/tags';
import type { Business } from '../../types';

interface ListingCardProps {
  business: Business;
  /** Tags the user searched for — rendered highlighted first. */
  searchedTagIds: string[];
}

export function ListingCard({ business, searchedTagIds }: ListingCardProps) {
  const navigate = useNavigate();

  const matchedTags = tagsByIds(business.tagIds.filter((t) => searchedTagIds.includes(t)));
  const otherTags = tagsByIds(business.tagIds.filter((t) => !searchedTagIds.includes(t))).slice(
    0,
    4,
  );

  return (
    <div
      className="card is-clickable mb-4"
      role="button"
      tabIndex={0}
      onClick={() => navigate(`/business/${business.id}`)}
    >
      <div className="card-content py-4">
        <div className="is-flex is-justify-content-space-between is-align-items-flex-start">
          <div>
            <p
              className="has-text-weight-semibold is-size-6 is-flex is-align-items-center"
              style={{ gap: 4 }}
            >
              {business.name}
              {business.verified && (
                <BadgeCheck size={16} className="has-text-info" aria-label="Verified" />
              )}
            </p>
            <StarRating rating={business.rating} ratingCount={business.ratingCount} />
          </div>
          <span
            className="is-size-7 has-text-grey is-flex is-align-items-center"
            style={{ gap: 2 }}
          >
            <MapPin size={12} />
            {business.distanceKm.toFixed(1)} km
          </span>
        </div>

        <div className="photo-strip mt-3">
          {business.photos.slice(0, 3).map((p) => (
            <img key={p.id} src={p.url} alt="" loading="lazy" />
          ))}
        </div>

        <div className="tags mt-3 mb-0">
          {matchedTags.map((t) => (
            <TagPill key={t.id} tag={t} matched />
          ))}
          {otherTags.map((t) => (
            <TagPill key={t.id} tag={t} />
          ))}
        </div>
      </div>
    </div>
  );
}
