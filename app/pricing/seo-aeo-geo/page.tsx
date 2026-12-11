import { SearchPlanMaker } from '@/components/pricing/SearchPlanMaker';
import { CTABand, FAQSection, SectionHead } from '@/components/ui/Blocks';
import { CheckIcon } from '@/components/ui/Icons';
import { PageHero } from '@/components/ui/PageHero';
import { corePages } from '@/content/pages';
import { searchPlans, type SearchPlanId } from '@/content/search-plans';
import type { FAQ } from '@/content/types';
import { buildMetadata } from '@/lib/seo';

const page = corePages.searchPricing;
export const metadata = buildMetadata(page);

const faqs: FAQ[] = [
  {
    question: 'What is the difference between SEO, AEO and GEO?',
    answer:
      'SEO gets your website found in Google Search and Google Maps. AEO (answer engine optimisation) makes your pages the clear, direct answer to the questions customers ask. GEO (generative engine optimisation) helps AI assistants such as ChatGPT, Gemini and Perplexity understand and recommend your business. The Complete plan covers all three.',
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
      'We look at how Google, ChatGPT, Gemini and Perplexity show your business today, and which competitors they show instead. You get the results on WhatsApp within 24 hours.',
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

const ORDER: SearchPlanId[] = ['seo', 'ai', 'complete'];

export default function SearchPricingPage() {
  return (
    <>
      <PageHero
        crumbs={[
          { name: 'Pricing', path: corePages.pricing.path },
          { name: 'SEO, AEO & GEO', path: page.path },
        ]}
        eyebrow="SEO, AEO & GEO plans"
        title="Get found on Google,"
        accent="and recommended by AI."
        lead="Your customers search on Google and ask ChatGPT, Gemini and Perplexity. Answer four quick questions to see the plan that fits your business, with a free check of where you stand today."
      >
        <ul className="chips" aria-label="In every plan">
          <li>
            <CheckIcon /> Free visibility check
          </li>
          <li>
            <CheckIcon /> Monthly report shows real results
          </li>
          <li>
            <CheckIcon /> Change or stop anytime
          </li>
        </ul>
      </PageHero>

      <section className="section section--tight" aria-label="Find your plan">
        <div className="container">
          <SearchPlanMaker />
        </div>
      </section>

      <section className="section" aria-labelledby="plans-h">
        <div className="container">
          <SectionHead
            id="plans-h"
            eyebrow="What each plan covers"
            title="Three plans, one goal: more customers finding you."
          />
          <div className="spm-cards">
            {ORDER.map((id) => {
              const p = searchPlans[id];
              return (
                <article
                  key={id}
                  className={`spm-card${id === 'complete' ? ' spm-card--top' : ''}`}
                >
                  <span className="spm-card__icon" aria-hidden="true">
                    {p.icon}
                  </span>
                  <h3>{p.name}</h3>
                  <p className="spm-card__goal">{p.goal}</p>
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

      <FAQSection
        title="SEO, AEO & GEO plans: common questions"
        items={faqs}
        where="search-pricing"
      />
      <CTABand title="Start with a free check." where="search-pricing" service="seo-services" />
    </>
  );
}
