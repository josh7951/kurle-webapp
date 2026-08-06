import { Link } from 'react-router';
import { ArrowLeft, BadgeCheck, ChartBar, Flag, LifeBuoy, Tags, Users } from 'lucide-react';

const PLANNED = [
  {
    icon: BadgeCheck,
    title: 'Verification queue',
    desc: 'Review business license docs and grant the verified badge.',
  },
  {
    icon: Flag,
    title: 'Content moderation',
    desc: 'Handle reported photos, reviews, and messages.',
  },
  {
    icon: Users,
    title: 'User & business management',
    desc: 'Search, suspend, or restore accounts.',
  },
  {
    icon: LifeBuoy,
    title: 'Support tickets',
    desc: 'Customer-service inbox with status tracking.',
  },
  {
    icon: Tags,
    title: 'Tag catalog management',
    desc: 'Source of truth for Specialty / Amenity / Care tags.',
  },
  {
    icon: ChartBar,
    title: 'Analytics',
    desc: 'Requests sent, match rates, active businesses per area.',
  },
];

export function AdminDashboardPage() {
  return (
    <div className="container px-4 py-4" style={{ maxWidth: '40rem' }}>
      <Link to="/me" className="button is-small is-rounded mb-4">
        <ArrowLeft size={16} className="mr-1" /> Back
      </Link>
      <h1 className="title is-4">Admin (Customer Service) view</h1>
      <p className="is-size-7 has-text-grey mb-4">
        Stub — this view is planned for a later phase. Suggested capabilities:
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
