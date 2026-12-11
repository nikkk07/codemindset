import Image from 'next/image';
import { BookedScreen, BookingScreen } from './BookingScreens';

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
  const cols: {
    title: string;
    cards: { name: string; src: string; who: string; when: string }[];
  }[] = [
    {
      title: 'New enquiry',
      cards: [
        { name: 'Website form', src: 'Website', who: 'A', when: 'Just now' },
        { name: 'WhatsApp message', src: 'WhatsApp', who: 'R', when: 'Today' },
      ],
    },
    {
      title: 'Quote sent',
      cards: [{ name: 'Missed call, called back', src: 'Call', who: 'S', when: 'Today' }],
    },
    {
      title: 'Won',
      cards: [{ name: 'Booked and paid', src: 'WhatsApp', who: 'M', when: 'Yesterday' }],
    },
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
        <em className="ap-crm__search">Search leads</em>
        <b className="ap-crm__new">+ New</b>
      </div>
      <div className="ap-crm__cols" aria-hidden="true">
        {cols.map((c) => (
          <div key={c.title} className="ap-crm__col">
            <p>{c.title}</p>
            {c.cards.map((k) => (
              <div key={k.name} className="ap-crm__card">
                <strong>{k.name}</strong>
                <span data-src={k.src}>{k.src}</span>
                <small className="ap-crm__meta">
                  <i className="ap-crm__who">{k.who}</i>
                  {k.when}
                </small>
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
        <div className="dev__screen app-screen">
          <BookingScreen slot="11:30" />
        </div>
      </div>
      <div className="ap-mini-phone ap-mini-phone--back dev dev--galaxy" aria-hidden="true">
        <i className="dev__keys" aria-hidden="true" />
        <div className="dev__screen app-screen">
          <BookedScreen slot="11:30" os="android" />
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
