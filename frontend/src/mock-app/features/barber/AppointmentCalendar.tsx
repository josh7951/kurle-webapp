import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

import { tagsByIds } from '../../mocks/tags';

import { dateKey, parseDateKey, timeLabel } from './format';

export interface CalendarAppointment {
  id: string;
  when: string;
  who: string;
  tagIds: string[];
  status: string;
}

interface DayCell {
  date: Date;
  key: string;
  inMonth: boolean;
}

const WEEKDAY_LABELS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

/** Full 6-week grid (42 days) covering `viewDate`'s month, padded with adjacent-month days. */
function buildMonthGrid(viewDate: Date): DayCell[] {
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const startOffset = new Date(year, month, 1).getDay();
  const gridStart = new Date(year, month, 1 - startOffset);

  return Array.from({ length: 42 }, (_, i) => {
    const date = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
    return { date, key: dateKey(date), inMonth: date.getMonth() === month };
  });
}

export function AppointmentCalendar({ appointments }: { appointments: CalendarAppointment[] }) {
  const todayKey = dateKey(new Date());
  const [viewDate, setViewDate] = useState(() => {
    const d = new Date();
    d.setDate(1);
    return d;
  });
  const [selectedKey, setSelectedKey] = useState(todayKey);

  const byDay = useMemo(() => {
    const map = new Map<string, CalendarAppointment[]>();
    for (const appt of appointments) {
      const key = dateKey(appt.when);
      const list = map.get(key);
      if (list) list.push(appt);
      else map.set(key, [appt]);
    }
    return map;
  }, [appointments]);

  const grid = useMemo(() => buildMonthGrid(viewDate), [viewDate]);
  const monthTitle = viewDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  const selectedAppts = useMemo(
    () =>
      (byDay.get(selectedKey) ?? []).sort(
        (a, b) => new Date(a.when).getTime() - new Date(b.when).getTime(),
      ),
    [byDay, selectedKey],
  );

  function changeMonth(delta: number) {
    setViewDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  }

  function goToday() {
    const now = new Date();
    setViewDate(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedKey(todayKey);
  }

  return (
    <div className="box appt-calendar">
      <div className="is-flex is-align-items-center is-justify-content-space-between mb-3">
        <button
          type="button"
          className="button is-small is-white"
          onClick={() => changeMonth(-1)}
          aria-label="Previous month"
        >
          <ChevronLeft size={16} />
        </button>
        <button
          type="button"
          className="has-text-weight-semibold is-size-7 button is-white is-small"
          onClick={goToday}
        >
          {monthTitle}
        </button>
        <button
          type="button"
          className="button is-small is-white"
          onClick={() => changeMonth(1)}
          aria-label="Next month"
        >
          <ChevronRight size={16} />
        </button>
      </div>

      <div className="appt-calendar-grid appt-calendar-weekdays">
        {WEEKDAY_LABELS.map((w, i) => (
          <span key={`${w}-${i}`}>{w}</span>
        ))}
      </div>

      <div className="appt-calendar-grid">
        {grid.map((cell) => {
          const dayAppts = byDay.get(cell.key) ?? [];
          const classes = [
            'appt-calendar-day',
            !cell.inMonth && 'is-outside',
            cell.key === todayKey && 'is-today',
            cell.key === selectedKey && 'is-selected',
            dayAppts.length > 0 && 'has-appts',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <button
              type="button"
              key={cell.key}
              className={classes}
              onClick={() => setSelectedKey(cell.key)}
              aria-current={cell.key === todayKey ? 'date' : undefined}
              aria-label={`${cell.date.toLocaleDateString(undefined, { month: 'long', day: 'numeric' })}${
                dayAppts.length > 0 ? `, ${dayAppts.length} booked` : ''
              }`}
            >
              <span>{cell.date.getDate()}</span>
              {dayAppts.length === 1 && <span className="appt-calendar-dot" aria-hidden="true" />}
              {dayAppts.length > 1 && (
                <span className="appt-calendar-count" aria-hidden="true">
                  {dayAppts.length}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="appt-calendar-agenda mt-4">
        <p className="is-size-7 has-text-weight-semibold has-text-grey mb-2">
          {parseDateKey(selectedKey).toLocaleDateString(undefined, {
            weekday: 'long',
            month: 'short',
            day: 'numeric',
          })}
        </p>
        {selectedAppts.length === 0 ? (
          <p className="is-size-7 has-text-grey py-2">Nothing booked this day.</p>
        ) : (
          selectedAppts.map((appt) => (
            <div
              key={appt.id}
              className="is-flex is-justify-content-space-between is-align-items-center py-2"
              style={{ borderTop: '1px solid var(--bulma-border-weak, #eee)' }}
            >
              <div>
                <p className="has-text-weight-semibold is-size-7">{appt.who}</p>
                <p className="is-size-7 has-text-grey">
                  {tagsByIds(appt.tagIds)
                    .map((t) => t.label)
                    .join(' · ')}
                </p>
              </div>
              <div className="has-text-right">
                <p className="is-size-7 has-text-weight-medium">{timeLabel(appt.when)}</p>
                <span
                  className={`tag is-small ${appt.status === 'CONFIRMED' ? 'is-success' : 'is-warning'}`}
                >
                  {appt.status.toLowerCase()}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
