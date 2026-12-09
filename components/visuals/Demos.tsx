'use client';

import { useEffect, useRef, useState } from 'react';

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
          <div className="demo-chat__top">
            <span className="demo-chat__avatar" aria-hidden="true">
              Y
            </span>
            <span>
              <strong>Your Business</strong>
              <small>AI assistant · example</small>
            </span>
          </div>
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

/** One website, three screens: switch and watch the layout adapt. */
export function DeviceSwitch() {
  const [d, setD] = useState<(typeof DEVICES)[number]['id']>('desktop');
  return (
    <figure className="demo-dev" aria-label="Example website shown on desktop, tablet and phone">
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
            <em>yourbusiness.in</em>
          </div>
          <div className="demo-dev__site">
            <div className="demo-dev__nav">
              <b>Your Business</b>
              <span>Services</span>
              <span>Work</span>
              <span className="demo-dev__cta">Book now</span>
            </div>
            <div className="demo-dev__hero">
              <div>
                <p className="demo-dev__title">Feel better, faster.</p>
                <p className="demo-dev__text">Book a session online or on WhatsApp, any time.</p>
                <span className="demo-dev__btn">Book a session</span>
              </div>
              <div className="demo-dev__img">
                <b>Tomorrow</b>
                <span>5:30 pm</span>
                <span className="on">7:00 pm</span>
                <span>8:00 pm</span>
              </div>
            </div>
            <div className="demo-dev__cards">
              <span />
              <span />
              <span />
            </div>
          </div>
        </div>
      </div>
      <figcaption>Example site. Every CodeMindset website is built mobile-first.</figcaption>
    </figure>
  );
}

const SLOTS = ['10:00', '11:30', '16:00', '18:30'];

/** A booking app you can tap through. */
export function AppTap() {
  const [slot, setSlot] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  return (
    <figure className="demo-app" aria-label="Try an example booking app">
      <div className="ap-mini-phone demo-app__phone dev dev--iphone">
        <i className="dev__keys" aria-hidden="true" />
        <div className="ap-mini-phone__screen dev__screen" aria-live="polite">
          {done ? (
            <>
              <div className="ap-mini-phone__tick" aria-hidden="true">
                ✓
              </div>
              <p className="ap-mini-phone__title">You’re booked</p>
              <p className="ap-mini-phone__line">
                Tomorrow at {slot}. A reminder will arrive on the day.
              </p>
              <button
                type="button"
                className="ap-mini-phone__btn ap-mini-phone__btn--ghost"
                onClick={() => {
                  setDone(false);
                  setSlot(null);
                }}
              >
                Book another
              </button>
            </>
          ) : (
            <>
              <p className="ap-mini-phone__title">Book a slot</p>
              <p className="ap-mini-phone__line">Tomorrow</p>
              <div className="ap-mini-phone__slots" role="group" aria-label="Choose a time">
                {SLOTS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    className={slot === t ? 'on' : ''}
                    aria-pressed={slot === t}
                    onClick={() => setSlot(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="ap-mini-phone__btn"
                disabled={!slot}
                onClick={() => setDone(true)}
              >
                {slot ? `Confirm ${slot}` : 'Pick a time'}
              </button>
            </>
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
