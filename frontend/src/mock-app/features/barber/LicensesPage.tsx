import { useState } from 'react';
import { Link } from 'react-router';
import { AlertTriangle, ArrowLeft, BadgeCheck, FileText, Plus, Trash2, Upload } from 'lucide-react';

import { EmptyState } from '../../components/EmptyState';
import { Modal } from '../../components/Modal';
import { LICENSE_TYPES } from '../../mocks/barberData';
import type { License, LicenseStatus } from '../../types';

import { useBarber } from './BarberContext';
import { daysUntil } from './format';

const EXPIRY_WARNING_DAYS = 60;

const STATUS_TAG: Record<LicenseStatus, string> = {
  VERIFIED: 'is-success',
  PENDING: 'is-warning',
  EXPIRED: 'is-danger',
  REJECTED: 'is-danger',
};

const STATUS_LABEL: Record<LicenseStatus, string> = {
  VERIFIED: 'Verified',
  PENDING: 'Under review',
  EXPIRED: 'Expired',
  REJECTED: 'Rejected',
};

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

const emptyForm = {
  type: LICENSE_TYPES[0],
  number: '',
  issuingAuthority: '',
  issuedOn: '',
  expiresOn: '',
  documentName: '',
};

export function LicensesPage() {
  const { licenses, addLicense, removeLicense, requestVerification, verificationRequestedAt } =
    useBarber();

  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [confirmDelete, setConfirmDelete] = useState<License | null>(null);

  const hasVerified = licenses.some((l) => l.status === 'VERIFIED');
  const hasPending = licenses.some((l) => l.status === 'PENDING');

  const set = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const canSubmit =
    form.number.trim() !== '' && form.issuingAuthority.trim() !== '' && form.expiresOn !== '';

  const submit = () => {
    if (!canSubmit) return;
    addLicense({
      id: `lic-${Date.now()}`,
      type: form.type,
      number: form.number.trim(),
      issuingAuthority: form.issuingAuthority.trim(),
      issuedOn: form.issuedOn || new Date().toISOString().slice(0, 10),
      expiresOn: form.expiresOn,
      status: 'PENDING',
      documentName: form.documentName || undefined,
    });
    setForm(emptyForm);
    setAddOpen(false);
  };

  return (
    <div className="container px-4 py-4" style={{ maxWidth: '42rem' }}>
      <Link to="/barber/shop" className="button is-small is-rounded mb-4">
        <ArrowLeft size={16} className="mr-1" /> Shop
      </Link>

      <div className="is-flex is-justify-content-space-between is-align-items-flex-start mb-1">
        <h1 className="title is-4 mb-0">Licenses &amp; verification</h1>
        <button className="button is-small is-primary is-rounded" onClick={() => setAddOpen(true)}>
          <Plus size={15} className="mr-1" /> Add
        </button>
      </div>
      <p className="is-size-7 has-text-grey mb-4">
        Kurle checks your licensing before granting the verified badge clients look for.
      </p>

      {/* Verification status */}
      <div
        className={`notification py-3 is-flex is-align-items-center ${
          hasVerified ? 'is-success is-light' : hasPending ? 'is-info is-light' : 'is-light'
        }`}
        style={{ gap: '0.75rem' }}
      >
        <BadgeCheck size={22} />
        <div className="is-size-7" style={{ flex: 1 }}>
          <p className="has-text-weight-semibold">
            {hasVerified
              ? 'Verified business'
              : hasPending
                ? 'Verification under review'
                : 'Not verified'}
          </p>
          <p>
            {hasVerified
              ? 'Your badge is live on your public listing.'
              : hasPending
                ? 'We are reviewing your submitted documents.'
                : 'Add a valid license to request the badge.'}
          </p>
          {verificationRequestedAt && !hasVerified && (
            <p className="has-text-grey mt-1">Requested {formatDate(verificationRequestedAt)}</p>
          )}
        </div>
        {!hasVerified && (
          <button
            className="button is-small is-primary"
            disabled={licenses.length === 0 || verificationRequestedAt !== undefined}
            onClick={requestVerification}
          >
            {verificationRequestedAt ? 'Requested' : 'Request badge'}
          </button>
        )}
      </div>

      {licenses.length === 0 ? (
        <EmptyState
          icon={<FileText size={36} />}
          title="No licenses on file"
          subtitle="Add your cosmetology, barbering, or establishment credentials."
          action={
            <button className="button is-primary" onClick={() => setAddOpen(true)}>
              Add a license
            </button>
          }
        />
      ) : (
        licenses.map((license) => {
          const days = daysUntil(license.expiresOn);
          const expiringSoon =
            license.status === 'VERIFIED' && days > 0 && days <= EXPIRY_WARNING_DAYS;
          return (
            <div key={license.id} className="box">
              <div
                className="is-flex is-justify-content-space-between is-align-items-flex-start"
                style={{ gap: '0.75rem' }}
              >
                <div style={{ minWidth: 0 }}>
                  <p className="has-text-weight-semibold is-size-6">{license.type}</p>
                  <p className="is-size-7 has-text-grey">
                    #{license.number} · {license.issuingAuthority}
                  </p>
                  <p className="is-size-7 has-text-grey mt-1">
                    Issued {formatDate(license.issuedOn)} · Expires {formatDate(license.expiresOn)}
                  </p>
                  {license.documentName && (
                    <p
                      className="is-size-7 has-text-grey mt-1 is-flex is-align-items-center"
                      style={{ gap: 4 }}
                    >
                      <FileText size={13} /> {license.documentName}
                    </p>
                  )}
                </div>
                <div className="has-text-right is-flex-shrink-0">
                  <span className={`tag is-small ${STATUS_TAG[license.status]}`}>
                    {STATUS_LABEL[license.status]}
                  </span>
                  <div className="mt-2">
                    <button
                      className="button is-small is-rounded is-danger is-light"
                      onClick={() => setConfirmDelete(license)}
                      aria-label={`Remove ${license.type}`}
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>
              </div>

              {expiringSoon && (
                <div
                  className="notification is-warning is-light mt-3 mb-0 py-2 is-size-7 is-flex is-align-items-center"
                  style={{ gap: '0.5rem' }}
                >
                  <AlertTriangle size={16} />
                  Expires in {days} days — upload a renewal to keep your badge.
                </div>
              )}
              {license.status === 'EXPIRED' && (
                <div
                  className="notification is-danger is-light mt-3 mb-0 py-2 is-size-7 is-flex is-align-items-center"
                  style={{ gap: '0.5rem' }}
                >
                  <AlertTriangle size={16} />
                  This license expired {formatDate(license.expiresOn)}. It no longer counts toward
                  verification.
                </div>
              )}
            </div>
          );
        })
      )}

      <Modal open={addOpen} title="Add a license" onClose={() => setAddOpen(false)}>
        <div className="field">
          <label className="label is-small" htmlFor="lic-type">
            License type
          </label>
          <div className="control">
            <div className="select is-fullwidth">
              <select id="lic-type" value={form.type} onChange={(e) => set('type', e.target.value)}>
                {LICENSE_TYPES.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <div className="field">
          <label className="label is-small" htmlFor="lic-number">
            License number
          </label>
          <div className="control">
            <input
              id="lic-number"
              className="input"
              value={form.number}
              onChange={(e) => set('number', e.target.value)}
            />
          </div>
        </div>
        <div className="field">
          <label className="label is-small" htmlFor="lic-authority">
            Issuing authority
          </label>
          <div className="control">
            <input
              id="lic-authority"
              className="input"
              value={form.issuingAuthority}
              onChange={(e) => set('issuingAuthority', e.target.value)}
              placeholder="State Board of Cosmetology"
            />
          </div>
        </div>
        <div className="field">
          <label className="label is-small" htmlFor="lic-issued">
            Issued on
          </label>
          <div className="control">
            <input
              id="lic-issued"
              className="input"
              type="date"
              value={form.issuedOn}
              onChange={(e) => set('issuedOn', e.target.value)}
            />
          </div>
        </div>
        <div className="field">
          <label className="label is-small" htmlFor="lic-expires">
            Expires on
          </label>
          <div className="control">
            <input
              id="lic-expires"
              className="input"
              type="date"
              value={form.expiresOn}
              onChange={(e) => set('expiresOn', e.target.value)}
            />
          </div>
        </div>
        <div className="field">
          <span className="label is-small">Proof document</span>
          <div className="file has-name is-fullwidth">
            <label className="file-label">
              <input
                className="file-input"
                type="file"
                accept="image/*,application/pdf"
                onChange={(e) => set('documentName', e.target.files?.[0]?.name ?? '')}
              />
              <span className="file-cta">
                <Upload size={15} className="mr-2" />
                <span className="file-label">Choose file</span>
              </span>
              <span className="file-name">{form.documentName || 'No file selected'}</span>
            </label>
          </div>
          <p className="help">Demo only — the file name is recorded, the file is never uploaded.</p>
        </div>
        <button
          className="button is-primary is-fullwidth mt-2"
          disabled={!canSubmit}
          onClick={submit}
        >
          Submit for review
        </button>
      </Modal>

      <Modal
        open={confirmDelete !== null}
        title="Remove license"
        onClose={() => setConfirmDelete(null)}
      >
        <p className="is-size-7 mb-4">
          Remove {confirmDelete?.type} #{confirmDelete?.number}? If it was your only verified
          credential, your badge will be removed too.
        </p>
        <button
          className="button is-danger is-light is-fullwidth"
          onClick={() => {
            if (confirmDelete) removeLicense(confirmDelete.id);
            setConfirmDelete(null);
          }}
        >
          Remove license
        </button>
      </Modal>
    </div>
  );
}
