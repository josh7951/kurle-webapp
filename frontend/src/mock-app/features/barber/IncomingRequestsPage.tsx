import { useMemo, useRef, useState } from 'react';
import { AlertTriangle, CalendarClock, Check, Clock, MapPin, X } from 'lucide-react';

import { EmptyState } from '../../components/EmptyState';
import { Modal } from '../../components/Modal';
import { TagPill } from '../../components/TagPill';
import { DECLINE_REASONS } from '../../mocks/barberData';
import { tagsByIds } from '../../mocks/tags';
import type { IncomingRequest, IncomingRequestStatus } from '../../types';

import { useBarber } from './BarberContext';
import {
  dateKey,
  durationLabel,
  longDateTime,
  parseDateKey,
  relativeTime,
  timeLabel,
} from './format';
import {
  type BookedAppointment,
  checkBusinessHours,
  estimateDuration,
  findAvailableSlots,
  findConflict,
  parseDayHours,
  useBookedAppointments,
  WEEKDAY_ABBR,
} from './schedule';

const FILTERS: { key: IncomingRequestStatus; label: string }[] = [
  { key: 'PENDING', label: 'Pending' },
  { key: 'ACCEPTED', label: 'Accepted' },
  { key: 'DECLINED', label: 'Declined' },
];

/** How many upcoming days the "propose a time" availability strip shows. */
const AVAILABILITY_DAYS = 21;

/** Stable empty-array reference so `useMemo` deps don't churn every render. */
const EMPTY_BOOKINGS: BookedAppointment[] = [];

/** Default the date picker to tomorrow at 10:00, formatted for datetime-local. */
function defaultProposedTime(): string {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(10, 0, 0, 0);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Swaps in a new Y-M-D while keeping whatever hour/minute is already selected (defaults to 10:00). */
function withDay(proposedTime: string, dayKey: string): string {
  const [, timePart] = proposedTime.split('T');
  const time = timePart && /^\d{2}:\d{2}$/.test(timePart) ? timePart : '10:00';
  return `${dayKey}T${time}`;
}

/** Swaps in a new HH:MM (minutes since midnight) while keeping the selected Y-M-D. */
function withTime(proposedTime: string, minutesSinceMidnight: number): string {
  const [dayPart] = proposedTime.split('T');
  const pad = (n: number) => String(n).padStart(2, '0');
  const hh = Math.floor(minutesSinceMidnight / 60);
  const mm = minutesSinceMidnight % 60;
  return `${dayPart}T${pad(hh)}:${pad(mm)}`;
}

export function IncomingRequestsPage() {
  const { business, catalog, requests, respondToRequest } = useBarber();
  const booked = useBookedAppointments();

  const [filter, setFilter] = useState<IncomingRequestStatus>('PENDING');
  const [accepting, setAccepting] = useState<IncomingRequest | null>(null);
  const [declining, setDeclining] = useState<IncomingRequest | null>(null);
  const [proposedTime, setProposedTime] = useState(defaultProposedTime);
  const [declineReason, setDeclineReason] = useState(DECLINE_REASONS[0]);
  const proposedTimeInputRef = useRef<HTMLInputElement>(null);

  const visible = requests.filter((r) => r.status === filter);

  const openAccept = (request: IncomingRequest) => {
    setProposedTime(defaultProposedTime());
    setAccepting(request);
  };

  const openDecline = (request: IncomingRequest) => {
    setDeclineReason(DECLINE_REASONS[0]);
    setDeclining(request);
  };

  const durationMin = accepting ? estimateDuration(accepting.tagIds, catalog) : 0;
  const candidateDate = proposedTime ? new Date(proposedTime) : null;

  const bookedByDay = useMemo(() => {
    const map = new Map<string, BookedAppointment[]>();
    for (const appt of booked) {
      const key = dateKey(appt.when);
      const list = map.get(key);
      if (list) list.push(appt);
      else map.set(key, [appt]);
    }
    return map;
  }, [booked]);

  // Upcoming days shown in the "propose a time" availability strip, each
  // tagged with whether the business is closed, already booked (with a
  // count), or open and free that day.
  const availabilityDays = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Array.from({ length: AVAILABILITY_DAYS }, (_, i) => {
      const date = new Date(today.getFullYear(), today.getMonth(), today.getDate() + i);
      const key = dateKey(date);
      const dayHours = business.hours.find((h) => h.day === WEEKDAY_ABBR[date.getDay()]);
      const closed = dayHours?.hours.trim().toLowerCase() === 'closed';
      const count = bookedByDay.get(key)?.length ?? 0;
      const status: 'closed' | 'booked' | 'available' = closed
        ? 'closed'
        : count > 0
          ? 'booked'
          : 'available';
      return { key, date, status, count };
    });
  }, [bookedByDay, business.hours]);

  const selectedDayKey =
    candidateDate && !Number.isNaN(candidateDate.getTime()) ? dateKey(candidateDate) : null;
  const selectedDayBookings = useMemo(
    () => (selectedDayKey && bookedByDay.get(selectedDayKey)) || EMPTY_BOOKINGS,
    [selectedDayKey, bookedByDay],
  );

  // Open window (if any) for the currently-selected day, used to suggest
  // concrete open slots below the appointment-time field.
  const selectedDayWindow = useMemo(() => {
    if (!selectedDayKey) return null;
    const date = parseDateKey(selectedDayKey);
    const dayHours = business.hours.find((h) => h.day === WEEKDAY_ABBR[date.getDay()]);
    return dayHours ? parseDayHours(dayHours.hours) : null;
  }, [selectedDayKey, business.hours]);

  const availableSlots = useMemo(() => {
    if (!selectedDayKey || !selectedDayWindow || !durationMin) return [];
    const dayDate = parseDateKey(selectedDayKey);
    const now = new Date();
    const isToday = dateKey(now) === selectedDayKey;
    const nowMinutes = now.getHours() * 60 + now.getMinutes();
    return findAvailableSlots(selectedDayWindow, selectedDayBookings, durationMin)
      .filter((minutes) => !isToday || minutes > nowMinutes)
      .map((minutes) => {
        const slotDate = new Date(
          dayDate.getFullYear(),
          dayDate.getMonth(),
          dayDate.getDate(),
          Math.floor(minutes / 60),
          minutes % 60,
        );
        return { minutes, label: timeLabel(slotDate.toISOString()) };
      });
  }, [selectedDayKey, selectedDayWindow, selectedDayBookings, durationMin]);

  const selectedMinutes =
    candidateDate && !Number.isNaN(candidateDate.getTime())
      ? candidateDate.getHours() * 60 + candidateDate.getMinutes()
      : null;

  // Recomputed on every render (not memoized) — it's a cheap scan over a
  // handful of appointments, and memoizing on a fresh `new Date(...)` each
  // render would need its own memo just to avoid an exhaustive-deps warning.
  const scheduleIssue = (() => {
    if (!accepting) return null;
    if (!candidateDate || Number.isNaN(candidateDate.getTime())) {
      return 'Choose a valid appointment time.';
    }

    const conflict = findConflict(booked, { when: candidateDate, durationMin }, accepting.id);
    if (conflict) {
      return `Overlaps ${conflict.who}'s appointment at ${timeLabel(conflict.when)}.`;
    }

    const hours = checkBusinessHours(business, candidateDate, durationMin);
    if (!hours.ok) {
      const dayEntry = business.hours.find((h) => h.day === WEEKDAY_ABBR[candidateDate.getDay()]);
      return hours.reason === 'closed'
        ? `You're closed on ${candidateDate.toLocaleDateString(undefined, { weekday: 'long' })}s.`
        : `Outside your posted hours (${dayEntry?.hours}) for a ${durationLabel(durationMin)} appointment.`;
    }

    return null;
  })();

  const confirmAccept = () => {
    if (!accepting || scheduleIssue) return;
    respondToRequest(accepting.id, 'ACCEPTED', {
      proposedTime: new Date(proposedTime).toISOString(),
    });
    setAccepting(null);
  };

  const confirmDecline = () => {
    if (!declining) return;
    respondToRequest(declining.id, 'DECLINED', { declineReason });
    setDeclining(null);
  };

  return (
    <div className="container px-4 py-4" style={{ maxWidth: '48rem' }}>
      <h1 className="title is-4 mb-1">Incoming requests</h1>
      <p className="is-size-7 has-text-grey mb-3">
        Clients send these when their search matches your services.
      </p>

      <div className="tabs is-boxed is-small">
        <ul>
          {FILTERS.map(({ key, label }) => {
            const count = requests.filter((r) => r.status === key).length;
            return (
              <li key={key} className={filter === key ? 'is-active' : ''}>
                <a onClick={() => setFilter(key)}>
                  {label}
                  <span className="tag is-small is-rounded ml-2">{count}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={<CalendarClock size={36} />}
          title={`No ${filter.toLowerCase()} requests`}
          subtitle="New client requests will land here as they come in."
        />
      ) : (
        visible.map((request) => (
          <div key={request.id} className="box">
            <div className="is-flex is-align-items-flex-start" style={{ gap: '0.75rem' }}>
              <figure className="image is-48x48 is-flex-shrink-0">
                <img className="is-rounded" src={request.clientAvatarUrl} alt="" />
              </figure>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="is-flex is-justify-content-space-between is-align-items-baseline">
                  <p className="has-text-weight-semibold">{request.clientName}</p>
                  <span className="is-size-7 has-text-grey">{relativeTime(request.createdAt)}</span>
                </div>

                <p
                  className="is-size-7 has-text-grey is-flex is-align-items-center mt-1"
                  style={{ gap: 10 }}
                >
                  <span className="is-flex is-align-items-center" style={{ gap: 4 }}>
                    <CalendarClock size={13} /> {request.preferredWindow}
                  </span>
                  <span className="is-flex is-align-items-center" style={{ gap: 4 }}>
                    <MapPin size={13} /> {request.distanceKm.toFixed(1)} km
                  </span>
                </p>

                <div className="tags mt-2 mb-1">
                  {tagsByIds(request.tagIds).map((t) => (
                    <TagPill key={t.id} tag={t} matched />
                  ))}
                </div>

                {request.note && <p className="is-size-7 mt-2">{request.note}</p>}

                {request.status === 'PENDING' && (
                  <div className="is-flex mt-3" style={{ gap: '0.5rem' }}>
                    <button
                      className="button is-small is-primary"
                      onClick={() => openAccept(request)}
                    >
                      <Check size={15} className="mr-1" /> Accept
                    </button>
                    <button className="button is-small" onClick={() => openDecline(request)}>
                      <X size={15} className="mr-1" /> Decline
                    </button>
                  </div>
                )}

                {request.status === 'ACCEPTED' && request.proposedTime && (
                  <p className="is-size-7 has-text-success mt-2 has-text-weight-medium">
                    Accepted for {longDateTime(request.proposedTime)}
                  </p>
                )}

                {request.status === 'DECLINED' && (
                  <p className="is-size-7 has-text-grey mt-2">Declined — {request.declineReason}</p>
                )}
              </div>
            </div>
          </div>
        ))
      )}

      <Modal open={accepting !== null} title="Propose a time" onClose={() => setAccepting(null)}>
        <p className="is-size-7 has-text-grey mb-1">
          {accepting?.clientName} is available: {accepting?.preferredWindow}
        </p>
        <p
          className="is-size-7 has-text-grey mb-3 is-flex is-align-items-center"
          style={{ gap: 6 }}
        >
          <Clock size={14} className="is-flex-shrink-0" /> Estimated session length:{' '}
          <strong>{durationLabel(durationMin)}</strong>
        </p>

        <p className="label is-small mb-1">Availability</p>
        <div className="propose-day-strip mb-2">
          {availabilityDays.map((day) => (
            <button
              type="button"
              key={day.key}
              className={`propose-day-chip is-${day.status}${day.key === selectedDayKey ? ' is-selected' : ''}`}
              disabled={day.status === 'closed'}
              onClick={() => setProposedTime((prev) => withDay(prev, day.key))}
              aria-label={`${day.date.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}, ${day.status}${
                day.count > 0 ? ` (${day.count} booked)` : ''
              }`}
            >
              <span className="propose-day-chip-weekday">
                {day.date.toLocaleDateString(undefined, { weekday: 'short' }).slice(0, 2)}
              </span>
              <span className="propose-day-chip-num">{day.date.getDate()}</span>
              {day.status === 'booked' && (
                <span className="propose-day-chip-count">{day.count}</span>
              )}
            </button>
          ))}
        </div>
        <p
          className="is-size-7 has-text-grey mb-3 is-flex is-align-items-center"
          style={{ gap: '0.85rem' }}
        >
          <span className="is-flex is-align-items-center" style={{ gap: 4 }}>
            <span className="propose-legend-dot is-available" /> Available
          </span>
          <span className="is-flex is-align-items-center" style={{ gap: 4 }}>
            <span className="propose-legend-dot is-booked" /> Booked
          </span>
          <span className="is-flex is-align-items-center" style={{ gap: 4 }}>
            <span className="propose-legend-dot is-closed" /> Closed
          </span>
        </p>

        <div className="field">
          <label className="label is-small" htmlFor="proposed-time">
            Appointment time
          </label>
          <div className="control">
            <input
              id="proposed-time"
              ref={proposedTimeInputRef}
              className="input"
              type="datetime-local"
              value={proposedTime}
              onChange={(e) => setProposedTime(e.target.value)}
              onClick={() => {
                try {
                  proposedTimeInputRef.current?.showPicker();
                } catch {
                  // showPicker() isn't supported everywhere — clicking still
                  // focuses the field so the browser's default UI still works.
                }
              }}
            />
          </div>
        </div>

        {selectedDayWindow && (
          <div className="field">
            <p className="label is-small mb-1">Available times</p>
            {availableSlots.length > 0 ? (
              <div className="propose-slot-strip mb-3">
                {availableSlots.map((slot) => (
                  <button
                    type="button"
                    key={slot.minutes}
                    className={`propose-slot-chip${slot.minutes === selectedMinutes ? ' is-selected' : ''}`}
                    onClick={() => setProposedTime((prev) => withTime(prev, slot.minutes))}
                  >
                    {slot.label}
                  </button>
                ))}
              </div>
            ) : (
              <p className="is-size-7 has-text-grey mb-3">
                No open slots that day for a {durationLabel(durationMin)} appointment.
              </p>
            )}
          </div>
        )}

        {selectedDayBookings.length > 0 && (
          <div className="notification is-light py-2 px-3 mb-3 is-size-7">
            <p className="has-text-weight-semibold mb-1">Already booked that day</p>
            {selectedDayBookings
              .slice()
              .sort((a, b) => new Date(a.when).getTime() - new Date(b.when).getTime())
              .map((b) => (
                <p key={b.id} className="is-flex is-justify-content-space-between">
                  <span>{b.who}</span>
                  <span>
                    {timeLabel(b.when)}–
                    {timeLabel(
                      new Date(new Date(b.when).getTime() + b.durationMin * 60_000).toISOString(),
                    )}
                  </span>
                </p>
              ))}
          </div>
        )}

        {scheduleIssue && (
          <div
            className="notification is-danger is-light py-2 px-3 is-flex is-align-items-center is-size-7"
            style={{ gap: '0.5rem' }}
          >
            <AlertTriangle size={16} className="is-flex-shrink-0" />
            <span>{scheduleIssue}</span>
          </div>
        )}
        <button
          className="button is-primary is-fullwidth mt-3"
          onClick={confirmAccept}
          disabled={scheduleIssue !== null}
        >
          Accept &amp; send time
        </button>
      </Modal>

      <Modal open={declining !== null} title="Decline request" onClose={() => setDeclining(null)}>
        <p className="is-size-7 has-text-grey mb-3">
          {declining?.clientName} will be told you can&apos;t take this one.
        </p>
        <div className="field">
          <label className="label is-small" htmlFor="decline-reason">
            Reason
          </label>
          <div className="control">
            <div className="select is-fullwidth">
              <select
                id="decline-reason"
                value={declineReason}
                onChange={(e) => setDeclineReason(e.target.value)}
              >
                {DECLINE_REASONS.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
        <button className="button is-danger is-light is-fullwidth mt-3" onClick={confirmDecline}>
          Decline request
        </button>
      </Modal>
    </div>
  );
}
