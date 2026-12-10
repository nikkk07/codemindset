'use client';

import { useMemo, useState } from 'react';
import {
  addOns,
  carePlans,
  GST_RATE,
  inr,
  packages,
  paymentPlan,
  withGst,
} from '@/content/pricing';
import { quoteHref, whatsappHref } from '@/lib/contact';

/** Pick a package, extra pages and add-ons: see the total, the payment split and year two. */
export function CostCalculator() {
  const [pkgId, setPkgId] = useState('business');
  const [extraPages, setExtraPages] = useState(0);
  const [picked, setPicked] = useState<string[]>([]);
  const pkg = packages.find((p) => p.id === pkgId) ?? packages[1]!;
  const care = carePlans.find((c) => c.id === pkg.care) ?? carePlans[0]!;
  const pageAddOn = addOns.find((a) => a.id === 'page')!;
  const extras = addOns.filter((a) => a.id !== 'page');

  const { subtotal, lines } = useMemo(() => {
    const l: { name: string; amount: number }[] = [{ name: pkg.name, amount: pkg.price }];
    if (extraPages > 0)
      l.push({
        name: `${extraPages} extra page${extraPages > 1 ? 's' : ''}`,
        amount: extraPages * pageAddOn.price,
      });
    for (const id of picked) {
      const a = extras.find((x) => x.id === id);
      if (!a) continue;
      const qty = a.unit === 'per page' ? Math.max(1, pkg.includedPages + extraPages) : 1;
      l.push({ name: qty > 1 ? `${a.name} × ${qty}` : a.name, amount: a.price * qty });
    }
    return { lines: l, subtotal: l.reduce((s, x) => s + x.amount, 0) };
  }, [pkg, extraPages, picked, extras, pageAddOn.price]);

  const gst = Math.round(subtotal * GST_RATE);
  const toggle = (id: string) =>
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const summary = `Hi CodeMindset, I used your price calculator: ${lines
    .map((l) => l.name)
    .join(', ')}. Estimate ₹${inr(subtotal)} + GST. Please send a written quote.`;

  return (
    <div className="calc" id="calculator">
      <div className="calc__form">
        <fieldset>
          <legend>1. What do you need?</legend>
          <div className="calc__pkgs" role="radiogroup">
            {packages.map((p) => (
              <button
                key={p.id}
                type="button"
                role="radio"
                aria-checked={p.id === pkgId}
                className={`calc__pkg${p.id === pkgId ? ' is-on' : ''}`}
                onClick={() => setPkgId(p.id)}
              >
                <strong>{p.name}</strong>
                <span>
                  ₹{inr(p.price)}
                  {p.from ? '+' : ''}
                </span>
              </button>
            ))}
          </div>
        </fieldset>

        {pkg.includedPages > 0 ? (
          <fieldset>
            <legend>
              2. Extra pages <small>({pkg.pages.toLowerCase()} included)</small>
            </legend>
            <div className="calc__range">
              <input
                type="range"
                min={0}
                max={30}
                value={extraPages}
                onChange={(e) => setExtraPages(Number(e.target.value))}
                aria-label="Extra pages"
              />
              <output>
                +{extraPages} · ₹{inr(extraPages * pageAddOn.price)}
              </output>
            </div>
          </fieldset>
        ) : null}

        <fieldset>
          <legend>{pkg.includedPages > 0 ? '3' : '2'}. Add anything else (optional)</legend>
          <div className="calc__addons">
            {extras.map((a) => (
              <label key={a.id} className={picked.includes(a.id) ? 'is-on' : undefined}>
                <input
                  type="checkbox"
                  checked={picked.includes(a.id)}
                  onChange={() => toggle(a.id)}
                />
                <span>{a.name}</span>
                <em>
                  ₹{inr(a.price)}
                  {a.unit ? ` ${a.unit}` : ''}
                </em>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <aside className="calc__total" aria-live="polite">
        <p className="calc__label">Your estimate</p>
        <p className="calc__big">
          ₹{inr(subtotal)}
          {pkg.from ? '+' : ''} <small>+ GST</small>
        </p>
        <p className="calc__gst">
          ₹{inr(subtotal + gst)} including 18% GST (₹{inr(gst)})
        </p>
        <ul className="calc__lines">
          {lines.map((l) => (
            <li key={l.name}>
              <span>{l.name}</span>
              <span>₹{inr(l.amount)}</span>
            </li>
          ))}
          <li className="calc__free">
            <span>Domain, hosting & SSL (year 1)</span>
            <span>Included</span>
          </li>
          <li className="calc__free">
            <span>1 year of support + changes</span>
            <span>Included</span>
          </li>
        </ul>

        <p className="calc__label">Pay in three parts</p>
        <div className="calc__split" role="img" aria-label="Payment split 40%, 40%, 20%">
          {paymentPlan.map((s) => (
            <span key={s.when} style={{ flexBasis: `${s.pct}%` }}>
              <b>₹{inr(Math.round((subtotal * s.pct) / 100))}</b>
              <i>{s.when}</i>
            </span>
          ))}
        </div>

        <p className="calc__year2">
          From year two: <strong>{care.name}</strong> at ₹{inr(care.price)}/year (₹
          {inr(withGst(care.price))} with GST), same price every year.
        </p>

        <div className="calc__cta">
          <a
            className="btn btn--primary"
            href={whatsappHref(summary)}
            target="_blank"
            rel="noopener"
          >
            Get this as a written quote
          </a>
          <a className="btn btn--ghost" href={quoteHref('website-development')}>
            Send details instead
          </a>
        </div>
        <p className="calc__note">
          An estimate for the scope on each package. Your written quote is fixed before work starts.
        </p>
      </aside>
    </div>
  );
}
