import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import {
  ArrowLeft,
  BadgeCheck,
  Bookmark,
  Clock,
  FileBadge,
  Globe,
  AtSign,
  Mail,
  Map,
  MessageSquarePlus,
  MessageSquareText,
  Phone,
  Share2,
  StickyNote,
} from 'lucide-react';

import { EmptyState } from '../../components/EmptyState';
import { Modal } from '../../components/Modal';
import { StarRating } from '../../components/StarRating';
import { TagPill } from '../../components/TagPill';
import { businessById } from '../../mocks/businesses';
import { tagsByIds } from '../../mocks/tags';
import { useFavorites } from '../favorites/FavoritesContext';
import type { ServiceTag } from '../../types';

const KIND_SECTIONS: { kind: ServiceTag['kind']; title: string; subtitle: string }[] = [
  { kind: 'SPECIALTY', title: 'Specialties', subtitle: 'Hair services & stylings' },
  { kind: 'AMENITY', title: 'Amenities', subtitle: 'What the shop offers' },
  { kind: 'CARE', title: 'Care offerings', subtitle: 'Comfort & accessibility' },
];

export function BusinessDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isBusinessSaved, toggleBusiness } = useFavorites();

  const [infoTag, setInfoTag] = useState<ServiceTag | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const business = id ? businessById(id) : undefined;
  if (!business) {
    return (
      <EmptyState
        title="Business not found"
        action={
          <button className="button" onClick={() => navigate(-1)}>
            Go back
          </button>
        }
      />
    );
  }

  const saved = isBusinessSaved(business.id);
  const tags = tagsByIds(business.tagIds);
  const today = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()];

  const mockAction = (label: string) => {
    setToast(`${label} — mock action for now`);
    window.setTimeout(() => setToast(null), 1800);
  };

  return (
    <div className="pb-6">
      {/* 1. Background photo */}
      <div
        className="business-cover"
        style={{ backgroundImage: `url("${business.coverPhotoUrl}")`, position: 'relative' }}
      >
        <button
          className="button is-small is-rounded m-3"
          style={{ position: 'absolute' }}
          onClick={() => navigate(-1)}
          aria-label="Back"
        >
          <ArrowLeft size={16} />
        </button>
      </div>

      <div className="container px-4" style={{ maxWidth: '48rem' }}>
        {/* 2. Name, rating, reviews, verified */}
        <div className="mt-4">
          <h1 className="title is-4 mb-1 is-flex is-align-items-center" style={{ gap: 6 }}>
            {business.name}
            {business.verified && (
              <BadgeCheck size={20} className="has-text-info" aria-label="Verified business" />
            )}
          </h1>
          <StarRating rating={business.rating} ratingCount={business.ratingCount} size={16} />
          <p className="is-size-7 has-text-grey mt-1">
            {business.address} · {business.distanceKm.toFixed(1)} km away ·{' '}
            {'$'.repeat(business.priceLevel)}
          </p>
        </div>

        {/* 4. Action buttons */}
        <div className="action-buttons-row mt-4">
          <button className="button" onClick={() => mockAction('Add Review')}>
            <MessageSquarePlus size={18} />
            Add Review
          </button>
          <button className="button" onClick={() => mockAction('Contact')}>
            <MessageSquareText size={18} />
            Contact
          </button>
          <button className="button" onClick={() => mockAction('Map')}>
            <Map size={18} />
            Map
          </button>
          <button
            className={`button ${saved ? 'is-primary' : ''}`}
            onClick={() => toggleBusiness(business.id)}
          >
            <Bookmark size={18} fill={saved ? 'currentColor' : 'none'} />
            {saved ? 'Saved' : 'Save'}
          </button>
          <button className="button" onClick={() => mockAction('Share')}>
            <Share2 size={18} />
            Share
          </button>
        </div>

        {/* 3. Photos with tags and rating */}
        <h2 className="title is-6 mt-5 mb-3">Work &amp; styles</h2>
        <div className="gallery-grid">
          {business.photos.map((photo) => (
            <div key={photo.id}>
              <img
                src={photo.url}
                alt=""
                loading="lazy"
                style={{
                  width: '100%',
                  aspectRatio: '4 / 3',
                  objectFit: 'cover',
                  borderRadius: 10,
                }}
              />
              <div className="is-flex is-justify-content-space-between is-align-items-center mt-1">
                <div className="tags mb-0" style={{ gap: 2 }}>
                  {tagsByIds(photo.tagIds).map((t) => (
                    <span key={t.id} className="tag is-small is-light">
                      {t.label}
                    </span>
                  ))}
                </div>
                {photo.rating !== undefined && <StarRating rating={photo.rating} size={11} />}
              </div>
            </div>
          ))}
        </div>

        {/* 7. Services catalog — press & hold a tag for details */}
        <h2 className="title is-6 mt-5 mb-1">Services catalog</h2>
        <p className="is-size-7 has-text-grey mb-3">
          Press and hold a tag for details &amp; pricing.
        </p>
        {KIND_SECTIONS.map(({ kind, title, subtitle }) => {
          const sectionTags = tags.filter((t) => t.kind === kind);
          if (sectionTags.length === 0) return null;
          return (
            <div key={kind} className="mb-4">
              <p className="has-text-weight-semibold is-size-7">
                {title} <span className="has-text-grey has-text-weight-normal">· {subtitle}</span>
              </p>
              <div className="tags mt-2">
                {sectionTags.map((t) => (
                  <TagPill
                    key={t.id}
                    tag={t}
                    matched
                    onLongPress={setInfoTag}
                    onClick={setInfoTag}
                  />
                ))}
              </div>
            </div>
          );
        })}

        {/* 5. Business hours */}
        <h2 className="title is-6 mt-5 mb-3 is-flex is-align-items-center" style={{ gap: 6 }}>
          <Clock size={16} /> Business hours
        </h2>
        <table className="table is-fullwidth is-narrow is-size-7">
          <tbody>
            {business.hours.map(({ day, hours }) => (
              <tr key={day} className={day === today ? 'is-today-row' : ''}>
                <td className={day === today ? 'has-text-weight-bold' : ''}>{day}</td>
                <td
                  className={
                    hours === 'Closed'
                      ? 'has-text-danger has-text-weight-semibold'
                      : day === today
                        ? 'has-text-weight-bold'
                        : ''
                  }
                >
                  {hours}
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* 6. Contact information */}
        <h2 className="title is-6 mt-5 mb-3">Contact</h2>
        <div className="is-flex is-flex-direction-column is-size-7" style={{ gap: '0.5rem' }}>
          {business.phone && (
            <span className="icon-text">
              <Phone size={14} className="mr-2" />
              {business.phone}
            </span>
          )}
          {business.email && (
            <span className="icon-text">
              <Mail size={14} className="mr-2" />
              {business.email}
            </span>
          )}
          {business.website && (
            <span className="icon-text">
              <Globe size={14} className="mr-2" />
              {business.website}
            </span>
          )}
          {business.socials?.instagram && (
            <span className="icon-text">
              <AtSign size={14} className="mr-2" />
              Instagram: {business.socials.instagram}
            </span>
          )}
          {business.socials?.tiktok && (
            <span className="icon-text">
              <Share2 size={14} className="mr-2" />
              TikTok: {business.socials.tiktok}
            </span>
          )}
        </div>

        {/* 8. Notes / booking instructions */}
        {business.notes && (
          <div className="notification is-warning is-light mt-5 py-3">
            <p
              className="has-text-weight-semibold is-size-7 is-flex is-align-items-center"
              style={{ gap: 4 }}
            >
              <StickyNote size={14} /> Booking notes
            </p>
            <p className="is-size-7 mt-1">{business.notes}</p>
          </div>
        )}

        {/* 9. Licensing */}
        {business.licensing && (
          <p className="is-size-7 has-text-grey mt-4 icon-text">
            <FileBadge size={14} className="mr-2" />
            {business.licensing}
          </p>
        )}
      </div>

      {/* Long-press tag info modal */}
      <Modal open={infoTag !== null} title={infoTag?.label} onClose={() => setInfoTag(null)}>
        {infoTag?.info ? (
          <p className="is-size-7">{infoTag.info}</p>
        ) : (
          <p className="is-size-7 has-text-grey">No extra details provided for this service.</p>
        )}
        {(infoTag?.priceFrom !== undefined || infoTag?.durationMin !== undefined) && (
          <div className="tags mt-3">
            {infoTag.priceFrom !== undefined && (
              <span className="tag is-primary is-light">From ${infoTag.priceFrom}</span>
            )}
            {infoTag.durationMin !== undefined && (
              <span className="tag is-light">
                ~{Math.round((infoTag.durationMin / 60) * 10) / 10} h
              </span>
            )}
          </div>
        )}
      </Modal>

      {toast && (
        <div
          className="notification is-dark py-2 px-4 is-size-7"
          style={{
            position: 'fixed',
            bottom: 'calc(var(--kurle-bottom-nav-height) + 1rem)',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 40,
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
