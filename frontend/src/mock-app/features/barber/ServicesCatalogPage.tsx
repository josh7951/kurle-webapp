import { useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, Pencil } from 'lucide-react';

import { Modal } from '../../components/Modal';
import { TagPill } from '../../components/TagPill';
import { AMENITY_TAGS, CARE_TAGS, SPECIALTY_TAGS, tagById } from '../../mocks/tags';
import type { CatalogEntry, ServiceTag } from '../../types';

import { useBarber } from './BarberContext';
import { currency, durationLabel } from './format';

const SECTIONS: {
  kind: ServiceTag['kind'];
  title: string;
  subtitle: string;
  tags: ServiceTag[];
}[] = [
  {
    kind: 'SPECIALTY',
    title: 'Specialties',
    subtitle: 'Hair services & stylings you offer',
    tags: SPECIALTY_TAGS,
  },
  { kind: 'AMENITY', title: 'Amenities', subtitle: 'What your shop provides', tags: AMENITY_TAGS },
  { kind: 'CARE', title: 'Care offerings', subtitle: 'Comfort & accessibility', tags: CARE_TAGS },
];

export function ServicesCatalogPage() {
  const { catalog, toggleCatalogTag, setCatalogEntry, isInCatalog } = useBarber();

  const [editing, setEditing] = useState<CatalogEntry | null>(null);
  const [priceFrom, setPriceFrom] = useState('');
  const [durationMin, setDurationMin] = useState('');
  const [note, setNote] = useState('');

  const openEditor = (entry: CatalogEntry) => {
    setPriceFrom(entry.priceFrom !== undefined ? String(entry.priceFrom) : '');
    setDurationMin(entry.durationMin !== undefined ? String(entry.durationMin) : '');
    setNote(entry.note ?? '');
    setEditing(entry);
  };

  const saveEntry = () => {
    if (!editing) return;
    const price = Number.parseFloat(priceFrom);
    const duration = Number.parseInt(durationMin, 10);
    setCatalogEntry({
      tagId: editing.tagId,
      priceFrom: Number.isFinite(price) ? price : undefined,
      durationMin: Number.isFinite(duration) ? duration : undefined,
      note: note.trim() || undefined,
    });
    setEditing(null);
  };

  const editingTag = editing ? tagById(editing.tagId) : undefined;
  const selectedSpecialties = catalog.filter((e) => tagById(e.tagId)?.kind === 'SPECIALTY');

  return (
    <div className="container px-4 py-4" style={{ maxWidth: '48rem' }}>
      <Link to="/barber/shop" className="button is-small is-rounded mb-4">
        <ArrowLeft size={16} className="mr-1" /> Shop
      </Link>
      <h1 className="title is-4 mb-1">Services catalog</h1>
      <p className="is-size-7 has-text-grey mb-4">
        Tap a tag to add or remove it from your listing. Clients search by these.
      </p>

      {SECTIONS.map(({ kind, title, subtitle, tags }) => (
        <div key={kind} className="mb-5">
          <h2 className="title is-6 mb-1">{title}</h2>
          <p className="is-size-7 has-text-grey mb-2">{subtitle}</p>
          <div className="tags">
            {tags.map((tag) => (
              <TagPill
                key={tag.id}
                tag={tag}
                selected={isInCatalog(tag.id)}
                onClick={() => toggleCatalogTag(tag.id)}
              />
            ))}
          </div>
        </div>
      ))}

      <h2 className="title is-6 mb-1">Pricing &amp; duration</h2>
      <p className="is-size-7 has-text-grey mb-3">
        Shown to clients on your services list. Specialties only.
      </p>
      {selectedSpecialties.length === 0 ? (
        <div className="box py-4 has-text-centered is-size-7 has-text-grey">
          Add a specialty above to set its pricing.
        </div>
      ) : (
        <div className="box p-0">
          {selectedSpecialties.map((entry, i) => {
            const tag = tagById(entry.tagId);
            return (
              <div
                key={entry.tagId}
                className="is-flex is-align-items-center is-justify-content-space-between px-4 py-3"
                style={{ borderTop: i > 0 ? '1px solid var(--bulma-border)' : undefined }}
              >
                <div style={{ minWidth: 0 }}>
                  <p className="is-size-7 has-text-weight-semibold">{tag?.label ?? entry.tagId}</p>
                  <p className="is-size-7 has-text-grey">
                    {entry.priceFrom !== undefined
                      ? `from ${currency(entry.priceFrom)}`
                      : 'No price set'}
                    {entry.durationMin !== undefined && ` · ${durationLabel(entry.durationMin)}`}
                  </p>
                </div>
                <button className="button is-small is-rounded" onClick={() => openEditor(entry)}>
                  <Pencil size={14} className="mr-1" /> Edit
                </button>
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={editing !== null}
        title={editingTag?.label ?? 'Edit service'}
        onClose={() => setEditing(null)}
      >
        <div className="field">
          <label className="label is-small" htmlFor="catalog-price">
            Starting price (USD)
          </label>
          <div className="control">
            <input
              id="catalog-price"
              className="input"
              type="number"
              min="0"
              step="5"
              value={priceFrom}
              onChange={(e) => setPriceFrom(e.target.value)}
            />
          </div>
        </div>
        <div className="field">
          <label className="label is-small" htmlFor="catalog-duration">
            Duration (minutes)
          </label>
          <div className="control">
            <input
              id="catalog-duration"
              className="input"
              type="number"
              min="0"
              step="15"
              value={durationMin}
              onChange={(e) => setDurationMin(e.target.value)}
            />
          </div>
        </div>
        <div className="field">
          <label className="label is-small" htmlFor="catalog-note">
            Client notes
          </label>
          <div className="control">
            <textarea
              id="catalog-note"
              className="textarea"
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Prep instructions, what's included, add-ons…"
            />
          </div>
        </div>
        <button className="button is-primary is-fullwidth" onClick={saveEntry}>
          Save
        </button>
      </Modal>
    </div>
  );
}
