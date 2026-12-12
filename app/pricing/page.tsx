import Link from 'next/link';
import { DomainSearch } from '@/components/pricing/DomainSearch';
import { Info, PriceMaker } from '@/components/pricing/PriceMaker';
import { PricingHub } from '@/components/pricing/PricingHub';
import { PricingTabs } from '@/components/pricing/PricingTabs';
import { JsonLd } from '@/components/ui/JsonLd';
import { SpeedProof } from '@/components/pricing/SpeedProof';
import { CTABand, FAQSection, SectionHead } from '@/components/ui/Blocks';
import { ContactLink } from '@/components/ui/ContactLink';
import { CheckIcon } from '@/components/ui/Icons';
import { PageHero } from '@/components/ui/PageHero';
import { corePages } from '@/content/pages';
import { carePlans, included, inr, pricingFaqs } from '@/content/pricing';
import { projects } from '@/content/work';
import { whatsappHref } from '@/lib/contact';
import { isProduction } from '@/lib/env';
import { buildMetadata, graph, serviceJsonLd } from '@/lib/seo';

const page = corePages.pricing;
export const metadata = buildMetadata(page);

const promises = [
  {
    icon: '💜',
    title: 'We don’t stop until you love it',
    text: 'Revisions are welcome at every step, on a live preview, until you’re fully happy.',
  },
  {
    icon: '🚀',
    title: 'We handle everything',
    text: 'Research, design, content, launch, Google and AI setup. From the first idea to launch day.',
  },
  {
    icon: '🤝',
    title: '30% to start, 70% at the end',
    text: 'You pay the rest only when your website is complete and you’ve approved it.',
  },
  {
    icon: '👑',
    title: 'Everything in your name',
    text: 'Domain, code, hosting and every login belong to you. You can move anytime.',
  },
];

export default function PricingPage() {
  const caseStudies = projects.filter((p) => p.review === 'approved').length;
  return (
    <>
      <JsonLd
        data={graph(
          serviceJsonLd({
            name: 'Website development',
            serviceType: 'Website development',
            description: page.description,
            path: page.path,
          }),
        )}
      />
      <PageHero
        crumbs={[{ name: 'Pricing', path: page.path }]}
        eyebrow="Pricing · Website Cost Calculator"
        title="Your price,"
        accent="in 60 seconds."
        lead="What are you looking for? Pick one. No phone number, no waiting."
      >
        <PricingHub />
      </PageHero>

      <PricingTabs current="website" />

      <section
        className="section section--tight pm-section"
        id="website-cost-calculator"
        aria-labelledby="pm-h"
      >
        <div className="container">
          <div className="pm-head">
            <span className="pill">Website Cost Calculator</span>
            <h2 id="pm-h">Your website, built to lead your market.</h2>
            <p className="lead">
              We study your brand, your customers and your market, then design a website made to
              lead it. Answer a few quick questions to see your exact price.
            </p>
            <ul className="chips" aria-label="Included in every website">
              {included.map((c) => (
                <li key={c.label}>
                  <CheckIcon /> {c.label} <Info text={c.info} />
                </li>
              ))}
            </ul>
          </div>
          <PriceMaker track={isProduction()} />
        </div>
      </section>

      <section className="section section--tight" aria-label="Why businesses choose us">
        <div className="container proof">
          <SpeedProof />
          {caseStudies > 0 ? (
            <div className="proof__item">
              <b>{caseStudies}</b>
              <span>
                live projects, each with real results. <Link href="/work/">See our work</Link>
              </span>
            </div>
          ) : null}
          <div className="proof__item">
            <b>1 Year</b>
            <span>of free support and changes after launch, on every website.</span>
          </div>
          <div className="proof__item">
            <b>100%</b>
            <span>yours: domain, code and every login in your name.</span>
          </div>
        </div>
      </section>

      <section className="section section--alt" aria-labelledby="domain-title">
        <div className="container container--narrow">
          <SectionHead
            id="domain-title"
            eyebrow="Domain name search"
            title="Is your name available?"
            lead="Live results from the official registries. Your first year is free with your website."
          />
          <DomainSearch />
        </div>
      </section>

      <section className="section" aria-labelledby="year-two">
        <div className="container">
          <SectionHead
            id="year-two"
            eyebrow="From year two"
            title="Just your domain. No hosting fee, no maintenance fee."
            lead="Custom-built websites run on your own free Cloudflare account. From year two you pay only the domain renewal, at the registrar’s price. Care plans are optional."
          />
          <div className="care">
            <article className="care__plan care__plan--base">
              <h3>Your website</h3>
              <p className="care__price">
                ₹0<small> hosting & maintenance</small>
              </p>
              <ul>
                <li>
                  <CheckIcon /> Domain renewal at the registrar’s price, no markup
                </li>
                <li>
                  <CheckIcon /> Fast, secure hosting in your name
                </li>
                <li>
                  <CheckIcon /> Your website keeps working, always
                </li>
              </ul>
              <ContactLink
                kind="whatsapp"
                where="pricing-care"
                href={whatsappHref(
                  'Hi CodeMindset, I have a question about the yearly costs after year one.',
                )}
                className="care__ask"
              >
                Ask about this <span aria-hidden="true">→</span>
              </ContactLink>
            </article>
            {carePlans.map((c) => (
              <article key={c.id} className="care__plan">
                <h3>
                  {c.name} <span className="care__opt">Optional</span>
                </h3>
                <p className="care__price">
                  ₹{inr(c.price)}
                  <small>/year</small>
                </p>
                <ul>
                  {c.includes.map((x) => (
                    <li key={x}>
                      <CheckIcon /> {x}
                    </li>
                  ))}
                </ul>
                <ContactLink
                  kind="whatsapp"
                  where="pricing-care"
                  href={whatsappHref(
                    `Hi CodeMindset, I'd like to know more about the ${c.name} plan (₹${inr(c.price)}/year).`,
                  )}
                  className="care__ask"
                  ariaLabel={`Ask about the ${c.name} plan on WhatsApp`}
                >
                  Ask about this plan <span aria-hidden="true">→</span>
                </ContactLink>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="promise-live" aria-labelledby="promise">
        <div className="container">
          <p className="promise-live__pulse">
            <i aria-hidden="true" /> Live on every project
          </p>
          <h2 id="promise">
            Built with obsession.
            <span> Backed by four promises.</span>
          </h2>
          <div className="promise-live__grid">
            {promises.map((p, i) => (
              <article key={p.title} style={{ animationDelay: `${i * 120}ms` }}>
                <span className="promise-live__icon" aria-hidden="true">
                  {p.icon}
                </span>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <FAQSection
        title="Website price questions"
        items={pricingFaqs}
        where="pricing"
        whatsapp="Hi CodeMindset, I have a question about website pricing."
      />

      <CTABand
        title="Ready to lead your market?"
        where="pricing"
        service="website-development"
        whatsapp="Hi CodeMindset, I want to discuss my website."
      />
    </>
  );
}
