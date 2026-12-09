import Image from 'next/image';

/**
 * Product shots built in code: crisp at any size, no image downloads beyond one real screenshot,
 * and every number-free so nothing is invented. Each is an illustration and says so to screen
 * readers; the visible copy around them explains what they show.
 */

/** A laptop showing a real, public project screenshot. */
export function Laptop({ src, label }: { src: string; label: string }) {
  return (
    <figure className="ap-laptop" aria-label={label}>
      <div className="ap-laptop__lid">
        <span className="ap-laptop__cam" aria-hidden="true" />
        <div className="ap-laptop__screen">
          <Image
            src={src}
            alt=""
            width={1200}
            height={750}
            sizes="(min-width: 1024px) 760px, 92vw"
            priority={false}
          />
        </div>
      </div>
      <div className="ap-laptop__base" aria-hidden="true" />
    </figure>
  );
}

/** A CRM pipeline: every lead from website, WhatsApp and calls in one place. */
export function CrmBoard() {
  const cols: { title: string; cards: { name: string; src: string }[] }[] = [
    {
      title: 'New enquiry',
      cards: [
        { name: 'Website form', src: 'Website' },
        { name: 'WhatsApp message', src: 'WhatsApp' },
      ],
    },
    { title: 'Quote sent', cards: [{ name: 'Missed call, called back', src: 'Call' }] },
    { title: 'Won', cards: [{ name: 'Booked and paid', src: 'WhatsApp' }] },
  ];
  return (
    <figure
      className="ap-crm"
      aria-label="Illustration: a CRM pipeline collecting leads from website, WhatsApp and calls"
    >
      <div className="ap-crm__bar" aria-hidden="true">
        <span />
        <span />
        <span />
        <strong>Leads</strong>
      </div>
      <div className="ap-crm__cols" aria-hidden="true">
        {cols.map((c) => (
          <div key={c.title} className="ap-crm__col">
            <p>{c.title}</p>
            {c.cards.map((k) => (
              <div key={k.name} className="ap-crm__card">
                <strong>{k.name}</strong>
                <span data-src={k.src}>{k.src}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </figure>
  );
}

/** Two phones: a booking app, home and confirmation screens. */
export function AppPair() {
  return (
    <figure
      className="ap-apps"
      aria-label="Illustration: a mobile booking app on Android and iPhone"
    >
      <div className="ap-mini-phone dev dev--iphone" aria-hidden="true">
        <i className="dev__keys" aria-hidden="true" />
        <div className="ap-mini-phone__screen dev__screen">
          <p className="ap-mini-phone__title">Book a slot</p>
          <div className="ap-mini-phone__chips">
            <span>Today</span>
            <span className="on">Tomorrow</span>
            <span>Sat</span>
          </div>
          <div className="ap-mini-phone__slots">
            <span>10:00</span>
            <span className="on">11:30</span>
            <span>16:00</span>
            <span>18:30</span>
          </div>
          <span className="ap-mini-phone__btn">Confirm booking</span>
        </div>
      </div>
      <div className="ap-mini-phone ap-mini-phone--back dev dev--galaxy" aria-hidden="true">
        <i className="dev__keys" aria-hidden="true" />
        <div className="ap-mini-phone__screen dev__screen">
          <div className="ap-mini-phone__tick">✓</div>
          <p className="ap-mini-phone__title">You’re booked</p>
          <p className="ap-mini-phone__line">Reminder on the day</p>
          <span className="ap-mini-phone__btn ap-mini-phone__btn--ghost">Add to calendar</span>
        </div>
      </div>
    </figure>
  );
}

/** A search page and an AI answer, both pointing to the business's own site. */
export function SearchAnswer() {
  return (
    <figure
      className="ap-search"
      aria-label="Illustration: a business appearing in search results and in an AI assistant's answer"
    >
      <div className="ap-search__box" aria-hidden="true">
        <span className="ap-search__q">best physiotherapy clinic near me</span>
      </div>
      <div className="ap-search__ai" aria-hidden="true">
        <p className="ap-search__label">AI answer</p>
        <p>Here are well-reviewed clinics close to you, with timings and booking links…</p>
        <span className="ap-search__src">Source: yourclinic.in</span>
      </div>
      <div className="ap-search__result" aria-hidden="true">
        <span>yourclinic.in</span>
        <strong>Your Clinic · Physiotherapy in your area</strong>
        <em>Open today · Book online · WhatsApp</em>
      </div>
    </figure>
  );
}
