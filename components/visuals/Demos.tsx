'use client';

import { useEffect, useRef, useState } from 'react';
import { BookedScreen, BookingScreen } from './BookingScreens';
import { HomeBar, StatusBar } from './PhoneChrome';

/**
 * Hands-on demos for the solution pages. Tiny client components, no libraries; every example is
 * labelled as an example and uses no invented figures.
 */

type Msg = { from: 'in' | 'bot'; text: string };

const SCRIPT: { q: string; a: string }[] = [
  {
    q: 'What are your timings?',
    a: 'We’re open Monday to Saturday, 10 am to 8 pm. Would you like to book a visit?',
  },
  {
    q: 'Book me for tomorrow',
    a: 'Sure. Slots free tomorrow: 11:30 am, 4:00 pm or 6:30 pm. Which one suits you?',
  },
  {
    q: 'Talk to a person',
    a: 'Of course. I’ve passed your chat to our team; someone will reply here shortly.',
  },
];

/** A WhatsApp-style chat you can try: tap a question, see the AI answer. */
export function ChatTry() {
  const [msgs, setMsgs] = useState<Msg[]>([
    { from: 'bot', text: 'Hi! 👋 I’m the assistant for Your Business. Tap a question below.' },
  ]);
  const [typing, setTyping] = useState(false);
  const list = useRef<HTMLOListElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight, behavior: 'smooth' });
  }, [msgs, typing]);

  const ask = (q: string, a: string) => {
    if (typing) return;
    setMsgs((m) => [...m, { from: 'in', text: q }]);
    setTyping(true);
    timer.current = setTimeout(() => {
      setTyping(false);
      setMsgs((m) => [...m, { from: 'bot', text: a }]);
    }, 900);
  };

  return (
    <figure className="demo-chat" aria-label="Try an example WhatsApp AI chatbot">
      <div className="dev dev--iphone">
        <i className="dev__keys" aria-hidden="true" />
        <div className="dev__screen demo-chat__screen">
          <StatusBar />
          <div className="demo-chat__top">
            <span className="demo-chat__back" aria-hidden="true">
              ‹
            </span>
            <span className="demo-chat__avatar" aria-hidden="true">
              Y
            </span>
            <span className="demo-chat__who">
              <strong>Your Business</strong>
              <small>{typing ? 'typing…' : 'online · AI assistant'}</small>
            </span>
            <span className="demo-chat__acts" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h9A1.5 1.5 0 0 1 15 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 3 16.5v-9Zm12 3 6-3.5v10l-6-3.5" />
              </svg>
              <svg viewBox="0 0 24 24">
                <path d="M6.6 3.5 9 3l1.6 4.2-2 1.4a11 11 0 0 0 6.8 6.8l1.4-2L21 15l-.5 2.4A2.6 2.6 0 0 1 18 19.5 15.5 15.5 0 0 1 4.5 6 2.6 2.6 0 0 1 6.6 3.5Z" />
              </svg>
            </span>
          </div>
          <div className="demo-chat__biz" aria-hidden="true">
            <span className="demo-chat__biz-art" />
            <b>Your Business</b>
            <small>Physiotherapy · Your city</small>
            <span className="demo-chat__biz-tags">
              <em>Open today</em>
              <em>Books on WhatsApp</em>
            </span>
          </div>
          <p className="demo-chat__day" aria-hidden="true">
            Today
          </p>
          <ol className="demo-chat__msgs" ref={list} aria-live="polite">
            {msgs.map((m, i) => (
              <li key={i} className={`demo-chat__msg demo-chat__msg--${m.from}`}>
                <span className="sr-only">{m.from === 'bot' ? 'Chatbot: ' : 'You: '}</span>
                {m.text}
              </li>
            ))}
            {typing ? (
              <li className="demo-chat__typing" aria-label="Chatbot is typing">
                <i />
                <i />
                <i />
              </li>
            ) : null}
          </ol>
          <div className="demo-chat__ask">
            {SCRIPT.map((s) => (
              <button key={s.q} type="button" onClick={() => ask(s.q, s.a)} disabled={typing}>
                {s.q}
              </button>
            ))}
          </div>
          <div className="demo-chat__bar" aria-hidden="true">
            <span>Message</span>
            <i>
              <svg viewBox="0 0 24 24">
                <path d="M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3Zm-6 9a6 6 0 0 0 12 0M12 18v3" />
              </svg>
            </i>
          </div>
          <HomeBar />
        </div>
      </div>
      <figcaption>Example conversation. Your chatbot answers from your own details.</figcaption>
    </figure>
  );
}

const DEVICES = [
  { id: 'desktop', label: 'Desktop' },
  { id: 'tablet', label: 'Tablet' },
  { id: 'phone', label: 'Phone' },
] as const;

/** Two websites we built, shown as they really render. Names and logos are blurred. */
const SITES = [
  { id: 'store', label: 'Online store', url: 'yourstore.in' },
  { id: 'charter', label: 'Booking site', url: 'yourbrand.in' },
] as const;

/** One website, three screens: switch and see the real site adapt. */
export function DeviceSwitch() {
  const [d, setD] = useState<(typeof DEVICES)[number]['id']>('desktop');
  const [site, setSite] = useState<(typeof SITES)[number]['id']>('store');
  const cur = SITES.find((x) => x.id === site)!;
  const shot = d === 'desktop' ? 'laptop' : d;
  return (
    <figure
      className="demo-dev"
      aria-label="Two real websites built by CodeMindset, shown on desktop, tablet and phone"
    >
      <div className="demo-tabs" role="group" aria-label="Choose a screen">
        {DEVICES.map((x) => (
          <button key={x.id} type="button" aria-pressed={d === x.id} onClick={() => setD(x.id)}>
            {x.label}
          </button>
        ))}
      </div>
      <div className={`dev-switch dev-switch--${d}`} aria-hidden="true">
        <div className={`demo-dev__frame demo-dev__frame--${d}`}>
          <div className="demo-dev__bar">
            <span />
            <span />
            <span />
            <em>{cur.url}</em>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            key={`${site}-${shot}`}
            className="demo-dev__shot"
            src={`/work/real/${site}-${shot}.webp`}
            alt=""
            loading="lazy"
            decoding="async"
          />
        </div>
      </div>
      <div className="demo-sites" role="group" aria-label="Choose a website">
        {SITES.map((x) => (
          <button
            key={x.id}
            type="button"
            aria-pressed={site === x.id}
            onClick={() => setSite(x.id)}
          >
            {x.label}
          </button>
        ))}
      </div>
      <figcaption>
        Real websites we built, names hidden for privacy. Every one is built mobile-first.
      </figcaption>
    </figure>
  );
}

/** A booking app you can tap through. */
export function AppTap() {
  const [slot, setSlot] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  return (
    <figure className="demo-app" aria-label="Try an example booking app">
      <div className="ap-mini-phone demo-app__phone dev dev--iphone">
        <i className="dev__keys" aria-hidden="true" />
        <div className="dev__screen app-screen" aria-live="polite">
          {done && slot ? (
            <BookedScreen
              slot={slot}
              onAgain={() => {
                setDone(false);
                setSlot(null);
              }}
            />
          ) : (
            <BookingScreen slot={slot} onPick={setSlot} onConfirm={() => setDone(true)} />
          )}
        </div>
      </div>
      <figcaption>Example app. Tap a time, then confirm.</figcaption>
    </figure>
  );
}

/** The same business in a Google result and in an AI answer. */
export function SearchToggle() {
  const [ai, setAi] = useState(false);
  return (
    <figure
      className="demo-search"
      aria-label="Example: a business in a Google result and in an AI answer"
    >
      <div className="demo-tabs" role="group" aria-label="Choose where to look">
        <button type="button" aria-pressed={!ai} onClick={() => setAi(false)}>
          Google search
        </button>
        <button type="button" aria-pressed={ai} onClick={() => setAi(true)}>
          AI answer
        </button>
      </div>
      <div className="demo-search__panel" aria-live="polite">
        <div className="ap-search__box">best physiotherapy clinic near me</div>
        {ai ? (
          <div className="ap-search__ai">
            <p className="ap-search__label">AI answer</p>
            <p>
              Here are well-reviewed clinics near you. <strong>Your Clinic</strong> is open until 8
              pm and takes bookings on WhatsApp.
            </p>
            <span className="ap-search__src">Source: yourclinic.in</span>
          </div>
        ) : (
          <div className="ap-search__result">
            <span>yourclinic.in</span>
            <strong>Your Clinic · Physiotherapy in your area</strong>
            <em>Open today · Book online · WhatsApp</em>
          </div>
        )}
      </div>
      <figcaption>Example business. SEO, AEO and GEO aim for both places.</figcaption>
    </figure>
  );
}

/** A lead moving through a CRM pipeline on its own: enquiry, quote, won. CSS only. */
export function CrmMove() {
  return (
    <figure
      className="demo-crm"
      aria-label="Example: a WhatsApp enquiry moving through a CRM from new enquiry to won"
    >
      <div className="demo-crm__bar" aria-hidden="true">
        <span />
        <span />
        <span />
        <strong>Leads</strong>
      </div>
      <div className="demo-crm__board" aria-hidden="true">
        {['New enquiry', 'Quote sent', 'Won'].map((t) => (
          <div key={t} className="demo-crm__col">
            <p>{t}</p>
          </div>
        ))}
        <div className="demo-crm__static demo-crm__static--a">
          <strong>Website form</strong>
          <span>Website</span>
        </div>
        <div className="demo-crm__static demo-crm__static--b">
          <strong>Missed call, called back</strong>
          <span>Call</span>
        </div>
        <div className="demo-crm__lead">
          <strong>WhatsApp enquiry</strong>
          <span data-src="WhatsApp">WhatsApp</span>
          <em className="demo-crm__ping">Reminder sent</em>
        </div>
      </div>
      <figcaption>Example pipeline. Every lead lands in one place and moves on its own.</figcaption>
    </figure>
  );
}
