import { Link } from 'react-router';
import { ArrowLeft, CalendarClock, Image, ListChecks, MessageCircle, Store } from 'lucide-react';

const PLANNED = [
  {
    icon: CalendarClock,
    title: 'Incoming requests',
    desc: 'Accept or decline client service requests, propose times.',
  },
  {
    icon: Store,
    title: 'Business profile editor',
    desc: 'Name, cover photo, address, hours, contacts, socials, licensing.',
  },
  {
    icon: ListChecks,
    title: 'Services catalog editor',
    desc: 'Manage specialty, amenity, and care tags with pricing & notes.',
  },
  {
    icon: Image,
    title: 'Photo uploads',
    desc: 'Upload work photos, tag them with services, feature your best.',
  },
  {
    icon: MessageCircle,
    title: 'Client messages',
    desc: 'Reply to inquiries and confirm bookings.',
  },
];

export function BarberDashboardPage() {
  return (
    <div className="container px-4 py-4" style={{ maxWidth: '40rem' }}>
      <Link to="/me" className="button is-small is-rounded mb-4">
        <ArrowLeft size={16} className="mr-1" /> Back
      </Link>
      <h1 className="title is-4">Barber / Business view</h1>
      <p className="is-size-7 has-text-grey mb-4">
        Stub — this view is planned for a later phase. It will let barbers and shops run their
        business:
      </p>
      {PLANNED.map(({ icon: Icon, title, desc }) => (
        <div
          key={title}
          className="box py-3 is-flex is-align-items-flex-start"
          style={{ gap: '0.75rem' }}
        >
          <Icon size={20} className="has-text-primary mt-1" />
          <div>
            <p className="has-text-weight-semibold is-size-7">{title}</p>
            <p className="is-size-7 has-text-grey">{desc}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
