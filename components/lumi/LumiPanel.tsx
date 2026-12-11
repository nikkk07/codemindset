'use client';

import Link from 'next/link';
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ContactLink } from '@/components/ui/ContactLink';
import {
  CalendarIcon,
  ChatIcon,
  CloseIcon,
  PhoneIcon,
  RefreshIcon,
  SendIcon,
} from '@/components/ui/Icons';
import { callHref, whatsappHref } from '@/lib/contact';
import {
  askLumi,
  formatReply,
  loadChat,
  msgId,
  openScheduler,
  saveChat,
  whatsappText,
  type ChatMsg,
  type Inline,
} from '@/lib/lumi/client';
import { genieClose, genieOpen } from './genie';

export interface LumiData {
  services: { slug: string; name: string }[];
  cases: { slug: string; name: string; headline: string; industry: string }[];
}

const STARTERS = [
  'I need a website for my business',
  'Can an AI chatbot reply to my customers?',
  'How do you price a project?',
  'Show me work you’ve done',
];

const ERRORS = {
  limit: 'You’re sending messages quickly. Give it a minute, or reach the team below.',
  network: 'I couldn’t connect just now. Check your internet and try again.',
  server: 'Something went wrong on my side. Please try again, or reach the team below.',
};

function Text({ parts }: { parts: Inline[] }) {
  return (
    <>
      {parts.map((p, i) =>
        p.bold ? <strong key={i}>{p.text}</strong> : <span key={i}>{p.text}</span>,
      )}
    </>
  );
}

export function LumiPanel({
  data,
  from,
  onClosed,
}: {
  data: LumiData;
  from: HTMLElement | null;
  onClosed: () => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  // Only ever rendered in the browser (loaded on first open), so reading storage here is safe.
  const [msgs, setMsgs] = useState<ChatMsg[]>(loadChat);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const closing = useRef(false);

  // Open: restore this tab's chat, pour the window out of its button, focus the input.
  useLayoutEffect(() => {
    if (panel.current) genieOpen(panel.current, from);
    const t = setTimeout(() => input.current?.focus({ preventScroll: true }), 120);
    return () => clearTimeout(t);
  }, [from]);

  useEffect(() => saveChat(msgs), [msgs]);

  useEffect(() => {
    body.current?.scrollTo({ top: body.current.scrollHeight, behavior: 'smooth' });
  }, [msgs, busy]);

  // Phones: the window is full screen, so the page behind it stops scrolling, and the window
  // follows the on-screen keyboard.
  useEffect(() => {
    const phone = window.matchMedia('(max-width: 599px)').matches;
    if (!phone) return;
    const vv = window.visualViewport;
    const root = document.documentElement;
    const body = document.body;
    // iOS ignores overflow:hidden for touch scrolling, so pin the page itself in place and put it
    // back exactly where it was on close.
    const y = window.scrollY;
    root.classList.add('lumi-lock');
    body.style.top = `-${y}px`;
    // Follow the visible area: when the keyboard opens, Safari shrinks it and may shift it down,
    // so the window takes both its height and its offset from the visual viewport.
    let raf = 0;
    const fit = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = panel.current;
        if (!el || !vv) return;
        el.style.setProperty('--lumi-vh', `${Math.round(vv.height)}px`);
        el.style.setProperty('--lumi-top', `${Math.max(0, Math.round(vv.offsetTop))}px`);
        if (window.scrollY !== 0 && root.classList.contains('lumi-lock'))
          window.scrollTo({ top: 0, behavior: 'instant' });
      });
    };
    // Safari sometimes reports the keyboard closing late, so check again once it has settled.
    let late = 0;
    const settle = () => {
      fit();
      clearTimeout(late);
      late = window.setTimeout(fit, 350);
    };
    fit();
    vv?.addEventListener('resize', fit);
    vv?.addEventListener('scroll', fit);
    window.addEventListener('focusin', settle);
    window.addEventListener('focusout', settle);
    window.addEventListener('orientationchange', settle);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(late);
      window.removeEventListener('focusin', settle);
      window.removeEventListener('focusout', settle);
      window.removeEventListener('orientationchange', settle);
      vv?.removeEventListener('resize', fit);
      vv?.removeEventListener('scroll', fit);
      root.classList.remove('lumi-lock');
      body.style.top = '';
      window.scrollTo({ top: y, behavior: 'instant' });
    };
  }, []);

  const close = useCallback(async () => {
    if (closing.current) return;
    closing.current = true;
    if (panel.current) await genieClose(panel.current, from);
    onClosed();
    from?.focus({ preventScroll: true });
  }, [from, onClosed]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') void close();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close]);

  const send = async (q: string) => {
    const question = q.trim().slice(0, 600);
    if (!question || busy) return;
    setError(null);
    const mine: ChatMsg = { id: msgId(), role: 'user', text: question };
    const history = msgs;
    setMsgs((m) => [...m, mine]);
    setText('');
    setBusy(true);
    const r = await askLumi(question, history);
    setBusy(false);
    if (r.ok) setMsgs((m) => [...m, r.msg]);
    else setError(ERRORS[r.reason]);
  };

  const lastService = [...msgs].reverse().find((m) => m.service)?.service ?? null;
  const serviceName = data.services.find((s) => s.slug === lastService)?.name ?? null;
  const wa = whatsappHref(whatsappText(msgs, serviceName));
  const talked = msgs.some((m) => m.role === 'assistant');

  return (
    <div
      ref={panel}
      className="lumi"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lumi-title"
      data-testid="lumi"
    >
      <div className="lumi__head">
        <span className="lumi__orb" aria-hidden="true" data-busy={busy || undefined} />
        <div className="lumi__who">
          <h2 id="lumi-title">Lumi</h2>
          <p>AI assistant · replies in seconds</p>
        </div>
        {msgs.length > 0 ? (
          <button
            type="button"
            className="lumi__icon"
            onClick={() => {
              setMsgs([]);
              setError(null);
              input.current?.focus();
            }}
            aria-label="Start a new chat"
            title="New chat"
          >
            <RefreshIcon />
          </button>
        ) : null}
        <button
          type="button"
          className="lumi__icon"
          onClick={() => void close()}
          aria-label="Close Lumi"
        >
          <CloseIcon />
        </button>
      </div>

      <div className="lumi__body" ref={body}>
        <div className="lumi__msg lumi__msg--bot lumi__msg--intro">
          <p>
            Hi, I’m <strong>Lumi</strong>. Ask me about websites, apps, AI chatbots or getting found
            on Google. I keep it short and honest.
          </p>
        </div>
        {msgs.length === 0 ? (
          <>
            <p className="lumi__notice">
              I’m an AI and I can make mistakes. Please don’t share personal details here: phone
              numbers and emails are removed before the AI sees your message.{' '}
              <Link href="/privacy/#lumi">How your chat is handled</Link>
            </p>
            <div className="lumi__starters" role="group" aria-label="Suggested questions">
              {STARTERS.map((s) => (
                <button key={s} type="button" onClick={() => void send(s)}>
                  {s}
                </button>
              ))}
            </div>
          </>
        ) : null}

        <ol className="lumi__list" aria-live="polite" aria-relevant="additions">
          {msgs.map((m) => (
            <li key={m.id} className={`lumi__msg lumi__msg--${m.role === 'user' ? 'me' : 'bot'}`}>
              <span className="sr-only">{m.role === 'user' ? 'You said: ' : 'Lumi: '}</span>
              {m.role === 'user' ? (
                <p>{m.text}</p>
              ) : (
                formatReply(m.text).map((b, i) =>
                  b.type === 'p' ? (
                    <p key={i}>
                      <Text parts={b.parts} />
                    </p>
                  ) : (
                    <ul key={i}>
                      {b.items.map((it, j) => (
                        <li key={j}>
                          <Text parts={it} />
                        </li>
                      ))}
                    </ul>
                  ),
                )
              )}
              {m.role === 'assistant' ? <Extras m={m} data={data} close={close} /> : null}
            </li>
          ))}
        </ol>

        {busy ? (
          <p className="lumi__typing" role="status">
            <span aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            Lumi is reading the site…
          </p>
        ) : null}
        {error ? (
          <p className="lumi__error" role="alert">
            {error}
          </p>
        ) : null}
      </div>

      {talked ? (
        <div className="lumi__cta">
          <ContactLink kind="whatsapp" where="lumi" href={wa} className="lumi__cta-wa">
            <ChatIcon /> WhatsApp the team
          </ContactLink>
          <button
            type="button"
            className="lumi__cta-cal"
            onClick={() => openScheduler({ service: lastService ?? undefined })}
          >
            <CalendarIcon /> Schedule a call
          </button>
        </div>
      ) : null}

      <form
        className="lumi__form"
        onSubmit={(e) => {
          e.preventDefault();
          void send(text);
        }}
      >
        <label htmlFor="lumi-input" className="sr-only">
          Message Lumi
        </label>
        <textarea
          id="lumi-input"
          ref={input}
          rows={1}
          maxLength={600}
          value={text}
          placeholder="Ask Lumi anything…"
          enterKeyHint="send"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              void send(text);
            }
          }}
        />
        <button
          type="submit"
          className="lumi__send"
          disabled={!text.trim() || busy}
          aria-label="Send"
        >
          <SendIcon />
        </button>
      </form>
      <p className="lumi__foot">
        AI can make mistakes. <Link href="/privacy/#lumi">Privacy</Link>
      </p>
    </div>
  );
}

/** Links, a case-study card and, when needed, the team's direct buttons under an answer. */
function Extras({ m, data, close }: { m: ChatMsg; data: LumiData; close: () => Promise<void> }) {
  const kase = data.cases.find((c) => c.slug === m.caseStudy);
  if (!m.links?.length && !kase && !m.escalate && !m.plan) return null;
  return (
    <div className="lumi__extras">
      {kase ? (
        <Link href={`/work/${kase.slug}/`} className="lumi__case" onClick={() => void close()}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/work/thumbs/${kase.slug}-768.webp`}
            alt=""
            width={96}
            height={64}
            loading="lazy"
          />
          <span>
            <small>Case study · {kase.industry}</small>
            <b>{kase.name}</b>
          </span>
        </Link>
      ) : null}
      {m.plan ? (
        <Link href={m.plan} className="lumi__plan" onClick={() => void close()}>
          <span aria-hidden="true">✨</span>
          <span>
            <b>See my price & plan</b>
            <small>Your answers are already filled in</small>
          </span>
          <span aria-hidden="true">→</span>
        </Link>
      ) : null}
      {m.links?.map((l) => (
        <Link key={l.url} href={l.url} className="lumi__link" onClick={() => void close()}>
          {l.title} <span aria-hidden="true">›</span>
        </Link>
      ))}
      {m.escalate ? (
        <div className="lumi__escalate">
          <ContactLink kind="call" where="lumi" href={callHref} className="lumi__esc-call">
            <PhoneIcon /> Call us
          </ContactLink>
          <button type="button" className="lumi__esc-cal" onClick={() => openScheduler({})}>
            <CalendarIcon /> Schedule a call
          </button>
        </div>
      ) : null}
    </div>
  );
}
