import { useRef, useState } from 'react';
import { Link } from 'react-router';
import { ArrowLeft, ImagePlus, Pencil, Trash2, Upload } from 'lucide-react';

import { EmptyState } from '../../components/EmptyState';
import { Modal } from '../../components/Modal';
import { TagPill } from '../../components/TagPill';
import { tagById, tagsByIds } from '../../mocks/tags';
import { tagImage } from '../../mocks/tagImages';
import type { BusinessPhoto } from '../../types';

import { useBarber } from './BarberContext';

export function PhotoManagerPage() {
  const { business, catalog, photos, addPhoto, setPhotoTags, removePhoto } = useBarber();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [uploadOpen, setUploadOpen] = useState(false);
  const [editing, setEditing] = useState<BusinessPhoto | null>(null);
  const [draftTagIds, setDraftTagIds] = useState<string[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);

  const specialties = catalog
    .map((e) => tagById(e.tagId))
    .filter((t) => t?.kind === 'SPECIALTY')
    .filter((t): t is NonNullable<typeof t> => t !== undefined);

  const toggleDraftTag = (id: string) =>
    setDraftTagIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));

  const openUpload = () => {
    setDraftTagIds([]);
    setFileName(null);
    setUploadOpen(true);
  };

  const confirmUpload = () => {
    // Mock upload: the picked file is never read or stored — the preview image
    // is generated from the primary service tag instead.
    const primary = draftTagIds[0] ?? specialties[0]?.id ?? 'haircut';
    addPhoto({
      id: `photo-${Date.now()}`,
      url: tagImage(primary, Math.floor(Math.random() * 1000)),
      tagIds: draftTagIds,
    });
    setUploadOpen(false);
  };

  const openEditor = (photo: BusinessPhoto) => {
    setDraftTagIds(photo.tagIds);
    setEditing(photo);
  };

  const saveTags = () => {
    if (!editing) return;
    setPhotoTags(editing.id, draftTagIds);
    setEditing(null);
  };

  const tagPicker = (
    <div className="tags">
      {specialties.map((tag) => (
        <TagPill
          key={tag.id}
          tag={tag}
          selected={draftTagIds.includes(tag.id)}
          onClick={() => toggleDraftTag(tag.id)}
        />
      ))}
    </div>
  );

  return (
    <div className="container px-4 py-4" style={{ maxWidth: '48rem' }}>
      <Link to="/barber/shop" className="button is-small is-rounded mb-4">
        <ArrowLeft size={16} className="mr-1" /> Shop
      </Link>

      <div className="is-flex is-justify-content-space-between is-align-items-flex-start mb-1">
        <h1 className="title is-4 mb-0">Work photos</h1>
        <button className="button is-small is-primary is-rounded" onClick={openUpload}>
          <ImagePlus size={15} className="mr-1" /> Upload
        </button>
      </div>
      <p className="is-size-7 has-text-grey mb-4">
        Tag each photo with the services it shows so it appears in matching searches.
        {photos.length > 0 &&
          ` ${photos.length} photo${photos.length === 1 ? '' : 's'} on ${business.name}.`}
      </p>

      {photos.length === 0 ? (
        <EmptyState
          icon={<ImagePlus size={36} />}
          title="No photos yet"
          subtitle="Your best work is what convinces clients to book."
          action={
            <button className="button is-primary" onClick={openUpload}>
              Upload a photo
            </button>
          }
        />
      ) : (
        <div className="gallery-grid">
          {photos.map((photo) => (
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
              <div className="tags mt-1 mb-1" style={{ gap: 2 }}>
                {tagsByIds(photo.tagIds).map((t) => (
                  <span key={t.id} className="tag is-small">
                    {t.label}
                  </span>
                ))}
                {photo.tagIds.length === 0 && (
                  <span className="tag is-small is-warning">Untagged</span>
                )}
              </div>
              <div className="is-flex" style={{ gap: '0.4rem' }}>
                <button className="button is-small is-rounded" onClick={() => openEditor(photo)}>
                  <Pencil size={13} className="mr-1" /> Tags
                </button>
                <button
                  className="button is-small is-rounded is-danger is-light"
                  onClick={() => removePhoto(photo.id)}
                  aria-label="Delete photo"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={uploadOpen} title="Upload a photo" onClose={() => setUploadOpen(false)}>
        <div className="field">
          <button className="button is-fullwidth" onClick={() => fileInputRef.current?.click()}>
            <Upload size={16} className="mr-2" />
            {fileName ?? 'Choose an image'}
          </button>
          <input
            ref={fileInputRef}
            className="is-hidden"
            type="file"
            accept="image/*"
            onChange={(e) => setFileName(e.target.files?.[0]?.name ?? null)}
          />
          <p className="help">Demo only — a placeholder image is generated from the tags below.</p>
        </div>
        <div className="field">
          <span className="label is-small">Services shown</span>
          {tagPicker}
        </div>
        <button className="button is-primary is-fullwidth mt-2" onClick={confirmUpload}>
          Add photo
        </button>
      </Modal>

      <Modal open={editing !== null} title="Edit photo tags" onClose={() => setEditing(null)}>
        {editing && (
          <img
            src={editing.url}
            alt=""
            style={{ width: '100%', aspectRatio: '4 / 3', objectFit: 'cover', borderRadius: 10 }}
            className="mb-3"
          />
        )}
        {tagPicker}
        <button className="button is-primary is-fullwidth mt-3" onClick={saveTags}>
          Save tags
        </button>
      </Modal>
    </div>
  );
}
