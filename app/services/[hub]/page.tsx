import Link from 'next/link';
import { notFound } from 'next/navigation';
import { GuideBlock } from '@/components/services/GuideBlock';
import { GuideCard } from '@/components/guides/GuideCard';
import { FinalCta } from '@/components/contact/FinalCta';
import { notIncluded } from '@/content/not-included';
import { FAQSection, SectionHead } from '@/components/ui/Blocks';
import {
  DomainBand,
  HubPriceBand,
  hubPriceHref,
  PriceBand,
  SearchPlanBand,
} from '@/components/pricing/PriceBand';
import { TrackLink } from '@/components/pricing/TrackLink';
import { priceMakerHref } from '@/lib/price-maker';
import { HubDemo } from '@/components/services/HubDemo';
import { SkipHook } from '@/components/ui/SkipHook';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { ContactLink } from '@/components/ui/ContactLink';
import { ChatIcon, CheckIcon } from '@/components/ui/Icons';
import { JsonLd } from '@/components/ui/JsonLd';
import { ProjectCard } from '@/components/work/ProjectCard';
import { steps } from '@/content/home';
import type { SubService } from '@/content/types';
import { quoteHref, whatsappHref } from '@/lib/contact';
import { buildMetadata, graph, serviceJsonLd } from '@/lib/seo';
import {
  getHub,
  getIndustry,
  getVisibleHubs,
  getVisibleProjects,
  getVisibleSubs,
  guidesForHub,
  hubHref,
  isGuideVisible,
  resolveRef,
  subHref,
} from '@/lib/visibility';

export const dynamicParams = false;

export function generateStaticParams() {
  return getVisibleHubs().map((h) => ({ hub: h.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ hub: string }> }) {
  const hub = getHub((await params).hub);
  if (!hub) return {};
  return buildMetadata({
    title: hub.seo.title,
    description: hub.seo.description,
    path: hubHref(hub.slug),
    review: hub.review,
  });
}

/** Lower-case a title for mid-sentence use, keeping acronyms such as AI, CRM and SEO. */
const lower = (t: string) => (/^[A-Z]{2}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1));

/** The question each page answers first, Yes first (AEO). */
const QUESTION: Record<string, string> = {
  'website-development': 'Can you build a website for my business?',
  'mobile-app-development': 'Can you build a mobile app for my business?',
  'ai-chatbots-automation': 'Can you build an AI chatbot for my business?',
  'crm-whatsapp-integration': 'Can you connect my WhatsApp, website and CRM?',
  'custom-software': 'Can you build custom software for my business?',
  'seo-services': 'Can you get my business found on Google and AI?',
  'technical-assessment': 'Can you help if I’m not sure what I need?',
  'ai-engineering': 'Can you build AI agents and assistants for my business?',
};

function Offer({ hub, s, i }: { hub: string; s: SubService; i: number }) {
  const href = s.page ? subHref(hub, s.slug) : null;
  const body = (
    <>
      <span className="sv-offer__n" aria-hidden="true">
        {String(i + 1).padStart(2, '0')}
      </span>
      <h3>{s.name}</h3>
      <p>{s.plain}</p>
      <p className="sv-offer__best">Best for: {s.best}</p>
      {href ? <em className="sv-offer__more">Learn more ›</em> : null}
    </>
  );
  return (
    <li className="sv-offer" id={s.slug}>
      {href ? <Link href={href}>{body}</Link> : <div>{body}</div>}
    </li>
  );
}

export default async function HubPage({ params }: { params: Promise<{ hub: string }> }) {
  const hub = getHub((await params).hub);
  if (!hub) notFound();
  const web = hub.slug === 'website-development';
  const priceHref = hubPriceHref(hub.slug);

  const subs = getVisibleSubs(hub);
  const types = subs.filter((s) => s.kind === 'type');
  const platforms = subs.filter((s) => s.kind === 'platform');
  const guide = isGuideVisible(hub);
  const related = hub.related.map((r) => resolveRef(r)).filter((x) => x !== null);
  const industries = hub.industries.map((s) => getIndustry(s)).filter((x) => x !== undefined);
  const work = getVisibleProjects()
    .filter((p) => p.services.some((r) => r === hub.slug || r.startsWith(`${hub.slug}/`)))
    .slice(0, 2);
  const path = hubHref(hub.slug);
  const guides = guidesForHub(hub.slug);
  const question = QUESTION[hub.slug] ?? `Can you help with ${lower(hub.title)}?`;
  const excluded = notIncluded[hub.slug];

  const sections = [
    types.length > 0 ? { id: 'offer', label: 'What we offer' } : null,
    work.length > 0 ? { id: 'work', label: 'Work' } : null,
    { id: 'process', label: 'How it works' },
    { id: 'included', label: 'Included' },
    hub.faqs.length > 0 ? { id: 'faq', label: 'FAQs' } : null,
  ].filter((x) => x !== null);

  return (
    <div className="sv">
      <section className="sv-hero" aria-labelledby="hub-title">
        <div className="container">
          <Breadcrumbs
            items={[
              { name: 'Services', path: '/services/' },
              { name: hub.title, path },
            ]}
          />
          <div className="sv-hero__grid">
            <div className="sv-hero__copy">
              <p className="ap-eyebrow">{hub.eyebrow}</p>
              <h1 id="hub-title">
                {hub.h1} <span className="ap-grad">{hub.h1Accent}</span>
              </h1>
              {/* The direct answer, Yes first: what search engines and AI assistants quote */}
              <div className="sv-answer">
                <p className="sv-answer__q">{question}</p>
                <p className="sv-answer__a">
                  <strong>Yes.</strong> {hub.answer}
                </p>
              </div>
              <div className="ap-pills">
                {web ? (
                  <TrackLink
                    where="hub-hero"
                    href={priceMakerHref()}
                    className="ap-pill ap-pill--fill ap-pill--lg"
                  >
                    See your price in 60 seconds →
                  </TrackLink>
                ) : priceHref ? (
                  <TrackLink
                    where="hub-hero"
                    href={priceHref}
                    className="ap-pill ap-pill--fill ap-pill--lg"
                  >
                    {hub.slug === 'ai-chatbots-automation'
                      ? 'See the chatbot price →'
                      : 'Plan it in four taps →'}
                  </TrackLink>
                ) : (
                  <Link href={quoteHref(hub.slug)} className="ap-pill ap-pill--fill ap-pill--lg">
                    {hub.cta}
                  </Link>
                )}
                <ContactLink
                  kind="whatsapp"
                  where={`hub-${hub.slug}`}
                  href={whatsappHref(hub.whatsapp)}
                  className="ap-pill ap-pill--line ap-pill--lg"
                >
                  <ChatIcon /> WhatsApp us
                </ContactLink>
              </div>
            </div>
            <div className="sv-hero__demo">
              <HubDemo slug={hub.slug} />
            </div>
          </div>
        </div>
      </section>

      {/* Sticky in-page navigation with the quote always one tap away */}
      <nav className="sv-nav" aria-label={`${hub.title} sections`}>
        <div className="container sv-nav__inner">
          <strong className="sv-nav__title">{hub.title}</strong>
          <ul>
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>{s.label}</a>
              </li>
            ))}
          </ul>
          <Link
            href={web ? priceMakerHref() : quoteHref(hub.slug)}
            className="ap-pill ap-pill--fill sv-nav__cta"
          >
            {web ? 'My price' : 'Get a quote'}
          </Link>
        </div>
      </nav>

      {/* Key facts, one glance: easy to scan, easy for search engines and AI to quote */}
      <section className="sv-section" aria-label={`${hub.title} at a glance`}>
        <div className="container">
          <dl className="sv-glance">
            {types.length > 0 ? (
              <div>
                <dt>What we build</dt>
                <dd>
                  {types
                    .slice(0, 4)
                    .map((t) => t.name)
                    .join(', ')}
                </dd>
              </div>
            ) : null}
            {platforms.length > 0 ? (
              <div>
                <dt>Built with</dt>
                <dd>
                  {platforms
                    .slice(0, 4)
                    .map((t) => t.name)
                    .join(', ')}
                </dd>
              </div>
            ) : null}
            <div>
              <dt>Price</dt>
              <dd>Fixed, written quote before work starts</dd>
            </div>
            <div>
              <dt>Ownership</dt>
              <dd>Code, domain and logins in your name</dd>
            </div>
            <div>
              <dt>Quality</dt>
              <dd>Security-tested before delivery, maintained after</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* In plain words: why it matters */}
      <section className="sv-section sv-section--grey" aria-labelledby="simple-title">
        <div className="container">
          <div className="ap-head">
            <p className="ap-eyebrow">In plain words</p>
            <h2 id="simple-title">{hub.simple.title}</h2>
          </div>
          <ol className="sv-why">
            {hub.simple.steps.map((s, i) => (
              <li key={s.title}>
                <span className="sv-why__n" aria-hidden="true">
                  {i + 1}
                </span>
                <strong>{s.title}</strong>
                <span>{s.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {types.length > 0 ? (
        <section className="sv-section" id="offer" aria-labelledby="types-title">
          <div className="container">
            <div className="ap-head">
              <p className="ap-eyebrow">What we offer</p>
              <h2 id="types-title">{`What ${lower(hub.title)} services do you offer?`}</h2>
            </div>
            <ul className="sv-offers" aria-label="Services we offer">
              {types.map((s, i) => (
                <Offer key={s.slug} hub={hub.slug} s={s} i={i} />
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {platforms.length > 0 ? (
        <section className="sv-section sv-section--tight" aria-labelledby="platforms-title">
          <div className="container">
            <div className="ap-head">
              <p className="ap-eyebrow">For the technically curious</p>
              <h2 id="platforms-title">{hub.platformsLabel}</h2>
              <p>Don’t know these names? Tell us your goal and we’ll choose.</p>
            </div>
            <ul className="sv-offers sv-offers--small" aria-label={hub.platformsLabel}>
              {platforms.map((s, i) => (
                <Offer key={s.slug} hub={hub.slug} s={s} i={i} />
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {work.length > 0 ? (
        <section className="sv-section sv-section--grey" id="work" aria-labelledby="work-title">
          <div className="container">
            <div className="ap-head">
              <p className="ap-eyebrow">Our work</p>
              <h2 id="work-title">Live projects like this.</h2>
              <Link href="/work/" className="ap-link">
                See all work ›
              </Link>
            </div>
            <div className="case-grid">
              {work.map((p) => (
                <ProjectCard key={p.slug} p={p} detailed />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* How it works: a timeline that fills as you scroll */}
      <section className="ap-process" id="process" aria-labelledby="steps-title">
        <div className="container ap-process__grid">
          <div className="ap-process__sticky">
            <p className="ap-eyebrow">How it works</p>
            <h2 id="steps-title">How does it work?</h2>
            <Link href="/how-we-work/" className="ap-link">
              How we work ›
            </Link>
          </div>
          <ol className="ap-steps sv-timeline">
            {steps.map((s, i) => (
              <li key={s.title}>
                <span className="ap-steps__n" aria-hidden="true">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <strong>{s.title}</strong>
                <span>{s.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Included and not included, side by side: no surprises in the quote */}
      <section className="sv-section" id="included" aria-labelledby="includes-title">
        <div className="container">
          <div className="ap-head">
            <p className="ap-eyebrow">No surprises</p>
            <h2 id="includes-title">What’s included?</h2>
          </div>
          <div className={`sv-incl${excluded ? '' : ' sv-incl--one'}`}>
            <div className="sv-incl__yes">
              <p className="sv-incl__label">Included in your quote</p>
              <ul>
                {hub.includes.map((i) => (
                  <li key={i.title}>
                    <CheckIcon />
                    <span>
                      <strong>{i.title}</strong> {i.text}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            {excluded ? (
              <div className="sv-incl__no">
                <p className="sv-incl__label">What’s not included?</p>
                <p>Third-party costs, paid to the provider. We list each one in your quote.</p>
                <ul>
                  {excluded.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {guide ? <GuideBlock hub={hub} showGuideLink /> : null}

      <section className="sv-section sv-section--tight">
        <div className="container">
          <SkipHook
            title={`Skip the research. We’ll handle your ${lower(hub.title)} for you.`}
            text="Tell us what you need in a few lines. You get a quick reply, a fixed written quote, and a team that does the work end to end."
            cta={hub.cta}
            service={hub.slug}
            whatsapp={hub.whatsapp}
            where={`hub-${hub.slug}-hook`}
          />
        </div>
      </section>

      {guides.length > 0 ? (
        <section className="sv-section sv-section--grey" aria-labelledby="guides-title">
          <div className="container">
            <div className="ap-head">
              <p className="ap-eyebrow">Free guides</p>
              <h2 id="guides-title">Want to understand it first?</h2>
              <p>In-depth, fact-checked guides that explain every step.</p>
            </div>
            <div className="gcard-grid">
              {guides.map((g) => (
                <GuideCard key={g.slug} g={g} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {web ? (
        <>
          <PriceBand where="hub" />
          <DomainBand />
        </>
      ) : null}
      {hub.slug === 'seo-services' ? <SearchPlanBand where="hub" /> : null}
      <HubPriceBand hub={hub.slug} />

      <div id="faq">
        <FAQSection
          title={`${hub.title}: FAQs`}
          items={hub.faqs}
          where={hub.slug}
          whatsapp={hub.whatsapp}
        />
      </div>

      {related.length > 0 || industries.length > 0 ? (
        <section className="sv-section sv-section--tight" aria-labelledby="related-title">
          <div className="container">
            <SectionHead title="Often needed together" id="related-title" />
            <ul className="sv-related">
              {related.map((r) => (
                <li key={r.href}>
                  <Link href={r.href}>{r.label} ›</Link>
                </li>
              ))}
              {industries.map((i) => (
                <li key={i.slug}>
                  <Link href={`/industries/${i.slug}/`}>For {i.name.toLowerCase()} ›</Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <FinalCta
        where={`hub-${hub.slug}-end`}
        source={path}
        service={hub.slug}
        whatsapp={hub.whatsapp}
      />

      <JsonLd
        data={graph(
          serviceJsonLd({
            name: hub.title,
            description: hub.seo.description,
            path,
            serviceType: hub.title,
          }),
        )}
      />
    </div>
  );
}
