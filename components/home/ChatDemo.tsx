'use client';

import { useEffect, useRef, useState } from 'react';

/**
 * An illustrative WhatsApp conversation (clearly labelled as an example) on a premium phone.
 * As it scrolls into view the phone rises into place and the chat plays out message by message,
 * with typing dots before each reply. Without JavaScript, with reduced motion, or if it is already
 * on screen when the page loads, the whole conversation is simply shown.
 */
const messages: { from: 'customer' | 'bot'; text: string; time: string }[] = [
  { from: 'customer', text: 'Hi, what are your clinic timings?', time: '9:41 pm' },
  {
    from: 'bot',
    text: 'Hello! 👋 We are open Monday to Saturday, 10 am – 8 pm. Would you like to book an appointment?',
    time: '9:41 pm',
  },
  { from: 'customer', text: 'Yes, tomorrow evening', time: '9:42 pm' },
  {
    from: 'bot',
    text: 'Sure. Slots free tomorrow: 5:30 pm, 6:00 pm or 7:15 pm. Which one suits you?',
    time: '9:42 pm',
  },
  { from: 'customer', text: '6 pm', time: '9:42 pm' },
  {
    from: 'bot',
    text: 'Booked ✅ 6:00 pm tomorrow. Our team will confirm on this number in the morning.',
    time: '9:42 pm',
  },
];

type Phase = 'static' | 'waiting' | 'playing';

export function ChatDemo() {
  const ref = useRef<HTMLElement>(null);
  const [phase, setPhase] = useState<Phase>('static');
  const [shown, setShown] = useState(messages.length);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight && r.bottom > 0) return; // already visible: no flash
    setPhase('waiting');
    setShown(0);
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        setPhase('playing');
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (phase !== 'playing' || shown >= messages.length) return;
    const next = messages[shown]!;
    const delay = shown === 0 ? 1100 : next.from === 'bot' ? 1400 : 900;
    if (next.from === 'bot') {
      const t1 = setTimeout(() => setTyping(true), 250);
      const t2 = setTimeout(() => {
        setTyping(false);
        setShown((n) => n + 1);
      }, delay);
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
    const t = setTimeout(() => setShown((n) => n + 1), delay);
    return () => clearTimeout(t);
  }, [phase, shown]);

  return (
    <figure
      ref={ref}
      className="phone"
      data-phase={phase}
      aria-label="Example WhatsApp chatbot conversation for a clinic"
    >
      <div className="dev dev--iphone dev--natural">
        <i className="dev__keys" aria-hidden="true" />
        <div className="phone__screen dev__screen">
          <div className="wa-status" aria-hidden="true">
            <b>9:41</b>
            <span className="wa-status__icons">
              <i className="wa-sig" />
              <i className="wa-wifi" />
              <i className="wa-bat" />
            </span>
          </div>
          <div className="phone__top">
            <span className="wa-back" aria-hidden="true">
              ‹
            </span>
            <span className="phone__avatar" aria-hidden="true">
              Y
            </span>
            <span className="wa-who">
              <strong>Your Clinic</strong>
              <small>{typing ? 'typing…' : 'Business account · online'}</small>
            </span>
            <span className="wa-actions" aria-hidden="true">
              <svg viewBox="0 0 24 24">
                <path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h9A1.5 1.5 0 0 1 15 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 3 16.5zM15 10.5l5-3v9l-5-3" />
              </svg>
              <svg viewBox="0 0 24 24">
                <path d="M6.6 3.8 9 3.3l1.6 4-1.9 1.4a11 11 0 0 0 5.9 5.9l1.4-1.9 4 1.6-.5 2.4a2 2 0 0 1-2 1.6A15.6 15.6 0 0 1 3 5.8a2 2 0 0 1 1.6-2z" />
              </svg>
            </span>
          </div>
          <ol className="chat">
            <li className="chat__day" aria-hidden="true">
              Today
            </li>
            {messages.slice(0, shown).map((m, i) => (
              <li key={i} className={`chat__msg chat__msg--${m.from}`}>
                <span className="sr-only">{m.from === 'bot' ? 'Chatbot: ' : 'Customer: '}</span>
                {m.text}
                <time>
                  {m.time}
                  {m.from === 'customer' ? <i className="wa-ticks" aria-hidden="true" /> : null}
                </time>
              </li>
            ))}
            {typing ? (
              <li className="chat__msg chat__msg--bot chat__typing" aria-hidden="true">
                <i />
                <i />
                <i />
              </li>
            ) : null}
          </ol>
          <div className="wa-input" aria-hidden="true">
            <span className="wa-field">Message</span>
            <span className="wa-mic">
              <svg viewBox="0 0 24 24">
                <path d="M12 14.5a3 3 0 0 0 3-3V6a3 3 0 0 0-6 0v5.5a3 3 0 0 0 3 3zM6.5 11.5a5.5 5.5 0 0 0 11 0M12 17v3" />
              </svg>
            </span>
          </div>
          <span className="dev__home" aria-hidden="true" />
        </div>
      </div>
      <figcaption>
        Example conversation, for illustration. Your chatbot answers from your own details.
      </figcaption>
    </figure>
  );
}
