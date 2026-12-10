'use client';

import { categories } from '@/content/pricing';
import type { Answers, Estimate } from '@/lib/price-maker';

/**
 * The website taking shape while the visitor answers: each choice adds its part to the preview,
 * so they can see what they are building.
 */
export function SitePreview({ a, est, step }: { a: Answers; est: Estimate; step: number }) {
  const cat = categories.find((c) => c.id === a.cat);
  const has = (g: string) => a.goals.includes(g as never);
  const pu = (p: string) => a.powerUps.includes(p);
  const name = (cat ? cat.label.split(/ or |,/)[0] : '') || 'Your brand';
  const tabs =
    est.unit === 'products'
      ? ['Home', 'Shop', 'About', 'Contact']
      : ['Home', 'About', 'Services', 'Gallery', 'Blog', 'Contact'].slice(
          0,
          Math.max(1, Math.min(6, a.size)),
        );
  const extra = est.unit === 'pages' && a.size > 6 ? a.size - 6 : 0;

  return (
    <div className="pv" aria-label="Live preview of your website" role="img">
      <div className="pv__chrome">
        <span className="pv__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="pv__url">
          🔒 {cat ? `your${cat.id.replace(/-/g, '')}` : 'yourbrand'}.{est.domainTld}
        </span>
      </div>
      <div className="pv__page">
        <div className="pv__nav">
          <span className="pv__logo">
            <i>{pu('logo') ? (cat?.icon ?? '✦') : '✦'}</i>
            {name}
          </span>
          <span className="pv__tabs">
            {step >= 4 ? (
              <>
                {tabs.map((t) => (
                  <em key={t}>{t}</em>
                ))}
                {extra ? <em>+{extra}</em> : null}
              </>
            ) : (
              <>
                <em />
                <em />
                <em />
              </>
            )}
          </span>
          {pu('languages') && step >= 5 ? <span className="pv__lang">EN | हिं</span> : null}
        </div>

        <div className={`pv__hero${cat ? ' is-on' : ''}`}>
          <b>{cat ? `The ${name.toLowerCase()} people trust` : 'Your business, online'}</b>
          <span>
            {cat ? cat.insight.split('.')[0] : 'Answer a few questions to see it take shape.'}
          </span>
          <span className="pv__ctas">
            {has('calls') ? <i className="pv__btn pv__btn--wa">WhatsApp</i> : null}
            {has('calls') ? <i className="pv__btn">Call</i> : null}
            {has('bookings') ? <i className="pv__btn pv__btn--main">Book now</i> : null}
            {has('sell') ? <i className="pv__btn pv__btn--main">Shop now</i> : null}
          </span>
        </div>

        <div className="pv__blocks">
          {has('sell') ? (
            <div className="pv__block pv__shop">
              {[0, 1, 2].map((i) => (
                <span key={i}>
                  <i />₹<b />
                </span>
              ))}
            </div>
          ) : null}
          {has('showcase') ? (
            <div className="pv__block pv__gallery">
              <span />
              <span />
              <span />
              <b>★★★★★</b>
            </div>
          ) : null}
          {has('bookings') ? (
            <div className="pv__block pv__cal">
              {Array.from({ length: 14 }, (_, i) => (
                <i key={i} className={i === 9 ? 'is-on' : undefined} />
              ))}
            </div>
          ) : null}
          {has('payments') || (has('sell') && step >= 2) ? (
            <div className="pv__block pv__pay">
              <span className="pv__qr" />
              UPI · Cards
            </div>
          ) : null}
          {has('blog') ? (
            <div className="pv__block pv__blog">
              <i />
              <i />
              <i />
            </div>
          ) : null}
        </div>

        {step >= 3 ? (
          <div className="pv__found">
            {a.reach === 'city'
              ? '📍 Top of “near me” searches'
              : a.reach === 'india'
                ? '🇮🇳 Found across India'
                : '🌍 Found worldwide'}
            {pu('visibility') && step >= 5 ? ' · ✦ AI-ready' : ''}
          </div>
        ) : null}

        {pu('ai') && step >= 5 ? (
          <div className="pv__chat">
            <span>Hi! How can I help you today?</span>
            <i>AI</i>
          </div>
        ) : null}
      </div>
      <div className="pv__caption">
        {step >= 7
          ? 'Your website, ready to lead your market'
          : 'Live preview · builds as you answer'}
      </div>
    </div>
  );
}
