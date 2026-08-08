import { useState, type ElementType } from 'react';
import { Link, useNavigate } from 'react-router';
import {
  BadgeCheck,
  ChevronRight,
  Eye,
  Image,
  ListChecks,
  RotateCcw,
  ShieldCheck,
  Store,
  UserRound,
} from 'lucide-react';

import { Modal } from '../../components/Modal';
import { useAuth } from '../auth/AuthContext';

import { useBarber } from './BarberContext';

export function ShopHubPage() {
  const { business, catalog, photos, licenses, resetBarberData } = useBarber();
  const { switchRole } = useAuth();
  const navigate = useNavigate();
  const [resetOpen, setResetOpen] = useState(false);

  const verifiedCount = licenses.filter((l) => l.status === 'VERIFIED').length;

  const groups: {
    title: string;
    items: {
      icon: ElementType;
      label: string;
      note?: string;
      to?: string;
      onClick?: () => void;
    }[];
  }[] = [
    {
      title: 'Shop',
      items: [
        { icon: Store, label: 'Business profile', note: business.name, to: '/barber/shop/profile' },
        {
          icon: ListChecks,
          label: 'Services catalog',
          note: `${catalog.length} tags`,
          to: '/barber/shop/catalog',
        },
        {
          icon: Image,
          label: 'Work photos',
          note: `${photos.length} photos`,
          to: '/barber/shop/photos',
        },
      ],
    },
    {
      title: 'Compliance',
      items: [
        {
          icon: ShieldCheck,
          label: 'Licenses & verification',
          note: `${verifiedCount} verified`,
          to: '/barber/shop/licenses',
        },
      ],
    },
    {
      title: 'Account',
      items: [
        { icon: Eye, label: 'View public listing', to: `/business/${business.id}` },
        {
          icon: UserRound,
          label: 'Switch to client view',
          onClick: () => {
            switchRole('CLIENT');
            navigate('/home');
          },
        },
        { icon: RotateCcw, label: 'Reset demo data', onClick: () => setResetOpen(true) },
      ],
    },
  ];

  return (
    <div className="container px-4 py-4" style={{ maxWidth: '36rem' }}>
      <div className="is-flex is-align-items-center mb-5" style={{ gap: '1rem' }}>
        <figure className="image is-64x64">
          <img
            src={business.coverPhotoUrl}
            alt=""
            style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 12 }}
          />
        </figure>
        <div>
          <h1 className="title is-5 mb-1 is-flex is-align-items-center" style={{ gap: 6 }}>
            {business.name}
            {business.verified && <BadgeCheck size={18} className="has-text-info" />}
          </h1>
          <p className="is-size-7 has-text-grey">{business.address}</p>
        </div>
      </div>

      {groups.map((group) => (
        <div key={group.title} className="mb-4">
          <p className="has-text-weight-semibold is-size-7 has-text-grey mb-2">
            {group.title.toUpperCase()}
          </p>
          <div className="box p-0">
            {group.items.map(({ icon: Icon, label, note, to, onClick }, i) => {
              const row = (
                <div
                  className="is-flex is-align-items-center is-justify-content-space-between px-4 py-3"
                  style={{ borderTop: i > 0 ? '1px solid var(--bulma-border)' : undefined }}
                >
                  <span
                    className="is-flex is-align-items-center is-size-7"
                    style={{ gap: '0.6rem' }}
                  >
                    <Icon size={16} className="has-text-grey" />
                    <span className="has-text-weight-medium">{label}</span>
                  </span>
                  <span
                    className="is-flex is-align-items-center is-size-7 has-text-grey"
                    style={{ gap: 4 }}
                  >
                    {note}
                    <ChevronRight size={14} />
                  </span>
                </div>
              );
              if (to) {
                return (
                  <Link key={label} to={to} className="is-block has-text-inherit">
                    {row}
                  </Link>
                );
              }
              return (
                <div
                  key={label}
                  className="is-clickable"
                  role="button"
                  tabIndex={0}
                  onClick={onClick}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onClick?.();
                    }
                  }}
                >
                  {row}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      <Modal open={resetOpen} title="Reset demo data" onClose={() => setResetOpen(false)}>
        <p className="is-size-7 mb-4">
          This clears every business-side edit you&apos;ve made — profile, catalog, photos, request
          responses, licenses, and payment actions — and restores the sample data.
        </p>
        <button
          className="button is-danger is-light is-fullwidth"
          onClick={() => {
            resetBarberData();
            setResetOpen(false);
          }}
        >
          Reset everything
        </button>
      </Modal>
    </div>
  );
}
