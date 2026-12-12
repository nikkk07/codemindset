import { PricingTabs } from '@/components/pricing/PricingTabs';
import { SearchPlanMaker } from '@/components/pricing/SearchPlanMaker';
import { ContactLink } from '@/components/ui/ContactLink';
import { JsonLd } from '@/components/ui/JsonLd';
import { CTABand, FAQSection, SectionHead } from '@/components/ui/Blocks';
import { CheckIcon } from '@/components/ui/Icons';
import { PageHero } from '@/components/ui/PageHero';
import { corePages } from '@/content/pages';
import { inr } from '@/content/pricing';
import { EXPERT_AUDIT, ONE_TIME, PLAN_ORDER, searchPlans } from '@/content/search-plans';
import type { FAQ } from '@/content/types';
import { whatsappHref } from '@/lib/contact';
import { buildMetadata, graph, pricedServiceJsonLd } from '@/lib/seo';

const page = corePages.searchPricing;
export const metadata = buildMetadata(page);

const faqs: FAQ[] = [
  {
    question: 'What is the difference between SEO, AEO and GEO?',
    answer:
      'SEO gets your website found in Google Search. AEO (answer engine optimisation) makes your pages the clear, direct answer to the questions customers ask. GEO (generative engine optimisation) helps AI assistants such as ChatGPT, Gemini and Perplexity understand and recommend your business. Every Search Growth plan covers all three.',
  },
  {
    question: 'How soon will I see results?',
    answer:
      'Google’s own guidance says SEO usually needs four months to a year to show its benefit, which is why longer plans cost less each month. You will see the work, and the movement, in your monthly report from the first month.',
  },
  {
    question: 'What is in the monthly report?',
    answer:
      'Where you appear on Google, which questions AI assistants answer with your business, how many enquiries came from Google and AI, and what we did that month and plan to do next.',
  },
  {
    question: 'What does the free check include?',
    answer:
      'We look at how Google, ChatGPT, Gemini and Perplexity show your business today, and which competitors they show instead. You get the results on WhatsApp.',
  },
  {
    question: 'What is the Expert Audit?',
    answer: `A senior specialist reviews your website by hand and records a video walkthrough of what to fix, with a 30-day action plan. It costs ₹${inr(EXPERT_AUDIT.price)}, and the full amount is adjusted against your first month if you start a plan.`,
  },
  {
    question: 'Which plan should I choose?',
    answer:
      'Starter suits a business serving one city. Growth suits several cities or a busy local market and is the most chosen. Pro is for all-India reach, and Authority for leading your industry in India and abroad. The plan finder above picks one for you in a few taps.',
  },
  {
    question: 'Can I stop or change my plan?',
    answer:
      'Yes, anytime. Unused months are refunded. The months you have used are billed at the plan that matches them: for example, stopping a 3-month plan after 1 month is billed as the 1-month plan. You can also move up to a bigger plan whenever you like.',
  },
  {
    question: 'Do you work with businesses outside Delhi?',
    answer:
      'Yes. We work with businesses across India, fully online, with one WhatsApp chat for everything.',
  },
];

export default function SearchPricingPage() {
  return (
    <>
      <JsonLd
        data={graph(
          pricedServiceJsonLd({
            name: 'Search Growth: SEO, AEO and GEO',
            serviceType: 'Search engine optimisation',
            description: page.description,
            path: page.path,
            offers: [
              { name: 'Expert Audit', price: EXPERT_AUDIT.price },
              ...ONE_TIME.map((o) => ({ name: o.name, price: o.price, from: o.from })),
            ],
          }),
        )}
      />
      <PageHero
        crumbs={[
          { name: 'Pricing', path: corePages.pricing.path },
          { name: 'SEO packages', path: page.path },
        ]}
        eyebrow="SEO packages in India · SEO + AEO + GEO"
        title="Get found on Google,"
        accent="and recommended by AI."
        lead="Your customers search on Google and ask ChatGPT, Gemini and Perplexity. Every Search Growth plan covers both. Answer four quick taps to see the plan that fits your business."
      >
        <ul className="chips" aria-label="In every plan">
          <li>
            <CheckIcon /> Google and AI in every plan
          </li>
          <li>
            <CheckIcon /> Monthly report shows real results
          </li>
          <li>
            <CheckIcon /> Change or stop anytime
          </li>
        </ul>
      </PageHero>
      <PricingTabs current="search" />

      <section className="section section--tight" aria-label="Find your plan">
        <div className="container">
          <SearchPlanMaker />
        </div>
      </section>

      <section className="section" aria-labelledby="plans-h">
        <div className="container">
          <SectionHead
            id="plans-h"
            eyebrow="Search Growth plans"
            title="Four sizes. Google and AI in every one."
            lead="Pick by how far you want to reach. You can move up anytime."
          />
          <div className="spm-cards">
            {PLAN_ORDER.map((id) => {
              const p = searchPlans[id];
              return (
                <article key={id} className={`spm-card${p.popular ? ' spm-card--top' : ''}`}>
                  {p.popular ? <span className="spm-card__pop">⭐ Most chosen</span> : null}
                  <span className="spm-card__icon" aria-hidden="true">
                    {p.icon}
                  </span>
                  <h3>{p.name}</h3>
                  <p className="spm-card__goal">{p.fit}</p>
                  <ul>
                    {p.includes.map((i) => (
                      <li key={i}>
                        <CheckIcon /> {i}
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section section--alt" aria-labelledby="onetime-h">
        <div className="container">
          <SectionHead
            id="onetime-h"
            eyebrow="One-time fixes"
            title="Need one thing done? Fixed prices."
            lead="No plan needed. Tap one to ask on WhatsApp."
          />
          <div className="onetime">
            <ContactLink
              kind="whatsapp"
              where="search-audit"
              href={whatsappHref(
                `Hi CodeMindset, I'd like the Expert Audit (₹${inr(EXPERT_AUDIT.price)}).`,
              )}
            >
              <span aria-hidden="true">🔬</span>
              <b>Expert Audit, with video walkthrough</b>
              <em>₹{inr(EXPERT_AUDIT.price)}</em>
            </ContactLink>
            {ONE_TIME.map((o) => (
              <ContactLink
                key={o.name}
                kind="whatsapp"
                where="search-onetime"
                href={whatsappHref(`Hi CodeMindset, I'd like: ${o.name}.`)}
              >
                <span aria-hidden="true">{o.icon}</span>
                <b>{o.name}</b>
                <em>
                  {o.from ? <small>from </small> : null}₹{inr(o.price)}
                </em>
              </ContactLink>
            ))}
          </div>
        </div>
      </section>

      <FAQSection title="SEO packages: common questions" items={faqs} where="search-pricing" />

      <section className="section section--flush-top" aria-label="Social media growth">
        <div className="container">
          <div className="ssx-band">
            <p>
              Want growth on Instagram and YouTube too?
              <small>
                Social ScaleX, our social media agency, grows brands on Instagram and YouTube.
              </small>
            </p>
            <a
              className="btn btn--outline"
              href="https://www.socialscalex.in/"
              target="_blank"
              rel="noopener"
            >
              Visit Social ScaleX <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>

      <CTABand title="Start with a free check." where="search-pricing" service="seo-services" />
    </>
  );
}
