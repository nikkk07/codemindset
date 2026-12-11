'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  categories,
  goals as GOALS,
  inr,
  NEXT_SERVICE_OFF,
  pagePicks,
  platforms,
  powerUps,
  productPicks,
  reaches,
  TOP_CATEGORIES,
  type GoalId,
  type PlatformId,
  type Reach,
} from '@/content/pricing';
import { whatsappHref } from '@/lib/contact';
import { CRM_COLLECT } from '@/lib/crm-collect';
import {
  buildEstimate,
  crmEstimate,
  decodeAnswers,
  DEFAULT_ANSWERS,
  decodePrefill,
  encodeAnswers,
  familyOf,
  firstOpenStep,
  PRESETS,
  type Prefill,
  savingsBreakdown,
  summarize,
  type Answers,
} from '@/lib/price-maker';
import { visitContext } from '@/lib/visit';
import { NumberWheel } from './NumberWheel';
import { SitePreview } from './SitePreview';

type Lang = 'en' | 'hi';
const STORE_KEY = 'cm-price-maker';
const STEPS = 5;

/** Interface words, in two languages. Business names stay as written. */
const T = {
  en: {
    step: (n: number) => `Step ${n} of ${STEPS}`,
    back: 'Back',
    next: 'Continue',
    q1: 'What does your business do?',
    q1s: 'Pick the closest one. Your website is designed around it.',
    search: 'Search: clinic, bakery, school, NGO…',
    more: 'More businesses',
    noMatch: 'No exact match. Choose “Something else” and tell us later.',
    q2: 'What should your website do for you?',
    q2s: 'Pick everything that matters. Watch your website take shape.',
    q3: 'Where are your customers?',
    q3s: 'We’ll put you in front of them on Google and AI assistants.',
    q4p: 'How many pages will your website have?',
    q4pr: 'How many products will you show?',
    q4s: 'An estimate is fine. You can add more anytime.',
    suggested: 'Suggested for you',
    redesign: 'Upgrading your current website?',
    redesignNote: 'Tap to unlock 20% OFF',
    q5: 'Your free power-ups',
    q5s: 'All free. ₹0 to build, ₹0 a year. Add any you like.',
    reveal: 'Show my plan',
    building: 'Designing your plan…',
  },
  hi: {
    step: (n: number) => `स्टेप ${n} / ${STEPS}`,
    back: 'पीछे',
    next: 'आगे बढ़ें',
    q1: 'आपका बिज़नेस क्या करता है?',
    q1s: 'सबसे मिलता-जुलता चुनें। आपकी वेबसाइट उसी के हिसाब से डिज़ाइन होगी।',
    search: 'खोजें: क्लिनिक, बेकरी, स्कूल, NGO…',
    more: 'और बिज़नेस',
    noMatch: 'सटीक मेल नहीं मिला। “कुछ और” चुनें, बाकी बाद में बताएं।',
    q2: 'आपकी वेबसाइट आपके लिए क्या करे?',
    q2s: 'जो ज़रूरी है वो सब चुनें। अपनी वेबसाइट बनते हुए देखें।',
    q3: 'आपके ग्राहक कहाँ हैं?',
    q3s: 'हम आपको Google और AI पर उनके सामने लाएंगे।',
    q4p: 'आपकी वेबसाइट में कितने पेज होंगे?',
    q4pr: 'आप कितने प्रोडक्ट दिखाएंगे?',
    q4s: 'अंदाज़ा काफ़ी है। बाद में कभी भी बढ़ा सकते हैं।',
    suggested: 'आपके लिए सुझाव',
    redesign: 'अपनी मौजूदा वेबसाइट अपग्रेड कर रहे हैं?',
    redesignNote: '20% OFF पाने के लिए टैप करें',
    q5: 'आपके फ्री पावर-अप्स',
    q5s: 'सब फ्री। बनाने में ₹0, हर साल ₹0। जो चाहें जोड़ें।',
    reveal: 'मेरा प्लान दिखाएं',
    building: 'आपका प्लान तैयार हो रहा है…',
  },
} as const;

const newId = () =>
  `CM-${Math.floor(1000 + Math.random() * 9000)}${String.fromCharCode(65 + Math.floor(Math.random() * 26))}`;

export function PriceMaker({ track = false }: { track?: boolean }) {
  const [lang, setLang] = useState<Lang>('en');
  const [step, setStep] = useState(1);
  const [a, setA] = useState<Answers>(DEFAULT_ANSWERS);
  const [query, setQuery] = useState('');
  const [phase, setPhase] = useState<'asking' | 'building' | 'done'>('asking');
  const [id, setId] = useState('');
  const t = T[lang];
  const top = useRef<HTMLDivElement>(null);
  const preset = useRef<Prefill | null>(null);

  // Restore a shared plan (?plan=) or the visitor's own progress (after hydration).
  useEffect(() => {
    const restore = () => {
      const shared = new URLSearchParams(location.search).get('plan');
      const fromLink = shared ? decodeAnswers(shared) : null;
      if (fromLink) {
        setA(fromLink);
        setId(newId());
        setStep(STEPS);
        setPhase('done');
        return;
      }
      // Smart start: a page preset (?for=) and/or what Lumi learned in chat (?prefill=).
      const q = new URLSearchParams(location.search);
      const pre: Prefill = {
        ...(PRESETS[q.get('for') ?? ''] ?? {}),
        ...decodePrefill(q.get('prefill') ?? ''),
      };
      if (Object.keys(pre).length) {
        preset.current = pre;
        const c = categories.find((x) => x.id === pre.cat);
        setA({
          ...DEFAULT_ANSWERS,
          ...(c ? { goals: c.goals, size: c.goals.includes('sell') ? 50 : c.pages } : {}),
          ...pre,
        });
        setStep(firstOpenStep(pre));
        return;
      }
      try {
        const saved = JSON.parse(localStorage.getItem(STORE_KEY) ?? 'null') as {
          a: Answers;
          step: number;
          lang: Lang;
        } | null;
        if (saved?.a?.cat) {
          setA({ ...DEFAULT_ANSWERS, ...saved.a });
          setStep(Math.min(STEPS, Math.max(1, saved.step)));
          if (saved.lang === 'hi') setLang('hi');
        }
      } catch {
        /* storage unavailable */
      }
    };
    const t = setTimeout(restore, 0);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify({ a, step, lang }));
    } catch {
      /* storage unavailable */
    }
  }, [a, step, lang]);

  // Which step people reach, so the flow can be improved (cookie-free, production only).
  useEffect(() => {
    if (!track || typeof navigator.sendBeacon !== 'function') return;
    const p = phase === 'done' ? '/pricing/maker/plan' : `/pricing/maker/step-${step}`;
    try {
      navigator.sendBeacon(
        CRM_COLLECT,
        new Blob([JSON.stringify({ p, w: innerWidth })], { type: 'text/plain' }),
      );
    } catch {
      /* never break the page */
    }
  }, [step, phase, track]);

  const family = familyOf(a);
  const isStore = family === 'store';
  const est = useMemo(() => buildEstimate(a), [a]);
  const cat = categories.find((c) => c.id === a.cat);

  const go = (n: number) => {
    setStep(n);
    top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  function pickCategory(id: string) {
    const c = categories.find((x) => x.id === id);
    if (!c) return;
    const p = preset.current;
    setA((v) => ({
      ...v,
      cat: id,
      goals: p?.goals ?? (v.cat === id && v.goals.length ? v.goals : c.goals),
      size: p?.size ?? (c.goals.includes('sell') || p?.goals?.includes('sell') ? 50 : c.pages),
      platform: p?.platform ?? 'custom',
    }));
  }

  /** Single-choice steps move on by themselves, after a short beat to show the choice. */
  function advance(to: number) {
    setTimeout(() => go(to), 320);
  }

  function toggleGoal(g: GoalId) {
    setA((v) => {
      const goals = v.goals.includes(g) ? v.goals.filter((x) => x !== g) : [...v.goals, g];
      const wasStore = v.goals.includes('sell');
      const nowStore = goals.includes('sell');
      // Switching between pages and products resets the size to a sensible default.
      const size = wasStore === nowStore ? v.size : nowStore ? 50 : (cat?.pages ?? 6);
      return { ...v, goals, size };
    });
  }

  function reveal() {
    setId((x) => x || newId());
    setPhase('building');
    setTimeout(() => setPhase('done'), 1400);
    top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return categories
      .filter((c) => `${c.label} ${c.hi ?? ''} ${c.keywords}`.toLowerCase().includes(q))
      .slice(0, 8);
  }, [query]);

  const canNext = (step === 1 && !!a.cat) || (step === 2 && a.goals.length > 0) || step >= 3;
  const suggestedSize = isStore ? 50 : (cat?.pages ?? 6);

  return (
    <div className="pm" ref={top} id="price-maker">
      <div className="pm__bar">
        <div className="pm__progress" aria-hidden="true">
          <span style={{ width: `${phase === 'done' ? 100 : ((step - 1) / STEPS) * 100}%` }} />
        </div>
        <div className="pm__meta">
          <span>
            {phase === 'done' ? (lang === 'hi' ? 'आपका प्लान' : 'Your plan') : t.step(step)}
          </span>
          <div className="pm__lang" role="group" aria-label="Language">
            <button type="button" aria-pressed={lang === 'en'} onClick={() => setLang('en')}>
              EN
            </button>
            <button type="button" aria-pressed={lang === 'hi'} onClick={() => setLang('hi')}>
              हिं
            </button>
          </div>
        </div>
      </div>

      <div className="pm__body">
        <div className="pm__ask">
          {phase === 'done' ? (
            <PlanCard
              a={a}
              setA={setA}
              est={est}
              id={id}
              onEdit={() => (setPhase('asking'), go(1))}
            />
          ) : phase === 'building' ? (
            <div className="pm__building" role="status">
              <span className="pm__spinner" aria-hidden="true" />
              <p>{t.building}</p>
            </div>
          ) : (
            <div className="pm__step" key={step}>
              {step === 1 ? (
                <>
                  <h3>{t.q1}</h3>
                  <p className="pm__sub">{t.q1s}</p>
                  <input
                    className="pm__search"
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={t.search}
                    aria-label={t.search}
                  />
                  {query ? (
                    results.length ? (
                      <div className="pm__tiles pm__tiles--list">
                        {results.map((c) => (
                          <Tile
                            key={c.id}
                            on={a.cat === c.id}
                            icon={c.icon}
                            label={lang === 'hi' && c.hi ? c.hi : c.label}
                            onClick={() => {
                              pickCategory(c.id);
                              setQuery('');
                              advance(2);
                            }}
                          />
                        ))}
                      </div>
                    ) : (
                      <p className="pm__hint">{t.noMatch}</p>
                    )
                  ) : (
                    <div className="pm__tiles">
                      {categories.slice(0, TOP_CATEGORIES).map((c) => (
                        <Tile
                          key={c.id}
                          on={a.cat === c.id}
                          icon={c.icon}
                          label={lang === 'hi' && c.hi ? c.hi : c.label}
                          onClick={() => {
                            pickCategory(c.id);
                            advance(2);
                          }}
                        />
                      ))}
                      {cat && categories.indexOf(cat) >= TOP_CATEGORIES ? (
                        <Tile on icon={cat.icon} label={cat.label} onClick={() => undefined} />
                      ) : null}
                      <Tile
                        on={a.cat === 'other'}
                        icon="🌟"
                        label={lang === 'hi' ? 'कुछ और' : 'Something else'}
                        onClick={() => {
                          pickCategory('other');
                          advance(2);
                        }}
                      />
                    </div>
                  )}
                  {cat ? <p className="pm__insight">💡 {cat.insight}</p> : null}
                </>
              ) : null}

              {step === 2 ? (
                <>
                  <h3>{t.q2}</h3>
                  <p className="pm__sub">{t.q2s}</p>
                  <div className="pm__tiles pm__tiles--wide">
                    {GOALS.map((g) => (
                      <Tile
                        key={g.id}
                        on={a.goals.includes(g.id)}
                        icon={g.icon}
                        label={lang === 'hi' ? g.hi : g.label}
                        onClick={() => toggleGoal(g.id)}
                        check
                      />
                    ))}
                  </div>
                </>
              ) : null}

              {step === 3 ? (
                <>
                  <h3>{t.q3}</h3>
                  <p className="pm__sub">{t.q3s}</p>
                  <div className="pm__tiles pm__tiles--three">
                    {reaches.map((r) => (
                      <Tile
                        key={r.id}
                        on={a.reach === r.id}
                        icon={r.icon}
                        label={lang === 'hi' ? r.hi : r.label}
                        note={lang === 'hi' ? r.noteHi : r.note}
                        onClick={() => {
                          setA((v) => ({ ...v, reach: r.id as Reach }));
                          advance(4);
                        }}
                      />
                    ))}
                  </div>
                </>
              ) : null}

              {step === 4 ? (
                <>
                  <h3>{isStore ? t.q4pr : t.q4p}</h3>
                  <p className="pm__sub">{t.q4s}</p>
                  <NumberWheel
                    values={isStore ? productPicks : pagePicks}
                    value={a.size}
                    unit={isStore ? 'products' : a.size === 1 ? 'page' : 'pages'}
                    suggested={suggestedSize}
                    suggestedLabel={t.suggested}
                    onChange={(n) => setA((v) => ({ ...v, size: n }))}
                  />
                  <label className={`pm__promo${a.redesign ? ' is-on' : ''}`}>
                    <input
                      type="checkbox"
                      checked={a.redesign}
                      onChange={(e) => setA((v) => ({ ...v, redesign: e.target.checked }))}
                    />
                    <span className="pm__promo-text">
                      <b>{t.redesign}</b>
                      <small>{a.redesign ? '✓ 20% OFF applied' : t.redesignNote}</small>
                    </span>
                    <span className="pm__promo-pill" aria-hidden="true">
                      20% OFF
                    </span>
                    <span className="pm__toggle" aria-hidden="true" />
                  </label>
                </>
              ) : null}

              {step === 5 ? (
                <>
                  <h3>{t.q5}</h3>
                  <p className="pm__sub">{t.q5s}</p>
                  <div className="pm__powerups">
                    {powerUps.map((p) => {
                      const on = a.powerUps.includes(p.id);
                      return (
                        <label key={p.id} className={on ? 'is-on' : undefined}>
                          <input
                            type="checkbox"
                            checked={on}
                            onChange={() =>
                              setA((v) => ({
                                ...v,
                                powerUps: on
                                  ? v.powerUps.filter((x) => x !== p.id)
                                  : [...v.powerUps, p.id],
                              }))
                            }
                          />
                          <span className="pm__pu-icon" aria-hidden="true">
                            {p.icon}
                          </span>
                          <span className="pm__pu-text">
                            {lang === 'hi' ? p.hi : p.label}
                            <Info text={p.info} />
                          </span>
                          <em>FREE</em>
                        </label>
                      );
                    })}
                  </div>
                </>
              ) : null}

              <div className="pm__nav">
                {step > 1 ? (
                  <button type="button" className="btn btn--outline" onClick={() => go(step - 1)}>
                    {t.back}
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
                    {t.next}
                  </button>
                ) : (
                  <button type="button" className="btn btn--primary" onClick={reveal}>
                    {t.reveal} →
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <SitePreview a={a} est={est} step={phase === 'done' ? 7 : step} />
      </div>
    </div>
  );
}

function Tile({
  on,
  icon,
  label,
  note,
  check,
  onClick,
}: {
  on: boolean;
  icon: string;
  label: string;
  note?: string;
  check?: boolean;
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
      {check ? (
        <span className="pm__tick" aria-hidden="true">
          {on ? '✓' : ''}
        </span>
      ) : null}
    </button>
  );
}

/** The "i" next to a term: tap or hover to see why it matters. The tip stays on screen. */
export function Info({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const place = () => {
    const tip = ref.current?.querySelector<HTMLElement>('.info__tip');
    if (!tip) return;
    tip.style.setProperty('--tip-shift', '0px');
    const r = tip.getBoundingClientRect();
    const pad = 12;
    const shift =
      r.left < pad ? pad - r.left : r.right > innerWidth - pad ? innerWidth - pad - r.right : 0;
    tip.style.setProperty('--tip-shift', `${Math.round(shift)}px`);
  };
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', away);
    return () => document.removeEventListener('pointerdown', away);
  }, [open]);
  return (
    <span
      ref={ref}
      className="info"
      tabIndex={0}
      role="button"
      aria-label={text}
      aria-expanded={open}
      data-open={open || undefined}
      onPointerEnter={place}
      onFocus={place}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        place();
        setOpen((v) => !v);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') setOpen(false);
      }}
      onBlur={() => setOpen(false)}
    >
      i
      <span className="info__tip" role="tooltip">
        {text}
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ */

const WHY = [
  { icon: '🎨', title: 'Made for your brand', text: 'Designed after studying your market' },
  { icon: '💜', title: 'Until you love it', text: 'Revisions at every step' },
  { icon: '🛡️', title: '1 Year free care', text: 'Support & changes included' },
  { icon: '🚀', title: 'Google & AI ready', text: 'Built to be found and chosen' },
  { icon: '👑', title: '100% yours', text: 'Domain, code & logins in your name' },
  { icon: '🔒', title: 'No surprises', text: 'Year-two cost shown today' },
];

function PlanCard({
  a,
  setA,
  est,
  id,
  onEdit,
}: {
  a: Answers;
  setA: React.Dispatch<React.SetStateAction<Answers>>;
  est: ReturnType<typeof buildEstimate>;
  id: string;
  onEdit: () => void;
}) {
  const [shown, setShown] = useState(() => savingsBreakdown(est).worth);
  const shownRef = useRef(shown);
  const [name, setName] = useState('');
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState(false);
  const cat = categories.find((c) => c.id === a.cat);
  const [validTill] = useState(() =>
    new Date(Date.now() + 7 * 86_400_000).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
  );

  // Count down to the price: start from the real value of everything included, then take off
  // each real saving in turn, so the number only ever falls.
  const { worth, savings } = useMemo(() => savingsBreakdown(est), [est]);
  const [dropped, setDropped] = useState(0);
  const firstRun = useRef(true);
  useEffect(() => {
    let raf = 0;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const set = (n: number) => {
      shownRef.current = n;
      setShown(n);
    };
    const tween = (from: number, to: number, ms: number) => {
      cancelAnimationFrame(raf);
      const t0 = performance.now();
      const tick = (now: number) => {
        const k = Math.min(1, (now - t0) / ms);
        set(Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3))));
        if (k < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    if (reduce || !firstRun.current) {
      // Later changes (a toggle, a platform) glide straight to the new price.
      raf = requestAnimationFrame(() => {
        setDropped(savings.length);
        if (reduce) set(est.total);
        else tween(shownRef.current, est.total, 600);
      });
    } else {
      firstRun.current = false;
      let running = worth;
      raf = requestAnimationFrame(() => {
        set(worth);
        setDropped(0);
      });
      savings.forEach((sv, i) => {
        timers.push(
          setTimeout(
            () => {
              const from = running;
              running -= sv.amount;
              setDropped(i + 1);
              tween(from, running, 520);
            },
            700 + i * 650,
          ),
        );
      });
    }
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
    };
  }, [est.total, worth, savings]);

  const shareUrl = () => `${location.origin}/pricing/?plan=${encodeAnswers(a)}`;
  const priced = est.lines.filter((l) => !l.free);
  const free = est.lines.filter((l) => l.free);
  const start = Math.round(est.total * 0.3);

  /** Keeps the plan for the contact form (and in this browser), so nothing is lost. */
  function keep() {
    try {
      localStorage.setItem(
        'cm-plan',
        JSON.stringify({
          id,
          title: `${est.plan} · ₹${inr(est.total)}`,
          summary: summarize(a, est, id, '', false),
          estimate: crmEstimate(a, est, id),
        }),
      );
    } catch {
      /* storage unavailable */
    }
  }

  function sendWhatsApp() {
    const who = name.trim().slice(0, 80);
    const fd = new FormData();
    fd.set('kind', 'callback');
    fd.set('form', 'estimate');
    fd.set('name', who);
    fd.set('service', 'website-development');
    fd.set('plan', summarize(a, est, id, who, false));
    fd.set('estimate', JSON.stringify(crmEstimate(a, est, id)));
    fd.set('source', `/pricing/ (${id})`);
    fd.set('ctx', visitContext());
    // Saved to the CRM in the background (keepalive survives opening WhatsApp).
    void fetch('/api/enquiry', {
      method: 'POST',
      body: fd,
      headers: { accept: 'application/json' },
      keepalive: true,
    }).catch(() => undefined);
    keep();
    window.open(whatsappHref(summarize(a, est, id, who, true)), '_blank', 'noopener');
    setSent(true);
  }

  return (
    <article className="plan" aria-labelledby="plan-title">
      <div className="plan__hero">
        <div className="plan__hero-top">
          <span className="plan__chip">
            {cat?.icon} {cat?.label ?? 'Your business'}
          </span>
          <span className="plan__chip plan__chip--id">
            {id} · valid till {validTill}
          </span>
        </div>
        <h3 id="plan-title">{est.plan}</h3>
        <p className="plan__meta">
          {a.size} {est.unit} · Ready in {est.delivery}
        </p>
        <p className="plan__worth">
          Value of everything included <s>₹{inr(worth)}</s>
        </p>
        <ul className="plan__drops" aria-label="Your savings">
          {savings.map((sv, i) => (
            <li key={sv.label} className={i < dropped ? 'is-in' : undefined}>
              <b>− ₹{inr(sv.amount)}</b> {sv.label}
            </li>
          ))}
        </ul>
        <div className="plan__amount-row">
          <span className="plan__pay-k">You pay</span>
          <span className="plan__amount" aria-live="off">
            ₹{inr(shown)}
          </span>
          <span className="sr-only">Final price ₹{inr(est.total)}</span>
          {est.quote ? <span className="plan__quote">+ quote for 1,000+ products</span> : null}
        </div>
        {dropped >= savings.length ? (
          <p className="plan__saved">🎉 You save ₹{inr(worth - est.total)}</p>
        ) : null}
        <div className="plan__badges">
          <span>✓ Final price</span>
          <span>✓ No GST added</span>
          <span>✓ No hidden charges</span>
        </div>
      </div>

      <div className="plan__platforms" role="radiogroup" aria-label="Choose your platform">
        {platforms.map((p) => {
          const on = est.platform === p.id;
          return (
            <button
              key={p.id}
              type="button"
              role="radio"
              aria-checked={on}
              className={`plan__platform${on ? ' is-on' : ''}${p.id === 'custom' ? ' is-best' : ''}`}
              onClick={() => setA((v) => ({ ...v, platform: p.id as PlatformId }))}
            >
              <span className="plan__platform-tag">{p.tag}</span>
              <b>{p.label}</b>
              <span className="plan__platform-year">
                <small>Year one total</small>
                <strong>₹{inr(est.total + p.firstYearCost)}</strong>
              </span>
              <span className={`plan__platform-cost${p.firstYearCost ? '' : ' is-zero'}`}>
                {p.firstYearCost
                  ? `incl. about ₹${inr(p.firstYearCost)} to ${p.id === 'wordpress' ? 'Hostinger' : 'Shopify'}`
                  : p.costNote}
              </span>
            </button>
          );
        })}
      </div>

      <label className={`plan__support${a.support ? ' is-on' : ''}`}>
        <input
          type="checkbox"
          checked={a.support}
          onChange={(e) => setA((v) => ({ ...v, support: e.target.checked }))}
        />
        <span className="plan__support-icon" aria-hidden="true">
          🎓
        </span>
        <span>
          <b>Entrepreneur, student or NGO?</b>
          <small>{a.support ? '✓ 10% OFF applied' : 'Tap for a genuine 10% OFF'}</small>
        </span>
        <span className="plan__support-pill" aria-hidden="true">
          10% OFF
        </span>
      </label>

      {priced.length > 1 ? (
        <ul className="plan__lines">
          {priced.map((l) => (
            <li key={l.label} className={l.amount < 0 ? 'is-off' : undefined}>
              <span>{l.label}</span>
              <b>
                {l.amount < 0 ? '− ' : ''}₹{inr(Math.abs(l.amount))}
              </b>
            </li>
          ))}
        </ul>
      ) : null}

      <div className="plan__block">
        <h4 className="plan__h">Everything included</h4>
        <ul className="plan__free">
          {free.map((l) => (
            <li key={l.label}>
              <span>{l.label}</span>
              <em>FREE</em>
            </li>
          ))}
        </ul>
      </div>

      <div className="plan__duo">
        <div className="plan__tile plan__tile--year">
          <span className="plan__tile-k">From year two</span>
          <strong>{est.platform === 'custom' ? '₹0' : 'Platform fee'}</strong>
          <span>
            {est.platform === 'custom'
              ? 'hosting & maintenance. Only your domain renewal, at the registrar’s price.'
              : est.yearTwo}
          </span>
        </div>
        <div className="plan__tile">
          <span className="plan__tile-k">How you pay</span>
          <div className="plan__pay">
            <div className="plan__pay-bar" aria-hidden="true">
              <i style={{ width: '30%' }} />
            </div>
            <div className="plan__pay-row">
              <span>
                <b>₹{inr(start)}</b> to start
              </span>
              <span>
                <b>₹{inr(est.total - start)}</b> when it’s live
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="plan__block">
        <h4 className="plan__h">Why CodeMindset</h4>
        <div className="why">
          {WHY.map((w) => (
            <div key={w.title} className="why__item">
              <span className="why__icon" aria-hidden="true">
                {w.icon}
              </span>
              <b>{w.title}</b>
              <small>{w.text}</small>
            </div>
          ))}
        </div>
      </div>

      <p className="plan__bonus">
        <span aria-hidden="true">🎁</span> Plus {Math.round(NEXT_SERVICE_OFF * 100)}% OFF your next
        service with us, within 12 months.
      </p>

      <div className="plan__cta">
        <div className="plan__cta-row">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name (optional)"
            autoComplete="name"
            aria-label="Your name (optional)"
            maxLength={80}
          />
          <button type="button" className="plan__wa" onClick={sendWhatsApp}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3z"
              />
            </svg>
            {sent ? 'Open WhatsApp again' : 'Send my plan on WhatsApp'}
          </button>
        </div>
        <p className="plan__cta-note">
          {sent
            ? '✓ Plan saved. WhatsApp opens with your full plan, just tap send.'
            : 'Opens WhatsApp with your full plan, ready to send. No forms.'}
        </p>
        <a
          className="plan__form-link"
          href={`/contact/?service=website-development&plan=${id}`}
          onClick={keep}
        >
          Prefer a form? Send this plan with the contact form →
        </a>
      </div>

      <div className="plan__tools">
        <button type="button" onClick={() => window.print()}>
          ⤓ Save as PDF
        </button>
        <button
          type="button"
          onClick={() => {
            void navigator.clipboard?.writeText(shareUrl()).then(() => setCopied(true));
          }}
        >
          {copied ? '✓ Link copied' : '🔗 Copy plan link'}
        </button>
        <button type="button" onClick={onEdit}>
          ✎ Edit answers
        </button>
      </div>
    </article>
  );
}
