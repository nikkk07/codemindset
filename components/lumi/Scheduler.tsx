'use client';

import { addContext } from '@/lib/visit';
import { ChatConsent } from '@/components/contact/ChatConsent';
import { onNameInput, onPhoneInput } from '@/lib/enquiry/input';
import Link from 'next/link';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { CalendarIcon, CheckIcon, CloseIcon } from '@/components/ui/Icons';
import { ELAPSED_FIELD, HONEYPOT_FIELD } from '@/lib/enquiry/spam';
import {
  MONTH_NAMES,
  WEEKDAY_NAMES,
  callDays,
  daysIn,
  slotSummary,
  timeLabel,
} from '@/lib/lumi/schedule';
import { Wheel } from './Wheel';
import { genieClose, genieOpen } from './genie';

/**
 * Pick a preferred time for a call. It is a request, sent like the quote form (CRM and email):
 * the team confirms the exact time on WhatsApp, so the page never claims a slot is booked.
 */
export function Scheduler({
  services,
  service,
  from,
  onClosed,
}: {
  services: { slug: string; name: string }[];
  service?: string;
  from: HTMLElement | null;
  onClosed: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const opened = useRef(0);
  const days = useMemo(() => callDays(), []);
  // The month wheel lists only months that have open days; the day wheel greys out the rest.
  const months = useMemo(() => {
    const seen = new Map<string, { year: number; month: number }>();
    for (const x of days)
      seen.set(`${x.year}-${x.monthIndex}`, { year: x.year, month: x.monthIndex });
    return [...seen.values()];
  }, [days]);
  const [day, setDay] = useState(0);
  const [slot, setSlot] = useState<number | null>(days[0]?.slots[0]?.minutes ?? null);
  const [state, setState] = useState<'date' | 'time' | 'details' | 'sending' | 'done' | 'error'>(
    'date',
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const closing = useRef(false);
  const d = days[day];
  const m = months.findIndex((x) => x.year === d?.year && x.month === d?.monthIndex);
  const cur = months[m];

  const pickDay = (i: number) => {
    const next = days[i];
    if (!next) return;
    setDay(i);
    // Keep the same time if that day has it, otherwise its first open time.
    setSlot((s) =>
      next.slots.some((x) => x.minutes === s) ? s : (next.slots[0]?.minutes ?? null),
    );
  };
  const dayItems = cur
    ? Array.from({ length: daysIn(cur.year, cur.month) }, (_, k) => {
        const n = k + 1;
        return {
          key: `${cur.month}-${n}`,
          label: String(n),
          disabled: !days.some(
            (x) => x.year === cur.year && x.monthIndex === cur.month && x.date === n,
          ),
        };
      })
    : [];
  const monthItems = months.map((x) => ({
    key: `${x.year}-${x.month}`,
    label: MONTH_NAMES[x.month]!,
  }));

  // Time wheels, like the iPhone: hour 1–12, minutes, AM/PM. Only times that day has are enabled.
  const open = new Set(d?.slots.map((x) => x.minutes) ?? []);
  const mins = [0, 30];
  const hour = slot === null ? 10 : Math.floor(slot / 60);
  const minute = slot === null ? 0 : slot % 60;
  const pm = hour >= 12;
  const twelve = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]; // display order, like iOS
  const to24 = (h12: number, isPm: boolean) => (h12 % 12) + (isPm ? 12 : 0);
  const setTime = (h: number, mm: number) => {
    if (open.has(h * 60 + mm)) return setSlot(h * 60 + mm);
    const same = mins.map((x) => h * 60 + x).find((x) => open.has(x));
    if (same !== undefined) return setSlot(same);
    const all = [...open].sort((a, b) => a - b);
    if (!all.length) return;
    setSlot(
      all.reduce((best, x) => (Math.abs(x - h * 60) < Math.abs(best - h * 60) ? x : best), all[0]!),
    );
  };
  const hourItems = twelve.map((h12) => {
    const h = to24(h12, pm);
    return {
      key: String(h12),
      label: String(h12),
      disabled: !mins.some((x) => open.has(h * 60 + x)),
    };
  });
  const minItems = mins.map((x) => ({
    key: String(x),
    label: String(x).padStart(2, '0'),
    disabled: !open.has(hour * 60 + x),
  }));
  const ampm = [
    { key: 'am', label: 'AM', disabled: ![...open].some((x) => x < 720) },
    { key: 'pm', label: 'PM', disabled: ![...open].some((x) => x >= 720) },
  ];

  useLayoutEffect(() => {
    opened.current = Date.now();
    if (box.current) genieOpen(box.current, from);
    const t = setTimeout(() => box.current?.focus({ preventScroll: true }), 120);
    document.documentElement.classList.add('lumi-lock');
    return () => {
      clearTimeout(t);
      document.documentElement.classList.remove('lumi-lock');
    };
  }, [from]);

  const close = async () => {
    if (closing.current) return;
    closing.current = true;
    if (box.current) await genieClose(box.current, from);
    onClosed();
    from?.focus({ preventScroll: true });
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') void close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const submit = async (form: HTMLFormElement) => {
    if (!d || slot === null) return;
    const fd = new FormData(form);
    const name = String(fd.get('name') ?? '').trim();
    const phone = String(fd.get('phone') ?? '').trim();
    const e: Record<string, string> = {};
    if (name.length < 2) e.name = 'Enter your name.';
    if (phone.replace(/\D/g, '').length < 8) e.phone = 'Enter a phone number with 8 to 15 digits.';
    setErrors(e);
    if (Object.keys(e).length) return;
    const topic = String(fd.get('topic') ?? '');
    fd.set('kind', 'project');
    fd.set('contactPref', 'call');
    fd.set('onWhatsapp', 'yes');
    fd.set('service', topic || 'not-sure');
    fd.set(
      'message',
      `Call request. Preferred time: ${slotSummary(d, slot)}.\n${fd.get('note') ?? ''}`.trim(),
    );
    fd.set('source', `${location.pathname} (call scheduler)`);
    fd.set('form', 'call');
    addContext(fd);
    const iso = d.slots.find((x) => x.minutes === slot)?.iso;
    if (iso) fd.set('callAtIso', iso);
    fd.set(ELAPSED_FIELD, String(Date.now() - opened.current));
    fd.delete('topic');
    fd.delete('note');
    setState('sending');
    try {
      const r = await fetch('/api/enquiry', {
        method: 'POST',
        body: fd,
        headers: { accept: 'application/json' },
      });
      const j = (await r.json()) as { status?: string };
      setState(j.status === 'success' ? 'done' : 'error');
    } catch {
      setState('error');
    }
  };

  const title =
    state === 'date' ? 'Pick a day' : state === 'time' ? 'Pick a time' : 'Schedule a call';
  return (
    <div className="sched-wrap" onClick={(e) => e.target === e.currentTarget && void close()}>
      <div
        ref={box}
        className="sched"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sched-title"
        tabIndex={-1}
        data-testid="scheduler"
      >
        <div className="sched__head">
          <span className="sched__badge" aria-hidden="true">
            <CalendarIcon />
          </span>
          <div>
            <h2 id="sched-title">Schedule a call</h2>
            <p>We confirm the time with you on WhatsApp.</p>
          </div>
          <button
            type="button"
            className="lumi__icon"
            onClick={() => void close()}
            aria-label="Close"
          >
            <CloseIcon />
          </button>
        </div>

        {state === 'done' && d && slot !== null ? (
          <div className="sched__done" role="status">
            <span className="sched__tick" aria-hidden="true">
              <CheckIcon />
            </span>
            <h3>Request sent</h3>
            <p>
              <b>{slotSummary(d, slot)}</b>
              <br />
              We’ll confirm this time with you on WhatsApp.
            </p>
            <button type="button" className="sched__primary" onClick={() => void close()}>
              Done
            </button>
          </div>
        ) : (
          <form
            className="sched__form"
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              if (state === 'date') setState('time');
              else if (state === 'time') setState('details');
              else void submit(e.currentTarget);
            }}
          >
            <ol className="sched__steps" aria-label="Steps">
              {(['date', 'time', 'details'] as const).map((s, i) => (
                <li
                  key={s}
                  data-on={
                    s === state ||
                    (s === 'details' && (state === 'sending' || state === 'error')) ||
                    undefined
                  }
                >
                  <span>{i + 1}</span> {s === 'date' ? 'Day' : s === 'time' ? 'Time' : 'Details'}
                </li>
              ))}
            </ol>

            {d ? (
              <p className="sched__summary" aria-live="polite">
                <b>
                  {WEEKDAY_NAMES[new Date(`${d.key}T00:00:00Z`).getUTCDay()]}, {d.date}{' '}
                  {MONTH_NAMES[d.monthIndex]}
                </b>
                {state !== 'date' && slot !== null ? <span>{timeLabel(slot)} IST</span> : null}
              </p>
            ) : null}

            {state === 'date' ? (
              <div className="picker" aria-label={title} role="group">
                <Wheel
                  label="Day"
                  width="38%"
                  items={dayItems}
                  value={Math.max(0, (d?.date ?? 1) - 1)}
                  onChange={(k) => {
                    const i = days.findIndex(
                      (x) =>
                        x.year === cur?.year && x.monthIndex === cur?.month && x.date === k + 1,
                    );
                    if (i >= 0) pickDay(i);
                  }}
                />
                <Wheel
                  label="Month"
                  width="62%"
                  items={monthItems}
                  value={Math.max(0, m)}
                  onChange={(k) => {
                    const mo = months[k];
                    if (!mo) return;
                    const same = days.findIndex(
                      (x) => x.year === mo.year && x.monthIndex === mo.month && x.date === d?.date,
                    );
                    const firstOpen = days.findIndex(
                      (x) => x.year === mo.year && x.monthIndex === mo.month,
                    );
                    pickDay(same >= 0 ? same : firstOpen);
                  }}
                />
              </div>
            ) : null}

            {state === 'time' ? (
              <div className="picker" aria-label={title} role="group">
                <Wheel
                  label="Hour"
                  width="34%"
                  items={hourItems}
                  value={twelve.indexOf(hour % 12 === 0 ? 12 : hour % 12)}
                  onChange={(k) => setTime(to24(twelve[k]!, pm), minute)}
                />
                <Wheel
                  label="Minutes"
                  width="33%"
                  items={minItems}
                  value={Math.max(0, mins.indexOf(minute))}
                  onChange={(k) => setTime(hour, mins[k]!)}
                />
                <Wheel
                  label="AM or PM"
                  width="33%"
                  items={ampm}
                  value={pm ? 1 : 0}
                  onChange={(k) => setTime(to24(hour % 12 === 0 ? 12 : hour % 12, k === 1), minute)}
                />
              </div>
            ) : null}

            {state !== 'date' && state !== 'time' && d && slot !== null ? (
              <div className="sched__details">
                <label>
                  Your name
                  <input
                    name="name"
                    autoComplete="name"
                    required
                    onInput={onNameInput}
                    aria-invalid={!!errors.name}
                  />
                  {errors.name ? <em role="alert">{errors.name}</em> : null}
                </label>
                <label>
                  Phone (WhatsApp)
                  <input
                    name="phone"
                    onInput={onPhoneInput}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    required
                    aria-invalid={!!errors.phone}
                  />
                  {errors.phone ? <em role="alert">{errors.phone}</em> : null}
                </label>
                <label>
                  Topic
                  <select name="topic" defaultValue={service ?? 'not-sure'}>
                    <option value="not-sure">Not sure yet</option>
                    {services.map((x) => (
                      <option key={x.slug} value={x.slug}>
                        {x.name}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  Anything we should know? <span>(optional)</span>
                  <textarea name="note" rows={2} maxLength={500} />
                </label>
                <ChatConsent />
                <input
                  type="text"
                  name={HONEYPOT_FIELD}
                  tabIndex={-1}
                  autoComplete="off"
                  className="sr-only"
                  aria-hidden="true"
                />
                <p className="sched__privacy">
                  We use these details only to call you back.{' '}
                  <Link href="/privacy/">Privacy notice</Link>
                </p>
                {state === 'error' ? (
                  <p className="lumi__error" role="alert">
                    That didn’t send. Please try again, or call or WhatsApp us.
                  </p>
                ) : null}
              </div>
            ) : null}

            <div className="sched__nav">
              {state !== 'date' ? (
                <button
                  type="button"
                  className="sched__back"
                  onClick={() => setState(state === 'time' ? 'date' : 'time')}
                >
                  Back
                </button>
              ) : null}
              <button
                type="submit"
                className="sched__primary"
                disabled={!d || slot === null || state === 'sending'}
              >
                {state === 'date'
                  ? 'Next: pick a time'
                  : state === 'time'
                    ? 'Next: your details'
                    : state === 'sending'
                      ? 'Sending…'
                      : 'Request this call'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
