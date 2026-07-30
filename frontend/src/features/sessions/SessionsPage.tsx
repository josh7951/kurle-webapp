import { Link } from 'react-router';
import { CalendarDays } from 'lucide-react';

import { EmptyState } from '../../components/EmptyState';
import { businessById } from '../../mocks/businesses';
import { tagsByIds } from '../../mocks/tags';
import { SESSIONS } from '../../mocks/userData';
import type { Session, SessionStatus } from '../../types';

const STATUS_CLASS: Record<SessionStatus, string> = {
  REQUESTED: 'is-warning',
  CONFIRMED: 'is-success',
  COMPLETED: 'is-light',
  CANCELLED: 'is-danger is-light',
};

function SessionCard({ session }: { session: Session }) {
  const business = businessById(session.businessId);
  const date = new Date(session.scheduledFor);

  return (
    <Link to={`/business/${session.businessId}`} className="card mb-3 is-block">
      <div className="card-content py-3">
        <div className="is-flex is-justify-content-space-between is-align-items-center">
          <p className="has-text-weight-semibold is-size-6">{business?.name}</p>
          <span className={`tag ${STATUS_CLASS[session.status]}`}>
            {session.status.toLowerCase()}
          </span>
        </div>
        <p className="is-size-7 has-text-grey mt-1">
          {date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}{' '}
          · {date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' })}
        </p>
        <div className="tags mt-2 mb-0">
          {tagsByIds(session.tagIds).map((t) => (
            <span key={t.id} className="tag is-primary is-light">
              {t.label}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}

export function SessionsPage() {
  const upcoming = SESSIONS.filter((s) => s.status === 'REQUESTED' || s.status === 'CONFIRMED');
  const past = SESSIONS.filter((s) => s.status === 'COMPLETED' || s.status === 'CANCELLED');

  return (
    <div className="container px-4 py-4" style={{ maxWidth: '48rem' }}>
      <h1 className="title is-4">Sessions</h1>

      <h2 className="title is-6 mb-3">Upcoming</h2>
      {upcoming.length === 0 ? (
        <EmptyState
          icon={<CalendarDays size={36} />}
          title="No upcoming sessions"
          subtitle="Send a request to get started."
        />
      ) : (
        upcoming.map((s) => <SessionCard key={s.id} session={s} />)
      )}

      <h2 className="title is-6 mt-5 mb-3">Past</h2>
      {past.map((s) => (
        <SessionCard key={s.id} session={s} />
      ))}
    </div>
  );
}
