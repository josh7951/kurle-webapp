import { useMemo } from 'react';
import { Link } from 'react-router';
import {
  AlertTriangle,
  BadgeCheck,
  CalendarClock,
  CalendarDays,
  Image,
  ListChecks,
  MessageCircle,
  ShieldCheck,
  Store,
  Wallet,
} from 'lucide-react';

import { StarRating } from '../../components/StarRating';

import { AppointmentCalendar } from './AppointmentCalendar';
import { useBarber } from './BarberContext';
import { currency, daysUntil, isWithinLastDays } from './format';
import { useBookedAppointments } from './schedule';

const QUICK_ACTIONS = [
  { to: '/barber/requests', icon: CalendarClock, label: 'Requests' },
  { to: '/barber/messages', icon: MessageCircle, label: 'Messages' },
  { to: '/barber/shop/catalog', icon: ListChecks, label: 'Catalog' },
  { to: '/barber/shop/photos', icon: Image, label: 'Photos' },
  { to: '/barber/shop/profile', icon: Store, label: 'Profile' },
  { to: '/barber/payments', icon: Wallet, label: 'Payments' },
];

const EXPIRY_WARNING_DAYS = 60;

export function BarberDashboardPage() {
  const { business, requests, threads, transactions, licenses, verificationRequestedAt } =
    useBarber();

  const pendingRequests = requests.filter((r) => r.status === 'PENDING');
  const unreadThreads = threads.filter((t) => t.messages[t.messages.length - 1]?.from === 'USER');

  const last30Net = useMemo(
    () =>
      transactions
        .filter((t) => t.status === 'PAID' && isWithinLastDays(t.occurredAt, 30))
        .reduce((sum, t) => sum + t.net, 0),
    [transactions],
  );

  const upcoming = useBookedAppointments();

  const futureCount = useMemo(
    () => upcoming.filter((a) => new Date(a.when).getTime() >= Date.now()).length,
    [upcoming],
  );

  const expiringLicense = licenses.find(
    (l) => l.status === 'VERIFIED' && daysUntil(l.expiresOn) <= EXPIRY_WARNING_DAYS,
  );
  const pendingLicense = licenses.find((l) => l.status === 'PENDING');

  const stats = [
    {
      label: 'Pending requests',
      value: String(pendingRequests.length),
      icon: CalendarClock,
      to: '/barber/requests',
    },
    {
      label: 'Upcoming appointments',
      value: String(futureCount),
      icon: CalendarDays,
      to: '/barber/requests',
    },
    {
      label: 'Unanswered messages',
      value: String(unreadThreads.length),
      icon: MessageCircle,
      to: '/barber/messages',
    },
    {
      label: 'Earned in 30 days',
      value: currency(last30Net),
      icon: Wallet,
      to: '/barber/payments',
    },
  ];

  return (
    <div className="pb-6">
      <div
        className="business-cover"
        style={{ backgroundImage: `url("${business.coverPhotoUrl}")` }}
      />

      <div className="container px-4" style={{ maxWidth: '52rem' }}>
        <div className="mt-4">
          <h1 className="title is-4 mb-1 is-flex is-align-items-center" style={{ gap: 6 }}>
            {business.name}
            {business.verified && (
              <BadgeCheck size={20} className="has-text-info" aria-label="Verified business" />
            )}
          </h1>
          <StarRating rating={business.rating} ratingCount={business.ratingCount} size={16} />
          <p className="is-size-7 has-text-grey mt-1">{business.address}</p>
        </div>

        {/* Compliance alerts */}
        {pendingLicense && (
          <div
            className="notification is-info is-light mt-4 py-3 is-flex is-align-items-center"
            style={{ gap: '0.75rem' }}
          >
            <ShieldCheck size={20} />
            <div className="is-size-7">
              <p className="has-text-weight-semibold">{pendingLicense.type} is under review</p>
              <p>We&apos;ll let you know once it&apos;s approved.</p>
            </div>
          </div>
        )}
        {expiringLicense && (
          <div
            className="notification is-warning is-light mt-3 py-3 is-flex is-align-items-center"
            style={{ gap: '0.75rem' }}
          >
            <AlertTriangle size={20} />
            <div className="is-size-7">
              <p className="has-text-weight-semibold">
                {expiringLicense.type} expires in {daysUntil(expiringLicense.expiresOn)} days
              </p>
              <Link to="/barber/shop/licenses">Renew it to keep your verified badge →</Link>
            </div>
          </div>
        )}
        {!business.verified && !pendingLicense && !verificationRequestedAt && (
          <div
            className="notification is-light mt-4 py-3 is-flex is-align-items-center"
            style={{ gap: '0.75rem' }}
          >
            <BadgeCheck size={20} />
            <div className="is-size-7">
              <p className="has-text-weight-semibold">You&apos;re not verified yet</p>
              <Link to="/barber/shop/licenses">Add a license to request the verified badge →</Link>
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="barber-stat-grid mt-4">
          {stats.map(({ label, value, icon: Icon, to }) => (
            <Link key={label} to={to} className="box py-3 has-text-inherit">
              <div className="is-flex is-align-items-center" style={{ gap: '0.6rem' }}>
                <Icon size={18} className="has-text-primary" />
                <span className="is-size-7 has-text-grey">{label}</span>
              </div>
              <p className="title is-4 mt-2 mb-0">{value}</p>
            </Link>
          ))}
        </div>

        {/* Schedule */}
        <h2 className="title is-6 mt-5 mb-3">Requests &amp; appointments</h2>
        <AppointmentCalendar appointments={upcoming} />
        {upcoming.length === 0 && (
          <p className="is-size-7 has-text-grey has-text-centered mt-3">
            Nothing booked yet. Accept a request to fill your calendar.
          </p>
        )}

        {/* Quick actions */}
        <h2 className="title is-6 mt-5 mb-3">Manage your shop</h2>
        <div className="barber-action-grid">
          {QUICK_ACTIONS.map(({ to, icon: Icon, label }) => (
            <Link key={to} to={to} className="box py-4 has-text-centered has-text-inherit">
              <Icon size={22} className="has-text-primary" />
              <p className="is-size-7 mt-2 has-text-weight-medium">{label}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
