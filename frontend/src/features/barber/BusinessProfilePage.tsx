import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, RefreshCw } from 'lucide-react';

import { salonImage } from '../../mocks/tagImages';
import type { DayHours } from '../../types';

import { useBarber } from './BarberContext';

const DAYS: DayHours['day'][] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

interface Draft {
  name: string;
  coverPhotoUrl: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  instagram: string;
  tiktok: string;
  facebook: string;
  notes: string;
  priceLevel: 1 | 2 | 3;
  hours: DayHours[];
}

export function BusinessProfilePage() {
  const { business, updateProfile } = useBarber();

  const [draft, setDraft] = useState<Draft>(() => ({
    name: business.name,
    coverPhotoUrl: business.coverPhotoUrl,
    address: business.address,
    phone: business.phone ?? '',
    email: business.email ?? '',
    website: business.website ?? '',
    instagram: business.socials?.instagram ?? '',
    tiktok: business.socials?.tiktok ?? '',
    facebook: business.socials?.facebook ?? '',
    notes: business.notes ?? '',
    priceLevel: business.priceLevel,
    hours: DAYS.map((day) => business.hours.find((h) => h.day === day) ?? { day, hours: 'Closed' }),
  }));
  const [dirty, setDirty] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => {
    setDraft((d) => ({ ...d, [key]: value }));
    setDirty(true);
  };

  const setDayHours = (day: DayHours['day'], hours: string) => {
    setDraft((d) => ({ ...d, hours: d.hours.map((h) => (h.day === day ? { ...h, hours } : h)) }));
    setDirty(true);
  };

  const regenerateCover = () =>
    set('coverPhotoUrl', salonImage(Math.floor(Math.random() * 1000), 1200, 500, draft.name));

  const save = () => {
    updateProfile({
      name: draft.name.trim(),
      coverPhotoUrl: draft.coverPhotoUrl,
      address: draft.address.trim(),
      phone: draft.phone.trim() || undefined,
      email: draft.email.trim() || undefined,
      website: draft.website.trim() || undefined,
      socials: {
        instagram: draft.instagram.trim() || undefined,
        tiktok: draft.tiktok.trim() || undefined,
        facebook: draft.facebook.trim() || undefined,
      },
      notes: draft.notes.trim() || undefined,
      priceLevel: draft.priceLevel,
      hours: draft.hours,
    });
    setDirty(false);
    setToast('Profile saved');
    window.setTimeout(() => setToast(null), 1800);
  };

  return (
    <div className="container px-4 py-4 pb-6" style={{ maxWidth: '42rem' }}>
      <Link to="/barber/shop" className="button is-small is-rounded mb-4">
        <ArrowLeft size={16} className="mr-1" /> Shop
      </Link>
      <h1 className="title is-4 mb-4">Business profile</h1>

      {/* Cover */}
      <div
        className="business-cover mb-2"
        style={{ backgroundImage: `url("${draft.coverPhotoUrl}")`, borderRadius: 12 }}
      />
      <button className="button is-small is-rounded mb-5" onClick={regenerateCover}>
        <RefreshCw size={14} className="mr-1" /> Change cover photo
      </button>

      <h2 className="title is-6 mb-3">Basics</h2>
      <div className="field">
        <label className="label is-small" htmlFor="biz-name">
          Business name
        </label>
        <div className="control">
          <input
            id="biz-name"
            className="input"
            value={draft.name}
            onChange={(e) => set('name', e.target.value)}
          />
        </div>
      </div>
      <div className="field">
        <label className="label is-small" htmlFor="biz-address">
          Address
        </label>
        <div className="control">
          <input
            id="biz-address"
            className="input"
            value={draft.address}
            onChange={(e) => set('address', e.target.value)}
          />
        </div>
      </div>
      <div className="field">
        <label className="label is-small" htmlFor="biz-price">
          Price level
        </label>
        <div className="control">
          <div className="select is-fullwidth">
            <select
              id="biz-price"
              value={draft.priceLevel}
              onChange={(e) => set('priceLevel', Number(e.target.value) as 1 | 2 | 3)}
            >
              <option value={1}>$ — Budget friendly</option>
              <option value={2}>$$ — Mid range</option>
              <option value={3}>$$$ — Premium</option>
            </select>
          </div>
        </div>
      </div>

      <h2 className="title is-6 mt-5 mb-3">Contact</h2>
      <div className="field">
        <label className="label is-small" htmlFor="biz-phone">
          Phone
        </label>
        <div className="control">
          <input
            id="biz-phone"
            className="input"
            type="tel"
            value={draft.phone}
            onChange={(e) => set('phone', e.target.value)}
          />
        </div>
      </div>
      <div className="field">
        <label className="label is-small" htmlFor="biz-email">
          Email
        </label>
        <div className="control">
          <input
            id="biz-email"
            className="input"
            type="email"
            value={draft.email}
            onChange={(e) => set('email', e.target.value)}
          />
        </div>
      </div>
      <div className="field">
        <label className="label is-small" htmlFor="biz-website">
          Website
        </label>
        <div className="control">
          <input
            id="biz-website"
            className="input"
            type="url"
            value={draft.website}
            onChange={(e) => set('website', e.target.value)}
          />
        </div>
      </div>

      <h2 className="title is-6 mt-5 mb-3">Socials</h2>
      <div className="field">
        <label className="label is-small" htmlFor="biz-ig">
          Instagram
        </label>
        <div className="control">
          <input
            id="biz-ig"
            className="input"
            placeholder="@handle"
            value={draft.instagram}
            onChange={(e) => set('instagram', e.target.value)}
          />
        </div>
      </div>
      <div className="field">
        <label className="label is-small" htmlFor="biz-tt">
          TikTok
        </label>
        <div className="control">
          <input
            id="biz-tt"
            className="input"
            placeholder="@handle"
            value={draft.tiktok}
            onChange={(e) => set('tiktok', e.target.value)}
          />
        </div>
      </div>
      <div className="field">
        <label className="label is-small" htmlFor="biz-fb">
          Facebook
        </label>
        <div className="control">
          <input
            id="biz-fb"
            className="input"
            placeholder="Page name"
            value={draft.facebook}
            onChange={(e) => set('facebook', e.target.value)}
          />
        </div>
      </div>

      <h2 className="title is-6 mt-5 mb-3">Business hours</h2>
      <div className="box p-0">
        {draft.hours.map((h, i) => (
          <div
            key={h.day}
            className="is-flex is-align-items-center px-4 py-2"
            style={{
              gap: '0.75rem',
              borderTop: i > 0 ? '1px solid var(--bulma-border)' : undefined,
            }}
          >
            <span className="is-size-7 has-text-weight-semibold" style={{ width: '2.5rem' }}>
              {h.day}
            </span>
            <input
              className="input is-small"
              value={h.hours}
              aria-label={`${h.day} hours`}
              onChange={(e) => setDayHours(h.day, e.target.value)}
              placeholder="9:00 AM – 6:00 PM or Closed"
            />
          </div>
        ))}
      </div>

      <h2 className="title is-6 mt-5 mb-3">Booking notes</h2>
      <div className="field">
        <div className="control">
          <textarea
            className="textarea"
            rows={4}
            aria-label="Booking notes"
            value={draft.notes}
            onChange={(e) => set('notes', e.target.value)}
            placeholder="Deposit policy, prep instructions, cancellation window…"
          />
        </div>
      </div>

      <div className="barber-save-bar mt-4">
        <button className="button is-primary is-fullwidth" disabled={!dirty} onClick={save}>
          {dirty ? 'Save changes' : 'All changes saved'}
        </button>
      </div>

      {toast && <div className="notification is-primary is-light mt-3 py-2 is-size-7">{toast}</div>}
    </div>
  );
}
