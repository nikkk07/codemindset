import Link from 'next/link';
import { CTABand, FAQSection, SectionHead, Steps } from '@/components/ui/Blocks';
import { PageHero } from '@/components/ui/PageHero';
import { corePages } from '@/content/pages';
import { regions } from '@/content/regions';
import { hubs } from '@/content/services';
import { buildMetadata } from '@/lib/seo';
import { getRegion } from '@/lib/visibility';

const page = corePages.india;
export const metadata = buildMetadata(page);

/** What changes when the customers are in India. Each links to the service that does it. */
const india = [
  {
    title: 'Paid the Indian way',
    text: 'UPI, cards, wallets, net banking and cash-on-delivery rules, through Indian payment gateways, with automatic receipts.',
    href: '/services/crm-whatsapp-integration/payment-gateway-integration/',
  },
  {
    title: 'WhatsApp first',
    text: 'Enquiries, replies, reminders and order updates on WhatsApp, where your customers already are.',
    href: '/services/crm-whatsapp-integration/whatsapp-business-api/',
  },
  {
    title: 'Fast on everyday phones',
    text: 'Built to open quickly on budget Android phones and patchy mobile data, not just on office Wi-Fi.',
    href: '/services/seo-services/website-speed/',
  },
  {
    title: 'Found in your own city',
    text: 'Google Business Profile, Maps and local search, so nearby customers find you before a competitor.',
    href: '/services/seo-services/local-seo/',
  },
  {
    title: 'Hindi or English',
    text: 'Talk to us in either. Chatbots can reply to your customers in Hindi, Hinglish or English.',
    href: '/services/ai-chatbots-automation/whatsapp-chatbots/',
  },
  {
    title: 'Clear paperwork',
    text: 'A fixed written quote before work starts. At the end, the code, domain and accounts are yours.',
    href: '/how-we-work/',
  },
];

const faqs = [
  {
    question: 'Do you work with businesses outside Delhi?',
    answer:
      'Yes. We work with businesses in every state and union territory. Calls, WhatsApp, video meetings and shared preview links mean distance makes no difference to the work.',
  },
  {
    question: 'Do we need to meet in person?',
    answer:
      'No. Most projects run fully online: a call to understand what you need, a written quote, regular previews you can open on your phone, then launch and handover.',
  },
  {
    question: 'Can my customers pay by UPI on my website or app?',
    answer:
      'Yes. We connect Indian payment gateways that accept UPI, cards, wallets and net banking. The gateway charges its own small fee per payment.',
  },
  {
    question: 'Can we talk in Hindi?',
    answer: 'Yes. You can call, WhatsApp or meet with us in Hindi or English.',
  },
  {
    question: 'Will my website show up when people in my city search?',
    answer:
      'We set up local SEO and your Google Business Profile so you can appear for searches in your area. Rankings depend on competition and reviews, so no one can honestly guarantee a position.',
  },
];

const remote = [
  { title: 'Talk', text: 'Call, WhatsApp or video, whatever suits you.' },
  { title: 'See progress', text: 'Shared preview links so you can review from anywhere.' },
  { title: 'Launch', text: 'We go live and hand everything over, wherever you are.' },
];

export default function IndiaPage() {
  const states = regions.filter((r) => r.type === 'state');
  const uts = regions.filter((r) => r.type === 'union-territory');
  const item = (slug: string, name: string) =>
    getRegion(slug) ? (
      <Link href={`/india/${slug}/`}>
        {name} <small>→</small>
      </Link>
    ) : (
      <span>{name}</span>
    );
  return (
    <>
      <PageHero
        crumbs={[{ name: 'Across India', path: page.path }]}
        eyebrow="Across India"
        title="An Indian company,"
        accent="delivering in every state."
        lead="CodeMindset is an Indian IT services company. We build websites, apps, automation and software for businesses in all 28 states and 8 union territories, in big cities and small towns alike."
      />
      <section className="section" aria-labelledby="remote-title">
        <div className="container">
          <SectionHead
            eyebrow="How it works"
            title="Wherever you are, it works the same way"
            id="remote-title"
          />
          <Steps items={remote} />
        </div>
      </section>
      <section className="section section--tint" aria-labelledby="india-title">
        <div className="container">
          <SectionHead
            eyebrow="Made for India"
            title="Built for how Indian customers buy"
            lead="The same quality everywhere, with the details that matter here."
            id="india-title"
          />
          <div className="grid" style={{ '--min': '340px' } as React.CSSProperties}>
            {india.map((i) => (
              <Link key={i.title} href={i.href} className="card">
                <span className="card__title">{i.title}</span>
                <span className="card__text">{i.text}</span>
                <span className="card__more">Learn more →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="section" aria-labelledby="build-title">
        <div className="container">
          <SectionHead
            eyebrow="What we build"
            title="One team for everything online"
            id="build-title"
          />
          <div className="grid" style={{ '--min': '260px' } as React.CSSProperties}>
            {hubs.map((h) => (
              <Link key={h.slug} href={`/services/${h.slug}/`} className="card">
                <span className="card__title">{h.title}</span>
                <span className="card__text">{h.blurb}</span>
                <span className="card__more">See {h.title.toLowerCase()} →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="section section--tint" aria-labelledby="states-title">
        <div className="container">
          <SectionHead eyebrow="States" title="28 states" id="states-title" />
          <ul className="regions">
            {states.map((r) => (
              <li key={r.slug}>{item(r.slug, r.name)}</li>
            ))}
          </ul>
          <div style={{ height: 40 }} />
          <SectionHead eyebrow="Union territories" title="8 union territories" />
          <ul className="regions">
            {uts.map((r) => (
              <li key={r.slug}>{item(r.slug, r.name)}</li>
            ))}
          </ul>
        </div>
      </section>
      <FAQSection title="Questions from businesses across India" items={faqs} where="india" />
      <CTABand title="Wherever you are in India, let’s talk." where="india" />
    </>
  );
}
