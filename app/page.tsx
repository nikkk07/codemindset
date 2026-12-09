import Link from 'next/link';
import { Testimonials } from '@/components/work/Testimonials';
import { BrandDuo } from '@/components/brand/BrandDuo';
import { FinalCta } from '@/components/contact/FinalCta';
import { GuideCard } from '@/components/guides/GuideCard';
import { ChatDemo } from '@/components/home/ChatDemo';
import { FAQSection } from '@/components/ui/Blocks';
import { JsonLd } from '@/components/ui/JsonLd';
import { HeroStory } from '@/components/visuals/HeroStory';
import { AppPair, CrmBoard, Laptop, SearchAnswer } from '@/components/visuals/Devices';
import { ProjectCard } from '@/components/work/ProjectCard';
import { homeFaqs, reasons, steps } from '@/content/home';
import { corePages } from '@/content/pages';
import { site } from '@/content/site';
import { buildMetadata, graph, itemListJsonLd } from '@/lib/seo';
import {
  getVisibleHubs,
  getVisibleLongGuides,
  getVisibleProjects,
  hubHref,
} from '@/lib/visibility';

const page = corePages.home;
export const metadata = buildMetadata({ ...page, absoluteTitle: true });

/** Short chip labels for the "What do you want to build?" picker. */
const CHIP: Record<string, string> = {
  'website-development': 'Website',
  'ai-chatbots-automation': 'AI chatbot',
  'mobile-app-development': 'Mobile app',
  'crm-whatsapp-integration': 'CRM & automation',
  'seo-services': 'Google & AI visibility',
  'ai-engineering': 'AI agent',
  'custom-software': 'Custom software',
};

/** Product-style copy for each solution tile: what it is and what it does for the business. */
const TILE: Record<string, { eyebrow: string; title: string; text: string }> = {
  'ai-chatbots-automation': {
    eyebrow: 'WhatsApp & AI chatbots',
    title: 'Never miss a customer again.',
    text: 'An AI chatbot on WhatsApp and your website that answers in seconds, day and night, books appointments and saves every lead.',
  },
  'website-development': {
    eyebrow: 'Websites',
    title: 'A website that brings in enquiries.',
    text: 'Fast, mobile-first business sites and online stores, set up for Google and WhatsApp from day one.',
  },
  'mobile-app-development': {
    eyebrow: 'Mobile apps',
    title: 'Your business, in their pocket.',
    text: 'Android and iPhone apps for bookings, orders and loyalty, built and published to both app stores.',
  },
  'crm-whatsapp-integration': {
    eyebrow: 'CRM & automation',
    title: 'Every lead. One place.',
    text: 'Website forms, WhatsApp chats and calls land in one CRM, with reminders so no one is forgotten.',
  },
  'seo-services': {
    eyebrow: 'SEO, AEO & GEO',
    title: 'Be the answer on Google and AI.',
    text: 'Get found on Google, Maps, ChatGPT and Gemini when customers search for what you do.',
  },
};

function Tile({
  slug,
  tone,
  visual,
  wide = false,
}: {
  slug: string;
  tone: 'light' | 'grey' | 'dark';
  visual: React.ReactNode;
  wide?: boolean;
}) {
  const t = TILE[slug];
  if (!t) return null;
  return (
    <section
      className={`ap-tile ap-tile--${tone}${wide ? ' ap-tile--wide' : ''}`}
      aria-labelledby={`tile-${slug}-title`}
    >
      <div className="ap-tile__copy">
        <p className="ap-eyebrow">{t.eyebrow}</p>
        <h2 id={`tile-${slug}-title`}>{t.title}</h2>
        <p className="ap-tile__text">{t.text}</p>
        <div className="ap-pills">
          <Link href={hubHref(slug)} className="ap-pill ap-pill--fill">
            Learn more<span className="sr-only"> about {t.eyebrow}</span>
          </Link>
          <Link href="/contact/" className="ap-pill ap-pill--line">
            Get a quote
          </Link>
        </div>
      </div>
      <div className="ap-tile__visual ap-rise">{visual}</div>
    </section>
  );
}

export default function HomePage() {
  const hubs = getVisibleHubs();
  const has = (slug: string) => hubs.some((h) => h.slug === slug);
  const bigger = hubs.filter((h) => h.segment === 'advanced');
  const help = hubs.find((h) => h.segment === 'start');
  const chips = hubs.filter((h) => CHIP[h.slug]);
  const projects = getVisibleProjects();
  const featured = projects.filter((p) => p.featured);
  const showcase = projects.find((p) => p.visibility === 'public' && p.image);
  const guides = getVisibleLongGuides();

  return (
    <>
      {/* 1. What CodeMindset does, in one line, and the one question that routes every visitor */}
      <section className="ap-hero" aria-labelledby="hero-title">
        <div className="container">
          <p className="ap-eyebrow">{site.name} · AI-powered development company in India</p>
          <h1 id="hero-title">
            <span className="sr-only">Websites, apps and AI chatbots that grow your business.</span>
            <span className="rot" aria-hidden="true">
              <span className="rot__slot">
                <span>Websites</span>
                <span>Mobile apps</span>
                <span>AI chatbots</span>
              </span>
              <span className="rot__rest">
                that <span className="ap-grad">grow your business.</span>
              </span>
            </span>
          </h1>
          <p className="ap-hero__sub">
            We design, build and launch them for businesses across India. Fixed written quote. You
            own the code.
          </p>
          <div className="ap-pills ap-pills--center">
            <Link href="/contact/" className="ap-pill ap-pill--fill ap-pill--lg">
              Get a free quote
            </Link>
            <Link href={corePages.work.path} className="ap-pill ap-pill--line ap-pill--lg">
              See our work
            </Link>
          </div>
          {chips.length > 0 ? (
            <nav className="lux-picker" aria-labelledby="picker-label">
              <p className="lux-picker__label" id="picker-label">
                What do you want to build?
              </p>
              <ul>
                {chips.map((h) => (
                  <li key={h.slug}>
                    <Link
                      href={hubHref(h.slug)}
                      className="lux-chip"
                      data-testid={`tile-${h.slug}`}
                    >
                      {CHIP[h.slug]}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </div>
        <div className="container">
          <HeroStory />
        </div>
      </section>

      {/* 2. Solutions, presented like products */}
      <div className="ap-tiles">
        {has('ai-chatbots-automation') ? (
          <Tile slug="ai-chatbots-automation" tone="dark" wide visual={<ChatDemo />} />
        ) : null}
        <div className="ap-tiles__pair">
          {has('website-development') && showcase ? (
            <Tile
              slug="website-development"
              tone="grey"
              visual={<Laptop src={showcase.image!} label={`${showcase.name} website`} />}
            />
          ) : null}
          {has('mobile-app-development') ? (
            <Tile slug="mobile-app-development" tone="grey" visual={<AppPair />} />
          ) : null}
        </div>
        <div className="ap-tiles__pair">
          {has('crm-whatsapp-integration') ? (
            <Tile slug="crm-whatsapp-integration" tone="grey" visual={<CrmBoard />} />
          ) : null}
          {has('seo-services') ? (
            <Tile slug="seo-services" tone="grey" visual={<SearchAnswer />} />
          ) : null}
        </div>

        {bigger.length > 0 ? (
          <section className="ap-more" aria-labelledby="more-title">
            <h2 id="more-title">For bigger projects.</h2>
            <ul className="ap-more__grid">
              {bigger.map((h) => (
                <li key={h.slug}>
                  <Link href={hubHref(h.slug)}>
                    <strong>{h.title}</strong>
                    <span>{h.blurb}.</span>
                    <em>Learn more ›</em>
                  </Link>
                </li>
              ))}
              {help ? (
                <li>
                  <Link href={hubHref(help.slug)} className="ap-more__help">
                    <strong>Not sure what you need?</strong>
                    <span>Tell us the problem. We’ll suggest the simplest fix.</span>
                    <em>Free consultation ›</em>
                  </Link>
                </li>
              ) : null}
            </ul>
          </section>
        ) : null}
      </div>

      {/* 3. Proof */}
      {featured.length > 0 ? (
        <section className="ap-section" aria-labelledby="work-title">
          <div className="container">
            <div className="ap-head">
              <h2 id="work-title">Real products, live and working.</h2>
              <p>
                Every project is live today. Client work stays confidential unless the client agrees
                to be named.
              </p>
              <Link href={corePages.work.path} className="ap-link">
                See all work ›
              </Link>
            </div>
            <div className="case-grid">
              {featured.map((p) => (
                <ProjectCard key={p.slug} p={p} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 4. How it works: one sticky headline, four steps */}
      <section className="ap-process" aria-labelledby="how-title">
        <div className="container ap-process__grid">
          <div className="ap-process__sticky">
            <p className="ap-eyebrow">How it works</p>
            <h2 id="how-title">From first message to launch.</h2>
            <Link href={corePages.process.path} className="ap-link">
              How we work ›
            </Link>
          </div>
          <ol className="ap-steps">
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

      {/* 5. Why CodeMindset */}
      <section className="ap-section ap-section--grey" aria-labelledby="why-title">
        <div className="container">
          <div className="ap-head">
            <h2 id="why-title">Why businesses choose {site.name}.</h2>
            <Link href={corePages.about.path} className="ap-link">
              About {site.name} ›
            </Link>
          </div>
          <ul className="ap-reasons">
            {reasons.map((r) => (
              <li key={r.title}>
                <strong>{r.title}</strong>
                <span>{r.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Testimonials />

      {/* 6. Build + grow: our own marketing agency */}
      <section className="ap-section" aria-labelledby="brands-title">
        <div className="container">
          <BrandDuo />
        </div>
      </section>

      {guides.length > 0 ? (
        <section className="ap-section ap-section--grey" aria-labelledby="guides-title">
          <div className="container">
            <div className="ap-head">
              <h2 id="guides-title">Learn first, decide later.</h2>
              <p>In-depth, fact-checked guides written for business owners.</p>
              <Link href={corePages.guides.path} className="ap-link">
                All guides ›
              </Link>
            </div>
            <div className="gcard-grid">
              {guides.slice(0, 3).map((g) => (
                <GuideCard key={g.slug} g={g} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <FAQSection title="Questions people ask before they enquire" items={homeFaqs} where="home" />

      <FinalCta where="home-final" source="/" />

      {featured.some((p) => p.visibility === 'public') ? (
        <JsonLd
          data={graph(
            itemListJsonLd(
              `Websites built by ${site.name}`,
              featured
                .filter((p) => p.visibility === 'public')
                .map((p) => ({ name: p.name, url: p.url! })),
            ),
          )}
        />
      ) : null}
    </>
  );
}
