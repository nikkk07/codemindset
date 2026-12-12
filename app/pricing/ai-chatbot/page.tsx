import { LumiButton } from '@/components/lumi/LumiButton';
import { PricingTabs } from '@/components/pricing/PricingTabs';
import { QuoteMaker } from '@/components/pricing/QuoteMaker';
import { CTABand, FAQSection, SectionHead } from '@/components/ui/Blocks';
import { CheckIcon } from '@/components/ui/Icons';
import { JsonLd } from '@/components/ui/JsonLd';
import { PageHero } from '@/components/ui/PageHero';
import { corePages } from '@/content/pages';
import { inr } from '@/content/pricing';
import { CHATBOT_FEATURES, CHATBOT_PRICE } from '@/content/pricing-hub';
import type { FAQ } from '@/content/types';
import { isProduction } from '@/lib/env';
import { buildMetadata, graph, pricedServiceJsonLd } from '@/lib/seo';

const page = corePages.chatbotPricing;
export const metadata = buildMetadata(page);

const faqs: FAQ[] = [
  {
    question: 'How much does an AI chatbot for a website cost?',
    answer: `₹${inr(CHATBOT_PRICE)} at CodeMindset, for a chatbot trained on your business and installed on your website or app. It is free with any CodeMindset website.`,
  },
  {
    question: 'What makes it “agentic”?',
    answer:
      'A simple chatbot only answers. An agentic one also acts: it asks the right questions, guides the visitor to the right product, fills in the enquiry, books a call and sends the lead to you on WhatsApp.',
  },
  {
    question: 'Can I see it working before I buy?',
    answer:
      'Yes. Lumi, the assistant on this website, is built the same way. Ask it anything, in English, Hindi or Hinglish.',
  },
  {
    question: 'Will it make up prices or wrong answers?',
    answer:
      'It answers only from your own business details and is set up to never invent prices, offers or promises. When it is unsure, it hands the chat to you.',
  },
  {
    question: 'Does it work on my existing website?',
    answer:
      'Yes. It works on websites built on any platform, including WordPress and Shopify, and inside mobile apps.',
  },
];

export default function ChatbotPricingPage() {
  return (
    <>
      <JsonLd
        data={graph(
          pricedServiceJsonLd({
            name: 'AI chatbot for websites and apps',
            serviceType: 'AI chatbot development',
            description: page.description,
            path: page.path,
            offers: [{ name: 'Agentic AI chatbot', price: CHATBOT_PRICE }],
          }),
        )}
      />
      <PageHero
        crumbs={[
          { name: 'Pricing', path: corePages.pricing.path },
          { name: 'AI chatbot', path: page.path },
        ]}
        eyebrow="AI chatbot for your website or app"
        title="Your best salesperson,"
        accent="awake 24×7."
        lead={`An AI assistant that answers, guides and turns visitors into enquiries. Trained on your business, installed on your website or app, for ₹${inr(CHATBOT_PRICE)}.`}
      >
        <ul className="chips" aria-label="With every chatbot">
          <li>
            <CheckIcon /> English, Hindi and Hinglish
          </li>
          <li>
            <CheckIcon /> Leads sent to your WhatsApp
          </li>
          <li>
            <CheckIcon /> Free with any CodeMindset website
          </li>
        </ul>
      </PageHero>
      <PricingTabs current="chatbot" />

      <section className="section section--tight" aria-label="Try it">
        <div className="container">
          <div className="cb-try">
            <div>
              <h2>Don’t take our word for it. Talk to one.</h2>
              <p>Lumi, the assistant on this website, is built the same way. Ask it anything.</p>
            </div>
            <LumiButton className="btn btn--white btn--lg">Try Lumi now →</LumiButton>
          </div>
        </div>
      </section>

      <section className="section section--tight" aria-labelledby="cb-feats">
        <div className="container">
          <SectionHead
            id="cb-feats"
            eyebrow="What it does"
            title="Not a FAQ bot. An assistant that gets work done."
          />
          <div className="cb-feats">
            {CHATBOT_FEATURES.map((f) => (
              <article key={f.title} className="cb-feat">
                <span aria-hidden="true">{f.icon}</span>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--alt" aria-labelledby="cb-start">
        <div className="container">
          <SectionHead
            id="cb-start"
            eyebrow="Three taps"
            title="Tell us what it should do."
            lead="Your answers go with you to WhatsApp, so we start right away."
          />
          <QuoteMaker flowId="chatbot" track={isProduction()} />
        </div>
      </section>

      <FAQSection title="AI chatbot: common questions" items={faqs} where="chatbot-pricing" />
      <CTABand
        title="Want it on a new website?"
        where="chatbot-pricing"
        service="website-development"
        quoteLabel="See my website price"
        href="/pricing/#price-maker"
      />
    </>
  );
}
