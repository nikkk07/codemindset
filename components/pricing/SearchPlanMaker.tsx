'use client';

import { useEffect, useRef, useState } from 'react';
import { inr } from '@/content/pricing';
import {
  BUSINESS_TYPES,
  EXPERT_AUDIT,
  MONTHS,
  type Months,
  monthsLabel,
  PLAN_ORDER,
  quote,
  REACH,
  type SearchPlanId,
  searchPlans,
} from '@/content/search-plans';
import { whatsappHref } from '@/lib/contact';
import { onNameInput, onPhoneInput } from '@/lib/enquiry/input';
import { visitContext } from '@/lib/visit';

const STEPS = 4;

/**
 * Search Growth plan finder: their business, how far they want to reach (which picks the plan),
 * an optional free check or Expert Audit, then the length. The price appears only at the end;
 * every saving shown is real.
 */
export function SearchPlanMaker() {
  const top = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(1);
  const [done, setDone] = useState(false);
  const [goal, setGoal] = useState<SearchPlanId | null>(null);
  const [reach, setReach] = useState<string | null>(null);
  const [biz, setBiz] = useState<string | null>(null);
  const [city, setCity] = useState('');
  const [months, setMonths] = useState<Months>(12);
  const [check, setCheck] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  const go = (n: number) => {
    setStep(n);
    top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  const bizLabel = BUSINESS_TYPES.find((b) => b.id === biz)?.label;
  const reachLabel = REACH.find((r) => r.id === reach)?.label;
  const canNext = step === 1 ? Boolean(biz) : step === 2 ? Boolean(goal) : true;

  function bookAudit() {
    const text = [
      `Hi CodeMindset, I'd like the Expert Audit (₹${inr(EXPERT_AUDIT.price)}).`,
      bizLabel ? `Business: ${[bizLabel, city.trim()].filter(Boolean).join(', ')}` : '',
      reachLabel ? `Customers: ${reachLabel}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    const fd = new FormData();
    fd.set('kind', 'callback');
    fd.set('form', 'estimate');
    fd.set('service', 'seo-services');
    fd.set('plan', text);
    fd.set('source', '/pricing/seo-aeo-geo/ (expert audit)');
    fd.set('ctx', visitContext());
    void fetch('/api/enquiry', {
      method: 'POST',
      body: fd,
      headers: { accept: 'application/json' },
      keepalive: true,
    }).catch(() => undefined);
    window.open(whatsappHref(text), '_blank', 'noopener');
  }

  async function sendCheck(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.reportValidity()) return;
    const f = new FormData(form);
    const fd = new FormData();
    fd.set('kind', 'callback');
    fd.set('name', String(f.get('name') ?? ''));
    fd.set('phone', String(f.get('phone') ?? ''));
    fd.set('service', 'seo-services');
    fd.set(
      'message',
      [
        'Free AI visibility check',
        reachLabel ? `Customers: ${reachLabel}` : '',
        bizLabel ? `Business: ${bizLabel}` : '',
        city ? `City: ${city}` : '',
        f.get('website') ? `Website: ${String(f.get('website'))}` : '',
      ]
        .filter(Boolean)
        .join('\n'),
    );
    fd.set('source', '/pricing/seo-aeo-geo/ (free check)');
    fd.set('ctx', visitContext());
    setCheck('sending');
    try {
      const r = await fetch('/api/enquiry', {
        method: 'POST',
        body: fd,
        headers: { accept: 'application/json' },
      });
      setCheck(r.ok ? 'sent' : 'error');
    } catch {
      setCheck('error');
    }
  }

  return (
    <div className="pm pm--solo spm" ref={top} id="search-plans">
      <div className="pm__bar">
        <div className="pm__progress" aria-hidden="true">
          <span style={{ width: `${done ? 100 : ((step - 1) / STEPS) * 100}%` }} />
        </div>
        <div className="pm__meta">
          <span>{done ? 'Your plan' : `Step ${step} of ${STEPS}`}</span>
          <span className="spm__time">About 30 seconds</span>
        </div>
      </div>

      <div className="pm__body">
        <div className="pm__ask">
          {done && goal ? (
            <SearchPlanCard
              goal={goal}
              months={months}
              setMonths={setMonths}
              setGoal={setGoal}
              recommended={REACH.find((r) => r.id === reach)?.plan}
              biz={bizLabel}
              city={city}
              onEdit={() => (setDone(false), go(1))}
            />
          ) : (
            <div className="pm__step" key={step}>
              {step === 1 ? (
                <>
                  <h3>What does your business do?</h3>
                  <p className="pm__sub">So the plan fits how your customers search.</p>
                  <div className="pm__tiles">
                    {BUSINESS_TYPES.map((b) => (
                      <Tile
                        key={b.id}
                        on={biz === b.id}
                        icon={b.icon}
                        label={b.label}
                        onClick={() => {
                          setBiz(b.id);
                          go(2);
                        }}
                      />
                    ))}
                  </div>
                </>
              ) : step === 2 ? (
                <>
                  <h3>Where are your customers?</h3>
                  <p className="pm__sub">
                    Every plan covers Google, ChatGPT, Gemini and Perplexity. This sets how far we
                    reach.
                  </p>
                  <div className="pm__tiles">
                    {REACH.map((r) => (
                      <Tile
                        key={r.id}
                        on={reach === r.id}
                        icon={r.icon}
                        label={r.label}
                        note={r.note}
                        onClick={() => {
                          setReach(r.id);
                          setGoal(r.plan);
                          go(3);
                        }}
                      />
                    ))}
                  </div>
                  <label className="spm__city">
                    <span>Your city (optional)</span>
                    <input
                      type="text"
                      value={city}
                      maxLength={60}
                      autoComplete="address-level2"
                      placeholder="For example, Delhi"
                      onChange={(e) => setCity(e.target.value)}
                    />
                  </label>
                </>
              ) : step === 3 ? (
                <>
                  <h3>See where you stand today</h3>
                  <p className="pm__sub">
                    Optional. Start with a free check, or get the full Expert Audit.
                  </p>
                  <div className="spm__audit">
                    <div>
                      <p className="spm__audit-k">
                        Expert Audit <b>₹{inr(EXPERT_AUDIT.price)}</b>
                      </p>
                      <ul>
                        {EXPERT_AUDIT.includes.map((i) => (
                          <li key={i}>✓ {i}</li>
                        ))}
                      </ul>
                      <p className="spm__audit-note">
                        💜 100% adjusted against your first month if you start a plan.
                      </p>
                    </div>
                    <button type="button" className="btn btn--primary" onClick={bookAudit}>
                      Book my audit on WhatsApp →
                    </button>
                  </div>
                  <p className="spm__or">
                    <span>or the free check</span>
                  </p>
                  <p className="pm__sub">
                    We check how Google, ChatGPT, Gemini and Perplexity show your business, and send
                    you the results on WhatsApp.
                  </p>
                  {check === 'sent' ? (
                    <p className="spm__ok" role="status">
                      ✓ Done. Your free check is on its way. Meanwhile, see your plan.
                    </p>
                  ) : (
                    <form className="spm__check" onSubmit={sendCheck} noValidate={false}>
                      <label>
                        <span>Your name</span>
                        <input
                          name="name"
                          required
                          minLength={2}
                          maxLength={80}
                          autoComplete="name"
                          onInput={onNameInput}
                        />
                      </label>
                      <label>
                        <span>WhatsApp number</span>
                        <input
                          name="phone"
                          type="tel"
                          required
                          minLength={8}
                          inputMode="tel"
                          autoComplete="tel"
                          onInput={onPhoneInput}
                        />
                      </label>
                      <label className="spm__wide">
                        <span>Website (optional)</span>
                        <input
                          name="website"
                          type="text"
                          inputMode="url"
                          maxLength={200}
                          placeholder="yourbusiness.in"
                        />
                      </label>
                      <button
                        type="submit"
                        className="btn btn--primary spm__wide"
                        disabled={check === 'sending'}
                      >
                        {check === 'sending' ? 'Sending…' : 'Send my free check'}
                      </button>
                      {check === 'error' ? (
                        <p className="spm__err spm__wide" role="alert">
                          That didn’t go through. Please try again, or skip to your plan.
                        </p>
                      ) : null}
                    </form>
                  )}
                </>
              ) : (
                <>
                  <h3>How long would you like to grow?</h3>
                  <p className="pm__sub">
                    Search results build over months. Longer plans cost up to 30% less each month.
                  </p>
                  {goal ? <LengthPicker goal={goal} months={months} setMonths={setMonths} /> : null}
                </>
              )}

              <div className="pm__nav">
                {step > 1 ? (
                  <button type="button" className="btn btn--outline" onClick={() => go(step - 1)}>
                    Back
                  </button>
                ) : (
                  <span />
                )}
                {step < STEPS ? (
                  <button
                    type="button"
                    className="btn btn--primary"
                    disabled={!canNext}
                    onClick={() => go(step + 1)}
                  >
                    {step === 3 && check !== 'sent' ? 'Skip, show my plan' : 'Next'}
                  </button>
                ) : (
                  <button
                    type="button"
                    className="btn btn--primary"
                    onClick={() => {
                      setDone(true);
                      top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                  >
                    See my plan →
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function LengthPicker({
  goal,
  months,
  setMonths,
}: {
  goal: SearchPlanId;
  months: Months;
  setMonths: (m: Months) => void;
}) {
  return (
    <div className="spm__lengths" role="radiogroup" aria-label="Plan length">
      {MONTHS.map((m) => {
        const q = quote(goal, m);
        return (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={months === m}
            className={`spm__len${months === m ? ' is-on' : ''}`}
            onClick={() => setMonths(m)}
          >
            {m === 12 ? <span className="spm__best">Best value</span> : null}
            <b>{monthsLabel(m)}</b>
            <span className="spm__pm">
              ₹{inr(q.perMonth)}
              <small>/month</small>
            </span>
            <span className="spm__save">
              {q.saving > 0 ? `Save ${q.percent}% · ₹${inr(q.saving)}` : 'Start small'}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function SearchPlanCard({
  goal,
  months,
  setMonths,
  setGoal,
  recommended,
  biz,
  city,
  onEdit,
}: {
  goal: SearchPlanId;
  months: Months;
  setMonths: (m: Months) => void;
  setGoal: (g: SearchPlanId) => void;
  recommended?: SearchPlanId;
  biz?: string;
  city: string;
  onEdit: () => void;
}) {
  const plan = searchPlans[goal];
  const q = quote(goal, months);
  // Count down from paying the 1-month price every month to what they pay.
  const [shown, setShown] = useState(q.total);
  const shownRef = useRef(q.total);
  useEffect(() => {
    let raf = 0;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const from = q.saving > 0 ? Math.max(shownRef.current, q.full) : q.total;
    const t0 = performance.now();
    const tick = (now: number) => {
      const k = reduce ? 1 : Math.min(1, (now - t0) / 900);
      const v = Math.round(from + (q.total - from) * (1 - Math.pow(1 - k, 3)));
      shownRef.current = v;
      setShown(v);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [q.total, q.full, q.saving]);

  const where = [biz, city.trim()].filter(Boolean).join(', ');
  const message = [
    `Hi CodeMindset, I'd like to start the Search Growth ${plan.name} plan (SEO + AEO + GEO) for ${monthsLabel(months)}.`,
    `Price: ₹${inr(q.total)}${months > 1 ? ` (₹${inr(q.perMonth)}/month)` : ''}`,
    where ? `Business: ${where}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  function start() {
    const fd = new FormData();
    fd.set('kind', 'callback');
    fd.set('form', 'estimate');
    fd.set('service', 'seo-services');
    fd.set('plan', message);
    fd.set('source', `/pricing/seo-aeo-geo/ (${plan.id}, ${months}m)`);
    fd.set('ctx', visitContext());
    void fetch('/api/enquiry', {
      method: 'POST',
      body: fd,
      headers: { accept: 'application/json' },
      keepalive: true,
    }).catch(() => undefined);
    window.open(whatsappHref(message), '_blank', 'noopener');
  }

  return (
    <article className="plan spm__plan" aria-labelledby="spm-title">
      <div className="plan__hero">
        <div className="plan__hero-top">
          <span className="plan__chip">
            {plan.icon} {where || plan.fit}
          </span>
          <span className="plan__chip">SEO + AEO + GEO</span>
        </div>
        <h3 id="spm-title">Search Growth {plan.name}</h3>
        <p className="plan__meta">{monthsLabel(months)}</p>
        {q.saving > 0 ? (
          <p className="plan__worth">
            At the 1-month price <s>₹{inr(q.full)}</s>
          </p>
        ) : null}
        <div className="plan__amount-row">
          <span className="plan__pay-k">You pay</span>
          <span className="plan__amount" aria-hidden="true">
            ₹{inr(shown)}
          </span>
          <span className="sr-only">₹{inr(q.total)}</span>
        </div>
        {months > 1 ? <p className="plan__meta">That’s ₹{inr(q.perMonth)} a month</p> : null}
        {q.saving > 0 ? (
          <p className="plan__saved">
            🎉 You save ₹{inr(q.saving)} ({q.percent}%)
          </p>
        ) : null}
      </div>

      <div className="spm__body">
        <div className="spm__tiers" role="radiogroup" aria-label="Plan size">
          {PLAN_ORDER.map((id) => (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={goal === id}
              className={`spm__tier${goal === id ? ' is-on' : ''}`}
              onClick={() => setGoal(id)}
            >
              {id === recommended ? <span className="spm__best">For you</span> : null}
              <span aria-hidden="true">{searchPlans[id].icon}</span>
              <b>{searchPlans[id].name}</b>
              <small>{searchPlans[id].fit}</small>
            </button>
          ))}
        </div>
        <LengthPicker goal={goal} months={months} setMonths={setMonths} />
        <h4>Every month you get</h4>
        <ul className="spm__inc">
          {plan.includes.map((i) => (
            <li key={i}>
              <span aria-hidden="true">✓</span> {i}
            </li>
          ))}
        </ul>
        <ul className="spm__promises">
          <li>🔎 Google, ChatGPT, Gemini and Perplexity, in one plan</li>
          <li>🤝 One WhatsApp chat with the CodeMindset team</li>
          <li>📊 Monthly report shows real results</li>
          <li>💜 Change your mind anytime: unused months are refunded</li>
        </ul>
        <div className="spm__ctas">
          <button type="button" className="btn btn--primary" onClick={start}>
            Start on WhatsApp →
          </button>
          <button type="button" className="btn btn--outline" onClick={onEdit}>
            Change my answers
          </button>
        </div>
      </div>
    </article>
  );
}

function Tile({
  on,
  icon,
  label,
  note,
  onClick,
}: {
  on: boolean;
  icon: string;
  label: string;
  note?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`pm__tile${on ? ' is-on' : ''}`}
      aria-pressed={on}
      onClick={onClick}
    >
      <span className="pm__tile-icon" aria-hidden="true">
        {icon}
      </span>
      <span className="pm__tile-label">
        {label}
        {note ? <small>{note}</small> : null}
      </span>
    </button>
  );
}
