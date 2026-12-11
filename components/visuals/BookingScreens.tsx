import { HomeBar, StatusBar, TabBar } from './PhoneChrome';

/**
 * The example booking app's two screens, shared by the home page (static) and the mobile app
 * page (tap-through). An example business; no real names, prices or figures.
 */

const DAYS = ['Today', 'Tomorrow', 'Sat', 'Sun'];
export const BOOKING_SLOTS: { time: string; full?: boolean }[] = [
  { time: '10:00' },
  { time: '11:30' },
  { time: '13:00', full: true },
  { time: '16:00' },
  { time: '18:30' },
  { time: '19:30', full: true },
];
const TABS = [
  { icon: 'home', label: 'Home' },
  { icon: 'calendar', label: 'Bookings' },
  { icon: 'chat', label: 'Chat' },
  { icon: 'user', label: 'Profile' },
] as const;

export function BookingScreen({
  slot,
  onPick,
  onConfirm,
}: {
  slot: string | null;
  /** Given on the tap-through demo: the times and the button become real buttons. */
  onPick?: (t: string) => void;
  onConfirm?: () => void;
}) {
  const live = Boolean(onPick);
  return (
    <>
      <StatusBar />
      <div className="bk">
        <div className="bk__top" aria-hidden="true">
          <span className="bk__back">‹</span>
          <b>Your Clinic</b>
          <span className="bk__me">Y</span>
        </div>
        <div className="bk__hero" aria-hidden="true">
          <span className="bk__tag">Physiotherapy</span>
          <b>Session with a physio</b>
          <small>45 min · In clinic</small>
        </div>
        <p className="bk__h" aria-hidden="true">
          Day
        </p>
        <div className="bk__days" aria-hidden="true">
          {DAYS.map((d) => (
            <span key={d} className={d === 'Tomorrow' ? 'on' : undefined}>
              {d}
            </span>
          ))}
        </div>
        <p className="bk__h">{live ? 'Tomorrow: choose a time' : 'Available times'}</p>
        <div className="bk__slots" role={live ? 'group' : undefined} aria-label="Choose a time">
          {BOOKING_SLOTS.map((s) =>
            live ? (
              <button
                key={s.time}
                type="button"
                className={slot === s.time ? 'on' : undefined}
                aria-pressed={slot === s.time}
                disabled={s.full}
                onClick={() => onPick?.(s.time)}
              >
                {s.time}
                {s.full ? <span className="sr-only"> (full)</span> : null}
              </button>
            ) : (
              <span
                key={s.time}
                className={s.full ? 'full' : slot === s.time ? 'on' : undefined}
                aria-hidden="true"
              >
                {s.time}
              </span>
            ),
          )}
        </div>
        <div className="bk__sum" aria-hidden="true">
          <span className="bk__pro">P</span>
          <span>
            <b>With your physio</b>
            <small>Reminder on WhatsApp</small>
          </span>
          <i className="bk__toggle" />
        </div>
        <div className="bk__sum" aria-hidden="true">
          <span className="bk__pro bk__pro--pay">₹</span>
          <span>
            <b>Pay at the clinic</b>
            <small>UPI, card or cash</small>
          </span>
          <span className="bk__chev">›</span>
        </div>
        {live ? (
          <button type="button" className="bk__cta" disabled={!slot} onClick={onConfirm}>
            {slot ? `Confirm ${slot}` : 'Pick a time'}
          </button>
        ) : (
          <span className="bk__cta" aria-hidden="true">
            Confirm booking
          </span>
        )}
      </div>
      <TabBar tabs={[...TABS]} active={0} />
      <HomeBar />
    </>
  );
}

export function BookedScreen({
  slot,
  os = 'ios',
  onAgain,
}: {
  slot: string;
  os?: 'ios' | 'android';
  onAgain?: () => void;
}) {
  return (
    <>
      <StatusBar os={os} />
      <div className="ok">
        <div className="ok__ring" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="m5 12.5 4.5 4.5L19 7.5" />
          </svg>
        </div>
        <p className="ok__title">You’re booked</p>
        <p className="ok__sub">Tomorrow at {slot}. A reminder will arrive on the day.</p>
        <div className="ok__card" aria-hidden="true">
          <p>
            <span>When</span>
            <b>Tomorrow, {slot}</b>
          </p>
          <p>
            <span>Where</span>
            <b>Your Clinic</b>
          </p>
          <p>
            <span>Reminder</span>
            <b>WhatsApp</b>
          </p>
        </div>
        <div className="ok__map" aria-hidden="true">
          <i className="ok__road ok__road--a" />
          <i className="ok__road ok__road--b" />
          <i className="ok__road ok__road--c" />
          <span className="ok__pin" />
          <span className="ok__place">Your Clinic</span>
        </div>
        {onAgain ? (
          <button type="button" className="ok__btn" onClick={onAgain}>
            Book another
          </button>
        ) : (
          <span className="ok__btn" aria-hidden="true">
            Add to calendar
          </span>
        )}
        <span className="ok__btn ok__btn--ghost" aria-hidden="true">
          Get directions
        </span>
      </div>
      <HomeBar />
    </>
  );
}
