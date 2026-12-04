import Link from 'next/link';
import { BrandDuo } from '@/components/brand/BrandDuo';
import { FinalCta } from '@/components/contact/FinalCta';
import { GuideCard } from '@/components/guides/GuideCard';
import { ChatDemo } from '@/components/home/ChatDemo';
import { FAQSection, SectionHead } from '@/components/ui/Blocks';
import { ContactLink } from '@/components/ui/ContactLink';
import { ArrowIcon, ChatIcon, CheckIcon } from '@/components/ui/Icons';
import { JsonLd } from '@/components/ui/JsonLd';
import { ProjectCard } from '@/components/work/ProjectCard';
import { homeFaqs, reasons, steps } from '@/content/home';
import { corePages } from '@/content/pages';
import { site } from '@/content/site';
import { whatsappHref } from '@/lib/contact';
import { buildMetadata, graph, itemListJsonLd } from '@/lib/seo';
import {
  getVisibleHubs,
  getVisibleLongGuides,
  getVisibleProjects,
  hubHref,
  subHref,
} from '@/lib/visibility';

const page = corePages.home;
export const metadata = buildMetadata({ ...page, absoluteTitle: true });

/** The order visitors see solutions in: AI first, it is what sets CodeMindset apart. */
const ORDER = [
  'ai-chatbots-automation',
  'website-development',
  'mobile-app-development',
  'crm-whatsapp-integration',
  'seo-services',
];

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

export default function HomePage() {
  const hubs = getVisibleHubs();
  const everyday = hubs
    .filter((h) => h.segment === 'everyday')
    .sort((a, b) => ORDER.indexOf(a.slug) - ORDER.indexOf(b.slug));
  const bigger = hubs.filter((h) => h.segment === 'advanced');
  const help = hubs.find((h) => h.segment === 'start');
  const chips = hubs.filter((h) => CHIP[h.slug]);
  const projects = getVisibleProjects();
  const featured = projects.filter((p) => p.featured);
  const guides = getVisibleLongGuides();
  const chatbots = hubs.some((h) => h.slug === 'ai-chatbots-automation');
  const strip = projects.map((p) =>
    p.visibility === 'public'
      ? { key: p.slug, name: p.name, kind: p.kind }
      : { key: p.slug, name: '', kind: `${p.kind}, ${p.industry.toLowerCase()}` },
  );

  return (
    <>
      {/* 1. Who we are and the one question that routes every visitor in a single tap */}
      <section className="lux-hero lux-dark lux-glow" aria-labelledby="hero-title">
        <div className="container">
          <p className="lux-hero__badge">AI-powered development company · India</p>
          <h1 id="hero-title">
            AI-powered websites, apps and chatbots, <em>engineered</em> to grow your business
          </h1>
          <p className="lead">
            {site.name} designs and builds digital products for Indian businesses: fast websites,
            mobile apps, WhatsApp AI chatbots and CRMs. You get a fixed written quote, and you own
            the code.
          </p>

          {chips.length > 0 ? (
            <nav className="lux-picker lux-ring" aria-labelledby="picker-label">
              <p className="lux-picker__label" id="picker-label">
                What do you want to build?
              </p>
              <ul>
                {chips.map((h, i) => (
                  <li key={h.slug}>
                    <Link
                      href={hubHref(h.slug)}
                      className={`lux-chip${i === 0 ? ' lux-chip--lead' : ''}`}
                      data-testid={`tile-${h.slug}`}
                    >
                      {CHIP[h.slug]}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}

          <div className="lux-hero__cta">
            <Link href="/contact/" className="btn btn--primary btn--lg" data-magnetic>
              Get a free quote <ArrowIcon />
            </Link>
            <span data-magnetic className="lux-mag">
              <ContactLink
                kind="whatsapp"
                where="hero"
                href={whatsappHref()}
                className="btn btn--outline btn--lg"
              >
                <ChatIcon /> WhatsApp us
              </ContactLink>
            </span>
          </div>
          <p className="lux-hero__trust">
            Fully custom · Security-tested before delivery · Maintenance after launch · You own the
            code
          </p>
        </div>
      </section>

      {/* 2. Quiet proof: work that is live today */}
      {strip.length > 0 ? (
        <section className="lux-strip" aria-label="Live in production">
          {/* The list runs twice so the loop is seamless; the copy is hidden from screen readers. */}
          <ul className="lux-strip__track">
            {strip.concat(strip).map((s, i) => (
              <li key={`${s.key}-${i}`} aria-hidden={i >= strip.length ? true : undefined}>
                <strong>{s.name || 'Confidential'}</strong>
                {s.kind}
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {/* 3. Solutions, by the goal a visitor has, AI first */}
      {everyday.length > 0 ? (
        <section className="section" aria-labelledby="services-title">
          <div className="container">
            <SectionHead
              eyebrow="Solutions"
              title="One team for everything your business runs on online"
              id="services-title"
            />
            <ul className="lux-bento">
              {everyday.map((h) => (
                <li key={h.slug}>
                  <Link href={hubHref(h.slug)} data-tilt>
                    <span className="lux-bento__tag">{h.title}</span>
                    <span className="lux-bento__title">{h.plainTitle}</span>
                    <span className="lux-bento__text">{h.blurb}.</span>
                    <span className="lux-bento__more">See how it works →</span>
                  </Link>
                </li>
              ))}
            </ul>
            {bigger.length > 0 || help ? (
              <p className="lux-bento__extra">
                {bigger.length > 0 ? 'Bigger projects: ' : null}
                {bigger.map((h, i) => (
                  <span key={h.slug}>
                    <Link href={hubHref(h.slug)}>{h.title}</Link>
                    {i < bigger.length - 1 ? ' · ' : ''}
                  </span>
                ))}
                {help ? (
                  <>
                    {bigger.length > 0 ? '. ' : null}Not sure what you need?{' '}
                    <Link href={hubHref(help.slug)}>Get a free consultation →</Link>
                  </>
                ) : null}
              </p>
            ) : null}
          </div>
        </section>
      ) : null}

      {/* 4. Proof: real projects, confidential ones without names */}
      {featured.length > 0 ? (
        <section className="section section--alt" aria-labelledby="work-title">
          <div className="container">
            <SectionHead
              eyebrow="Work"
              title="Live projects, built by our team"
              lead="Every project below is live. Confidential client work is shown without names."
              id="work-title"
              action={
                <Link href={corePages.work.path} className="link-arrow">
                  See all work
                </Link>
              }
            />
            <div className="proj-grid proj-grid--3">
              {featured.map((p) => (
                <ProjectCard key={p.slug} p={p} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* 5. The answer people (and AI assistants) look for, Yes-first */}
      {chatbots ? (
        <section className="section" aria-labelledby="demo-title">
          <div className="container lux-answer">
            <div>
              <p className="kicker">WhatsApp AI chatbots</p>
              <h2 id="demo-title">Can an AI chatbot reply to my customers on WhatsApp?</h2>
              <p className="lux-answer__yes">
                <strong>Yes.</strong> A WhatsApp AI chatbot answers questions about timings, prices
                and bookings within seconds, day and night, and saves every lead for your team.
              </p>
              <ul className="points points--lg">
                <li>
                  <CheckIcon /> Answers only from information you approve
                </li>
                <li>
                  <CheckIcon /> Hands the chat to your team when it can’t help
                </li>
                <li>
                  <CheckIcon /> Runs on Meta’s official WhatsApp Business Platform, on your number
                </li>
              </ul>
              <div className="btn-row">
                <Link
                  href={subHref('ai-chatbots-automation', 'whatsapp-chatbots')}
                  className="btn btn--primary"
                >
                  How WhatsApp chatbots work <ArrowIcon />
                </Link>
              </div>
            </div>
            <ChatDemo />
          </div>
        </section>
      ) : null}

      {/* 6. How it works: low risk, step by step */}
      <section className="section section--ink lux-glow" aria-labelledby="how-title">
        <div className="container">
          <SectionHead
            eyebrow="Process"
            title="From first message to launch, in four steps"
            id="how-title"
            action={
              <Link href={corePages.process.path} className="link-arrow">
                How we work
              </Link>
            }
          />
          <ol className="flow">
            {steps.map((s) => (
              <li key={s.title}>
                <strong>{s.title}</strong>
                <span>{s.text}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 7. Why CodeMindset: promises we keep, next to the decision */}
      <section className="section" aria-labelledby="why-title">
        <div className="container">
          <SectionHead
            eyebrow={`Why ${site.name}`}
            title="What you can count on"
            id="why-title"
            action={
              <Link href={corePages.about.path} className="link-arrow">
                About {site.name}
              </Link>
            }
          />
          <ul className="reasons" tabIndex={0} aria-label="What you can count on">
            {reasons.map((r) => (
              <li key={r.title}>
                <CheckIcon />
                <strong>{r.title}</strong>
                <span>{r.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 8. Build + grow: our own marketing agency */}
      <section className="section section--alt" aria-labelledby="brands-title">
        <div className="container">
          <BrandDuo />
        </div>
      </section>

      {guides.length > 0 ? (
        <section className="section" aria-labelledby="guides-title">
          <div className="container">
            <SectionHead
              eyebrow="Insights"
              title="Learn first, decide later"
              lead="In-depth, fact-checked guides written for business owners."
              id="guides-title"
              action={
                <Link href={corePages.guides.path} className="link-arrow">
                  All guides
                </Link>
              }
            />
            <div className="gcard-grid" style={{ marginTop: 24 }}>
              {guides.slice(0, 3).map((g) => (
                <GuideCard key={g.slug} g={g} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <FAQSection title="Questions people ask before they enquire" items={homeFaqs} where="home" />

      {/* 9. Close: the lowest-effort next step */}
      <FinalCta where="home-final" source="/" />

      {featured.some((p) => p.visibility === 'public') ? (
        <JsonLd
          data={graph(
            itemListJsonLd(
              `Websites built by ${site.name}`,
              featured
                .filter((p) => p.visibility === 'public')
                .map((p) => ({ name: p.name, url: p.url })),
            ),
          )}
        />
      ) : null}
    </>
  );
}
