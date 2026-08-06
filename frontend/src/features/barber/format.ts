const CURRENCY = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 2,
});

export const currency = (amount: number): string => CURRENCY.format(amount);

export const shortDate = (iso: string): string =>
  new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

export const longDateTime = (iso: string): string =>
  new Date(iso).toLocaleString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

export const monthLabel = (iso: string): string =>
  new Date(iso).toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

export const timeLabel = (iso: string): string =>
  new Date(iso).toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });

/** e.g. "2026-07" — used to group transactions by month. */
export const monthKey = (iso: string): string => iso.slice(0, 7);

/**
 * Local calendar-day key (YYYY-MM-DD), built from a Date's local components —
 * NOT a UTC slice of the ISO string, so grouping matches what `shortDate`/
 * `longDateTime` display to the user regardless of timezone.
 */
export function dateKey(input: string | Date): string {
  const d = typeof input === 'string' ? new Date(input) : input;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Inverse of `dateKey` — parses a YYYY-MM-DD key back into a local-midnight Date. */
export function parseDateKey(key: string): Date {
  const [y, m, day] = key.split('-').map(Number);
  return new Date(y, m - 1, day);
}

/** True when `iso` falls inside the last `days` days. */
export function isWithinLastDays(iso: string, days: number): boolean {
  const age = Date.now() - new Date(iso).getTime();
  return age >= 0 && age <= days * 86_400_000;
}

export function relativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.round(diffMs / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  return shortDate(iso);
}

/** Whole days from now until `iso` (negative when already past). */
export function daysUntil(iso: string): number {
  const ms = new Date(iso).getTime() - Date.now();
  return Math.ceil(ms / 86_400_000);
}

export const durationLabel = (minutes: number): string => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m} min`;
  return m === 0 ? `${h} hr` : `${h} hr ${m} min`;
};
