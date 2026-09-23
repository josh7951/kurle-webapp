import { useMemo } from 'react';

import { SESSIONS } from '../../mocks/userData';
import type { Business, CatalogEntry, DayHours } from '../../types';

import { useBarber } from './BarberContext';

export interface BookedAppointment {
  id: string;
  when: string; // ISO
  who: string;
  tagIds: string[];
  status: string;
  durationMin: number;
}

const DEFAULT_DURATION_MIN = 60;

/** Estimate a booking's length from the business's catalog (first matching tag), falling back to 60 min. */
export function estimateDuration(tagIds: string[], catalog: CatalogEntry[]): number {
  for (const tagId of tagIds) {
    const entry = catalog.find((c) => c.tagId === tagId);
    if (entry?.durationMin) return entry.durationMin;
  }
  return DEFAULT_DURATION_MIN;
}

/**
 * All confirmed bookings for the current barber's business (past and future):
 * mock `SESSIONS` for this business plus accepted requests with a proposed time.
 * Shared by the dashboard calendar and the accept-request conflict check so
 * both agree on what counts as "already booked".
 */
export function useBookedAppointments(): BookedAppointment[] {
  const { business, requests, catalog } = useBarber();

  return useMemo(() => {
    const fromSessions: BookedAppointment[] = SESSIONS.filter(
      (s) => s.businessId === business.id && (s.status === 'CONFIRMED' || s.status === 'REQUESTED'),
    ).map((s) => ({
      id: s.id,
      when: s.scheduledFor,
      who: 'Amara Johnson',
      tagIds: s.tagIds,
      status: s.status as string,
      durationMin: estimateDuration(s.tagIds, catalog),
    }));

    const fromRequests: BookedAppointment[] = requests
      .filter((r) => r.status === 'ACCEPTED' && r.proposedTime)
      .map((r) => ({
        id: r.id,
        when: r.proposedTime as string,
        who: r.clientName,
        tagIds: r.tagIds,
        status: 'CONFIRMED',
        durationMin: estimateDuration(r.tagIds, catalog),
      }));

    return [...fromSessions, ...fromRequests].sort(
      (a, b) => new Date(a.when).getTime() - new Date(b.when).getTime(),
    );
  }, [business.id, requests, catalog]);
}

// --- Business hours ---

export interface OpenWindow {
  /** Minutes since midnight. */
  openMinutes: number;
  closeMinutes: number;
}

const HOURS_RE = /(\d{1,2}):(\d{2})\s*(AM|PM)\s*[–-]\s*(\d{1,2}):(\d{2})\s*(AM|PM)/i;

/** Parses "9:00 AM – 6:00 PM" into a minute-of-day open/close window; null for "Closed" or unparseable text. */
export function parseDayHours(hoursText: string): OpenWindow | null {
  const match = HOURS_RE.exec(hoursText);
  if (!match) return null;
  const [, oh, om, oap, ch, cm, cap] = match;
  const to24Hour = (h: string, ampm: string) => {
    const hour = Number(h) % 12;
    return ampm.toUpperCase() === 'PM' ? hour + 12 : hour;
  };
  return {
    openMinutes: to24Hour(oh, oap) * 60 + Number(om),
    closeMinutes: to24Hour(ch, cap) * 60 + Number(cm),
  };
}

export const WEEKDAY_ABBR: DayHours['day'][] = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export type HoursCheck = { ok: true } | { ok: false; reason: 'closed' | 'outside-hours' };

/**
 * Validates `[date, date + durationMin)` against that day's business hours.
 * Returns `{ ok: true }` when the day has no hours entry or unparseable free
 * text — the mock can't confidently block on data it can't read.
 */
export function checkBusinessHours(
  business: Business,
  date: Date,
  durationMin: number,
): HoursCheck {
  const entry = business.hours.find((h) => h.day === WEEKDAY_ABBR[date.getDay()]);
  if (!entry) return { ok: true };
  if (entry.hours.trim().toLowerCase() === 'closed') return { ok: false, reason: 'closed' };

  const window = parseDayHours(entry.hours);
  if (!window) return { ok: true };

  const startMin = date.getHours() * 60 + date.getMinutes();
  const endMin = startMin + durationMin;
  if (startMin < window.openMinutes || endMin > window.closeMinutes) {
    return { ok: false, reason: 'outside-hours' };
  }
  return { ok: true };
}

/**
 * Every `stepMin`-aligned start time (minutes since midnight) within `window`
 * that fits `durationMin` without overlapping any of `dayBookings`. Used to
 * suggest open slots in the "propose a time" modal.
 */
export function findAvailableSlots(
  window: OpenWindow,
  dayBookings: BookedAppointment[],
  durationMin: number,
  stepMin = 30,
): number[] {
  const busy = dayBookings.map((b) => {
    const d = new Date(b.when);
    const start = d.getHours() * 60 + d.getMinutes();
    return { start, end: start + b.durationMin };
  });

  const slots: number[] = [];
  for (
    let start = window.openMinutes;
    start + durationMin <= window.closeMinutes;
    start += stepMin
  ) {
    const end = start + durationMin;
    const overlaps = busy.some((b) => start < b.end && b.start < end);
    if (!overlaps) slots.push(start);
  }
  return slots;
}

/** First existing appointment whose time range overlaps the candidate, excluding `excludeId`. */
export function findConflict(
  appointments: BookedAppointment[],
  candidate: { when: Date; durationMin: number },
  excludeId?: string,
): BookedAppointment | null {
  const startA = candidate.when.getTime();
  const endA = startA + candidate.durationMin * 60_000;
  for (const appt of appointments) {
    if (appt.id === excludeId) continue;
    const startB = new Date(appt.when).getTime();
    const endB = startB + appt.durationMin * 60_000;
    if (startA < endB && startB < endA) return appt;
  }
  return null;
}
