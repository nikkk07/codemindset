import { DomainSearch } from './DomainSearch';
import { TrackLink } from './TrackLink';
import { priceMakerHref, type Prefill } from '@/lib/price-maker';

/**
 * The website-price call to action: curiosity first (a price waiting to be unlocked), effort removed
 * (60 seconds, no phone number) and value promised (free extras). No price is shown here on purpose.
 */
export function PriceBand({
  where,
  preset,
  prefill,
  title = 'What will your website cost?',
}: {
  where: string;
  preset?: string;
  prefill?: Prefill;
  title?: string;
}) {
  return (
    <section className="price-band" aria-label="See your website price">
      <div className="container">
        <div className="price-band__card">
          <div className="price-band__copy">
            <p className="price-band__eyebrow">
              <i aria-hidden="true" /> 60-second Price Maker
            </p>
            <h2>{title}</h2>
            <p>
              Five quick taps. See your exact price and the free extras you unlock. No phone number
              needed.
            </p>
            <ul className="price-band__chips">
              <li>⏱ 60 seconds</li>
              <li>🔒 No phone number</li>
              <li>🎁 Free extras</li>
              <li>✓ Final price</li>
            </ul>
            <div className="price-band__actions">
              <TrackLink
                where={`price-${where}`}
                href={priceMakerHref({ for: preset, prefill })}
                className="price-band__go"
              >
                See my price <span aria-hidden="true">→</span>
              </TrackLink>
              <TrackLink
                where={`domain-${where}`}
                href="/pricing/#domain-search"
                className="price-band__alt"
              >
                Is my name free?
              </TrackLink>
            </div>
          </div>
          <div className="price-band__tease" aria-hidden="true">
            <div className="tease">
              <span className="tease__k">Your website price</span>
              <span className="tease__v">₹ ••,•••</span>
              <span className="tease__lock">🔓 Unlock in 60 seconds</span>
              <div className="tease__rows">
                <span>
                  Domain & hosting <em>FREE</em>
                </span>
                <span>
                  Google & AI setup <em>FREE</em>
                </span>
                <span>
                  1 year of care <em>FREE</em>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** "Is your name free?": the live domain search, right on the page. */
export function DomainBand({ title = 'Is your business name still free?' }: { title?: string }) {
  return (
    <section className="domain-band" aria-label="Domain name search">
      <div className="container container--narrow">
        <p className="price-band__eyebrow price-band__eyebrow--dark">
          <i aria-hidden="true" /> Live domain search
        </p>
        <h2>{title}</h2>
        <p className="domain-band__lead">
          Type it now. Your first-year domain is free with your website, in your name.
        </p>
        <DomainSearch />
      </div>
    </section>
  );
}

/** The SEO, AEO & GEO plans call to action: no price shown, just the next small step. */
export function SearchPlanBand({ where }: { where: string }) {
  return (
    <section className="price-band" aria-label="See your SEO, AEO and GEO plan">
      <div className="container">
        <div className="price-band__card">
          <div className="price-band__copy">
            <p className="price-band__eyebrow">
              <i aria-hidden="true" /> 30-second plan finder
            </p>
            <h2>Get found on Google and recommended by AI.</h2>
            <p>
              Four quick taps. See the plan that fits your business, with a free check of where you
              stand today.
            </p>
            <ul className="price-band__chips">
              <li>⏱ 30 seconds</li>
              <li>🔎 Free visibility check</li>
              <li>📊 Real monthly report</li>
            </ul>
            <div className="price-band__actions">
              <TrackLink
                where={`search-plans-${where}`}
                href="/pricing/seo-aeo-geo/#search-plans"
                className="price-band__go"
              >
                Find my plan <span aria-hidden="true">→</span>
              </TrackLink>
            </div>
          </div>
          <div className="price-band__tease" aria-hidden="true">
            <div className="tease">
              <span className="tease__k">Where you show up</span>
              <div className="tease__rows">
                <span>
                  Google Search <em>✓</em>
                </span>
                <span>
                  ChatGPT <em>✓</em>
                </span>
                <span>
                  Gemini &amp; Perplexity <em>✓</em>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

const HUB_PRICE: Record<
  string,
  { href: string; eyebrow: string; title: string; text: string; cta: string; chips: string[] }
> = {
  'ai-chatbots-automation': {
    href: '/pricing/ai-chatbot/',
    eyebrow: 'AI chatbot · one fixed price',
    title: 'An AI assistant for your website or app.',
    text: 'Answers 24×7, guides visitors and sends enquiries to your WhatsApp. See the price and start in three taps.',
    cta: 'See the price',
    chips: ['💬 English, Hindi, Hinglish', '📝 Collects enquiries', '🎁 Free with our websites'],
  },
  'mobile-app-development': {
    href: '/pricing/app/',
    eyebrow: 'App Cost Calculator',
    title: 'What will your app cost?',
    text: 'Plan it in four taps. Get a fixed written quote on WhatsApp, made for exactly your app.',
    cta: 'Plan my app',
    chips: ['⏱ 20 seconds', '📄 Fixed written quote', '👑 Code in your name'],
  },
  'crm-whatsapp-integration': {
    href: '/pricing/crm/',
    eyebrow: 'CRM Cost Calculator',
    title: 'What will your CRM cost?',
    text: 'Plan it in four taps. Get a fixed written quote on WhatsApp, built around how you work.',
    cta: 'Plan my CRM',
    chips: ['⏱ 20 seconds', '📄 Fixed written quote', '👑 Data in your name'],
  },
};
HUB_PRICE['custom-software'] = HUB_PRICE['crm-whatsapp-integration'] as (typeof HUB_PRICE)[string];

export const hubPriceHref = (hub: string) => HUB_PRICE[hub]?.href;

/** The price or quote call to action for the chatbot, app and CRM hubs. */
export function HubPriceBand({ hub }: { hub: string }) {
  const b = HUB_PRICE[hub];
  if (!b) return null;
  return (
    <section className="price-band" aria-label={b.title}>
      <div className="container">
        <div className="price-band__card price-band__card--solo">
          <div className="price-band__copy">
            <p className="price-band__eyebrow">
              <i aria-hidden="true" /> {b.eyebrow}
            </p>
            <h2>{b.title}</h2>
            <p>{b.text}</p>
            <ul className="price-band__chips">
              {b.chips.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
            <div className="price-band__actions">
              <TrackLink where={`hubprice-${hub}`} href={b.href} className="price-band__go">
                {b.cta} <span aria-hidden="true">→</span>
              </TrackLink>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
