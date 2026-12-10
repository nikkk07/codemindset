import Link from 'next/link';
import { CostCalculator } from '@/components/pricing/CostCalculator';
import { DomainSearch } from '@/components/pricing/DomainSearch';
import { CheckList, CTABand, FAQSection, SectionHead } from '@/components/ui/Blocks';
import { CheckIcon } from '@/components/ui/Icons';
import { JsonLd } from '@/components/ui/JsonLd';
import { PageHero } from '@/components/ui/PageHero';
import { corePages } from '@/content/pages';
import {
  addOns,
  alwaysIncluded,
  carePlans,
  guarantees,
  inr,
  marketGaps,
  packages,
  paymentPlan,
  PRICES_UPDATED,
  pricingFaqs,
} from '@/content/pricing';
import { absoluteUrl, site } from '@/content/site';
import { buildMetadata, graph } from '@/lib/seo';
import { formatDate } from '@/lib/text';

const page = corePages.pricing;
export const metadata = buildMetadata(page);

const crumbs = [{ name: 'Pricing', path: page.path }];

/** Market data behind the comparison table and the cost guide (checked 2026-12-10). */
const sources = [
  {
    title: 'Hostinger: How much does a website cost in India in 2026?',
    url: 'https://www.hostinger.com/in/tutorials/website-cost',
  },
  {
    title: 'Domain India: The true cost of building a website in India',
    url: 'https://domainindia.com/support/kb/decoding-the-true-cost-of-building-a-website-in-india',
  },
  {
    title: 'ConsumerComplaints.in: hosting and domain complaints in India',
    url: 'https://www.consumercomplaints.in/godaddy-india-b113640',
  },
  {
    title: 'Entrepreneur India: Before buying a domain from web developers',
    url: 'https://india.entrepreneur.com/en-in/technology/why-is-buying-domain-from-web-developers-not-a-great-idea/310633',
  },
];

function offersJsonLd() {
  const url = absoluteUrl(page.path);
  return {
    '@type': 'OfferCatalog',
    '@id': `${url}#offers`,
    name: 'CodeMindset website and software packages',
    url,
    itemListElement: packages.map((p) => ({
      '@type': 'Offer',
      name: p.name,
      description: `${p.forWho} ${p.includes.join('. ')}.`,
      url: `${url}#${p.id}`,
      priceSpecification: {
        '@type': 'PriceSpecification',
        price: p.price,
        ...(p.from ? { minPrice: p.price } : {}),
        priceCurrency: 'INR',
        valueAddedTaxIncluded: false,
      },
      seller: { '@id': `${site.url}/#organization` },
      areaServed: { '@type': 'Country', name: 'India' },
    })),
  };
}

export default function PricingPage() {
  return (
    <>
      <PageHero
        crumbs={crumbs}
        eyebrow="Pricing"
        title="Clear prices."
        accent="No hidden charges."
        lead={
          <>
            Websites from <strong>₹{inr(packages[0]!.price)} + GST</strong>, with the first-year
            domain, hosting and SSL included, plus <strong>1 year of support</strong> and{' '}
            <strong>1 year of changes</strong>. You see the year-two price before you pay, and
            everything is in your name.
          </>
        }
      >
        <div className="price-hero__chips">
          <a href="#packages">See packages</a>
          <a href="#calculator">Calculate your cost</a>
          <a href="#domain-search">Search a domain</a>
        </div>
      </PageHero>

      {/* The four guarantees, each with its exact limits. */}
      <section className="section section--tight" aria-labelledby="guarantees">
        <div className="container">
          <SectionHead
            id="guarantees"
            eyebrow="Our guarantees"
            title="Written down, with the limits included."
            lead="No small print to discover later. Every guarantee says what it covers and what it doesn’t."
          />
          <div className="guarantees">
            {guarantees.map((g, i) => (
              <article key={g.id} className="guarantee">
                <span className="guarantee__n">0{i + 1}</span>
                <h3>{g.title}</h3>
                <p className="guarantee__short">{g.short}</p>
                <ul>
                  {g.covers.map((c) => (
                    <li key={c}>
                      <CheckIcon /> {c}
                    </li>
                  ))}
                </ul>
                <p className="guarantee__limits">
                  <b>Limits:</b> {g.limits}
                </p>
              </article>
            ))}
          </div>

          {/* Visual: how long you're covered, against the common 30-day support window. */}
          <figure className="cover-line" aria-label="Coverage after launch">
            <div className="cover-line__row">
              <span className="cover-line__who">CodeMindset</span>
              <span className="cover-line__track">
                <span className="cover-line__bar cover-line__bar--ours" style={{ width: '100%' }}>
                  Support + changes · 12 months
                </span>
              </span>
            </div>
            <div className="cover-line__row">
              <span className="cover-line__who">Common practice</span>
              <span className="cover-line__track">
                <span className="cover-line__bar" style={{ width: '8.3%' }} />
                <span className="cover-line__gap">Bug fixes for ~30 days, then paid</span>
              </span>
            </div>
            <div className="cover-line__axis" aria-hidden="true">
              <span>Launch</span>
              <span>3 mo</span>
              <span>6 mo</span>
              <span>9 mo</span>
              <span>12 mo</span>
            </div>
          </figure>
        </div>
      </section>

      <section className="section section--alt" aria-labelledby="packages">
        <div className="container">
          <SectionHead
            id="packages"
            eyebrow="Packages"
            title="Pick a starting point."
            lead={`Starting prices for the scope listed, excluding 18% GST. Updated ${formatDate(PRICES_UPDATED)}.`}
          />
          <div className="packages">
            {packages.map((p) => (
              <article
                key={p.id}
                id={p.id}
                className={`package${p.popular ? ' package--popular' : ''}`}
              >
                {p.popular ? <span className="package__badge">Most chosen</span> : null}
                <h3>{p.name}</h3>
                <p className="package__for">{p.forWho}</p>
                <p className="package__price">
                  <span className="package__from">{p.from ? 'From' : ''}</span>₹{inr(p.price)}
                  <small> + GST</small>
                </p>
                <p className="package__meta">
                  {p.pages} · {p.delivery}
                </p>
                <ul>
                  {p.includes.map((x) => (
                    <li key={x}>
                      <CheckIcon /> {x}
                    </li>
                  ))}
                </ul>
                <a
                  className={`btn ${p.popular ? 'btn--primary' : 'btn--outline'}`}
                  href="#calculator"
                >
                  Estimate with this
                </a>
              </article>
            ))}
          </div>

          <div className="included">
            <h3>Included in every package, at no extra cost</h3>
            <CheckList items={alwaysIncluded} />
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="calc-title">
        <div className="container">
          <SectionHead
            id="calc-title"
            eyebrow="Cost calculator"
            title="Your price in 30 seconds."
            lead="Choose what you need. The total, the payment split and your year-two cost update as you go."
          />
          <CostCalculator />
        </div>
      </section>

      <section className="section section--alt" aria-labelledby="domain-title">
        <div className="container container--narrow">
          <SectionHead
            id="domain-title"
            eyebrow="Domain search"
            title="Check if your name is free."
            lead="Live results from the official registries. One flat price every year, no first-year trick."
          />
          <DomainSearch />
        </div>
      </section>

      <section className="section" aria-labelledby="year-two">
        <div className="container">
          <SectionHead
            id="year-two"
            eyebrow="From year two"
            title="One yearly fee. Shown before you buy."
            lead="Year one is included in your package. After that, pick one plan. The price doesn’t jump at renewal."
          />
          <div className="care">
            {carePlans.map((c) => (
              <article key={c.id} className="care__plan">
                <h3>{c.name}</h3>
                <p className="care__price">
                  ₹{inr(c.price)}
                  <small>/year + GST</small>
                </p>
                <ul>
                  {c.includes.map((x) => (
                    <li key={x}>
                      <CheckIcon /> {x}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--alt" aria-labelledby="gaps">
        <div className="container">
          <SectionHead
            id="gaps"
            eyebrow="Why it’s different"
            title="What usually goes wrong, and what we do instead."
            lead="Built from public complaint records and agency price lists, so you know what to ask any developer."
          />
          <div className="table-wrap">
            <table className="gaps">
              <thead>
                <tr>
                  <th scope="col">The problem</th>
                  <th scope="col">What often happens</th>
                  <th scope="col">At CodeMindset</th>
                </tr>
              </thead>
              <tbody>
                {marketGaps.map((g) => (
                  <tr key={g.problem}>
                    <th scope="row">{g.problem}</th>
                    <td>{g.usual}</td>
                    <td>
                      <CheckIcon /> {g.ours}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="gaps__more">
            Read the full breakdown in{' '}
            <Link href="/knowledge/guides/website-cost-india/">
              Website development cost in India
            </Link>{' '}
            and{' '}
            <Link href="/knowledge/guides/website-hidden-charges/">
              Hidden charges in website development
            </Link>
            .
          </p>
        </div>
      </section>

      <section className="section" aria-labelledby="addons">
        <div className="container addons-layout">
          <div>
            <SectionHead
              id="addons"
              eyebrow="Optional extras"
              title="Add only what you need."
              lead="Fixed prices, excluding GST. Third-party fees (payment gateways, mailboxes, WhatsApp API) are paid directly by you, at cost."
            />
            <div className="pay-plan">
              <p className="pay-plan__title">How you pay</p>
              <div
                className="pay-plan__bar"
                role="img"
                aria-label="40% to start, 40% on design approval, 20% at launch"
              >
                {paymentPlan.map((s) => (
                  <span key={s.when} style={{ flexBasis: `${s.pct}%` }}>
                    <b>{s.pct}%</b> {s.when}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <ul className="addons">
            {addOns.map((a) => (
              <li key={a.id}>
                <span>
                  {a.name}
                  {a.note ? <small> · {a.note}</small> : null}
                </span>
                <b>
                  ₹{inr(a.price)}
                  {a.unit ? <small> {a.unit}</small> : null}
                </b>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <FAQSection
        title="Pricing questions"
        items={pricingFaqs}
        where="pricing"
        whatsapp="Hi CodeMindset, I have a question about your pricing."
      />

      <section className="section section--flush-top">
        <div className="container">
          <details className="sources">
            <summary>Sources for the market comparison</summary>
            <ul>
              {sources.map((s) => (
                <li key={s.url}>
                  <a href={s.url} rel="noopener" target="_blank">
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </details>
        </div>
      </section>

      <CTABand
        title="Get your fixed written quote."
        where="pricing"
        service="website-development"
        whatsapp="Hi CodeMindset, I saw your pricing and want a quote."
      />
      <JsonLd data={graph(offersJsonLd())} />
    </>
  );
}
