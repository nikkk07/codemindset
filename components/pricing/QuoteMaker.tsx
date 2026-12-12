'use client';

import { useRef, useState } from 'react';
import {
  briefLines,
  briefMessage,
  CHATBOT_PRICE,
  QUOTE_FLOWS,
  type QuoteAnswers,
  type QuoteFlow,
} from '@/content/pricing-hub';
import { inr } from '@/content/pricing';
import { whatsappHref } from '@/lib/contact';
import { CRM_COLLECT } from '@/lib/crm-collect';
import { onNameInput } from '@/lib/enquiry/input';
import { visitContext } from '@/lib/visit';

const newId = () =>
  `CM-${Math.floor(1000 + Math.random() * 9000)}${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`;

/** Which step people reach, so the flow can be improved (cookie-free). */
const beacon = (p: string) => {
  try {
    navigator.sendBeacon?.(
      CRM_COLLECT,
      new Blob([JSON.stringify({ p, w: innerWidth })], { type: 'text/plain' }),
    );
  } catch {
    /* tracking never blocks the visitor */
  }
};

/**
 * A few taps to a clear brief, then one tap to WhatsApp. The brief is saved to the CRM first, so
 * nothing is lost if WhatsApp doesn't open. Apps and CRMs get a fixed written quote; the chatbot
 * shows its price.
 */
export function QuoteMaker({
  flowId,
  track = false,
}: {
  flowId: QuoteFlow['id'];
  track?: boolean;
}) {
  const flow = QUOTE_FLOWS[flowId];
  const top = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(1);
  const [a, setA] = useState<QuoteAnswers>({});
  const [done, setDone] = useState(false);
  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const total = flow.steps.length;
  const s = flow.steps[Math.min(step, total) - 1] as QuoteFlow['steps'][number];

  const log = (p: string) => (track ? beacon(p) : undefined);
  const go = (n: number) => {
    log(`/pricing/${flow.id}/step-${n}`);
    setStep(n);
    top.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
  const finish = () => {
    log(`/pricing/${flow.id}/plan`);
    setId((x) => x || newId());
    setDone(true);
    top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const pick = (opt: string) => {
    if (s.multi) {
      const cur = a[s.id] ?? [];
      setA({ ...a, [s.id]: cur.includes(opt) ? cur.filter((x) => x !== opt) : [...cur, opt] });
      return;
    }
    setA({ ...a, [s.id]: [opt] });
    if (step < total) go(step + 1);
    else finish();
  };

  function send() {
    const msg = briefMessage(flow, a, id, name.trim());
    const fd = new FormData();
    fd.set('kind', 'callback');
    fd.set('form', 'estimate');
    fd.set('name', name.trim());
    fd.set('service', flow.service);
    fd.set('plan', msg);
    fd.set(
      'estimate',
      JSON.stringify({
        id,
        plan: flow.id === 'chatbot' ? 'AI chatbot' : `${flow.name} brief (quote)`,
        total: flow.id === 'chatbot' ? CHATBOT_PRICE : 0,
        yearTwo: '',
        answers: briefLines(flow, a),
        lines: [],
      }),
    );
    fd.set('source', `/pricing/${flow.id === 'chatbot' ? 'ai-chatbot' : flow.id}/ (${id})`);
    fd.set('ctx', visitContext());
    void fetch('/api/enquiry', {
      method: 'POST',
      body: fd,
      headers: { accept: 'application/json' },
      keepalive: true,
    }).catch(() => undefined);
    log(`/pricing/${flow.id}/whatsapp`);
    window.open(whatsappHref(msg), '_blank', 'noopener');
  }

  const chosen = a[s.id] ?? [];

  return (
    <div className="pm pm--solo qm" ref={top} id="quote">
      <div className="pm__bar">
        <div className="pm__progress" aria-hidden="true">
          <span style={{ width: `${done ? 100 : ((step - 1) / total) * 100}%` }} />
        </div>
        <div className="pm__meta">
          <span>{done ? 'Your brief' : `Step ${step} of ${total}`}</span>
          <span className="spm__time">About 20 seconds</span>
        </div>
      </div>
      <div className="pm__body">
        <div className="pm__ask">
          {done ? (
            <article className="plan qm__card" aria-labelledby="qm-title">
              <div className="plan__hero">
                <div className="plan__hero-top">
                  <span className="plan__chip">{flow.name}</span>
                  <span className="plan__chip">ID {id}</span>
                </div>
                <h3 id="qm-title">
                  {flow.id === 'chatbot' ? 'Your AI chatbot' : 'Your brief is ready'}
                </h3>
                {flow.id === 'chatbot' ? (
                  <div className="plan__amount-row">
                    <span className="plan__pay-k">You pay</span>
                    <span className="plan__amount">₹{inr(CHATBOT_PRICE)}</span>
                  </div>
                ) : (
                  <p className="plan__meta">
                    Send it on WhatsApp and get a fixed written quote, made for exactly this.
                  </p>
                )}
                {flow.id === 'chatbot' ? (
                  <p className="plan__meta">Built, trained on your business and installed</p>
                ) : null}
              </div>
              <div className="spm__body">
                <ul className="qm__brief">
                  {briefLines(flow, a).map((l) => (
                    <li key={l.label}>
                      <span>{l.label}</span>
                      <b>{l.value}</b>
                    </li>
                  ))}
                </ul>
                <ul className="spm__promises">
                  {flow.id === 'chatbot' ? (
                    <>
                      <li>🎁 Free with any CodeMindset website</li>
                      <li>🧪 Test it on your site before it goes live</li>
                    </>
                  ) : (
                    <>
                      <li>📄 Fixed written quote. No surprises later</li>
                      <li>📞 Free call to plan features and timeline</li>
                    </>
                  )}
                  <li>👑 Code and every login in your name</li>
                </ul>
                <label className="qm__name">
                  <span>Your name (optional)</span>
                  <input
                    value={name}
                    maxLength={80}
                    autoComplete="name"
                    onInput={onNameInput}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>
                <div className="spm__ctas">
                  <button type="button" className="plan__wa" onClick={send}>
                    {flow.id === 'chatbot' ? 'Start on WhatsApp →' : 'Get my quote on WhatsApp →'}
                  </button>
                  <button
                    type="button"
                    className="btn btn--outline"
                    onClick={() => {
                      setDone(false);
                      setStep(1);
                    }}
                  >
                    Change my answers
                  </button>
                </div>
              </div>
            </article>
          ) : (
            <div className="pm__step" key={step}>
              <h3>{s.question}</h3>
              <p className="pm__sub">{s.sub}</p>
              <div className="pm__tiles">
                {s.options.map((o) => (
                  <button
                    key={o.id}
                    type="button"
                    className={`pm__tile${chosen.includes(o.id) ? ' is-on' : ''}`}
                    aria-pressed={chosen.includes(o.id)}
                    onClick={() => pick(o.id)}
                  >
                    <span
                      className={`pm__tile-icon${o.logos && o.logos.length > 1 ? ' pm__tile-icon--pair' : ''}`}
                      aria-hidden="true"
                    >
                      {o.logos
                        ? o.logos.map((l) => (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              key={l}
                              src={`/brand/platforms/${l}.png`}
                              alt=""
                              width={24}
                              height={24}
                            />
                          ))
                        : o.icon}
                    </span>
                    <span className="pm__tile-label">
                      {o.label}
                      {o.note ? <small>{o.note}</small> : null}
                    </span>
                  </button>
                ))}
              </div>
              <div className="pm__nav">
                {step > 1 ? (
                  <button type="button" className="btn btn--outline" onClick={() => go(step - 1)}>
                    Back
                  </button>
                ) : (
                  <span />
                )}
                {s.multi ? (
                  <button
                    type="button"
                    className="btn btn--primary"
                    disabled={chosen.length === 0}
                    onClick={() => (step < total ? go(step + 1) : finish())}
                  >
                    {step < total ? 'Next' : 'See my brief →'}
                  </button>
                ) : null}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
