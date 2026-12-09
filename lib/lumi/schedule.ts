/**
 * Call-request times, in India time (IST, UTC+5:30, no daylight saving).
 * A picked time is a preference: the team confirms it on WhatsApp, so nothing here promises a slot.
 * Hours are a working default until the owner confirms them (see CALL_HOURS).
 */
export const CALL_HOURS = {
  /** 0 = Sunday … 6 = Saturday. */
  days: [1, 2, 3, 4, 5, 6],
  start: 10 * 60,
  end: 19 * 60,
  stepMinutes: 30,
  /** Earliest slot is at least this far ahead. */
  leadMinutes: 60,
  /** How far ahead a call can be requested. */
  daysAhead: 30,
};

const IST_MS = 330 * 60 * 1000;

export interface Day {
  /** yyyy-mm-dd in IST. */
  key: string;
  weekday: string;
  date: number;
  month: string;
  /** 0–11 and full year, for the month wheel. */
  monthIndex: number;
  year: number;
  slots: { minutes: number; label: string; iso: string }[];
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
export const WEEKDAY_NAMES = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const timeLabel = (m: number) => {
  const h = Math.floor(m / 60);
  const mm = String(m % 60).padStart(2, '0');
  return `${((h + 11) % 12) + 1}:${mm} ${h < 12 ? 'am' : 'pm'}`;
};

/** The next working days with their open times, computed in IST whatever the visitor's clock zone. */
export function callDays(now: Date = new Date(), hours = CALL_HOURS): Day[] {
  const ist = new Date(now.getTime() + IST_MS); // read with getUTC* = IST wall clock
  const nowMin = ist.getUTCHours() * 60 + ist.getUTCMinutes();
  const out: Day[] = [];
  for (let i = 0; i <= hours.daysAhead; i++) {
    const d = new Date(Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), ist.getUTCDate() + i));
    if (!hours.days.includes(d.getUTCDay())) continue;
    const slots = [];
    for (let m = hours.start; m <= hours.end - hours.stepMinutes; m += hours.stepMinutes) {
      if (i === 0 && m < nowMin + hours.leadMinutes) continue;
      const utc =
        Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) + m * 60000 - IST_MS;
      slots.push({ minutes: m, label: timeLabel(m), iso: new Date(utc).toISOString() });
    }
    if (!slots.length) continue;
    out.push({
      key: d.toISOString().slice(0, 10),
      weekday: WEEKDAYS[d.getUTCDay()]!,
      date: d.getUTCDate(),
      month: MONTHS[d.getUTCMonth()]!,
      monthIndex: d.getUTCMonth(),
      year: d.getUTCFullYear(),
      slots,
    });
  }
  return out;
}

export const slotSummary = (day: Day, minutes: number) =>
  `${day.weekday} ${day.date} ${day.month}, ${timeLabel(minutes)} IST`;

/** Days in a month (month 0–11). */
export const daysIn = (year: number, month: number) =>
  new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
