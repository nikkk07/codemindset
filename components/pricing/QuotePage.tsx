import { PricingTabs } from '@/components/pricing/PricingTabs';
import { QuoteMaker } from '@/components/pricing/QuoteMaker';
import { CTABand, FAQSection } from '@/components/ui/Blocks';
import { CheckIcon } from '@/components/ui/Icons';
import { JsonLd } from '@/components/ui/JsonLd';
import { PageHero } from '@/components/ui/PageHero';
import { corePages } from '@/content/pages';
import type { IntentId } from '@/content/pricing-hub';
import type { FAQ } from '@/content/types';
import { isProduction } from '@/lib/env';
import { graph, serviceJsonLd } from '@/lib/seo';

/** A no-price pricing page: a 4-tap brief that ends in a fixed written quote on WhatsApp. */
export function QuotePage({
  flow,
  page,
  crumb,
  eyebrow,
  title,
  accent,
  lead,
  chips,
  faqs,
  serviceType,
  service,
}: {
  flow: 'app' | 'crm';
  page: (typeof corePages)[keyof typeof corePages];
  crumb: string;
  eyebrow: string;
  title: string;
  accent: string;
  lead: string;
  chips: string[];
  faqs: FAQ[];
  serviceType: string;
  service: string;
}) {
  return (
    <>
      <JsonLd
        data={graph(
          serviceJsonLd({
            name: serviceType,
            serviceType,
            description: page.description,
            path: page.path,
          }),
        )}
      />
      <PageHero
        crumbs={[
          { name: 'Pricing', path: corePages.pricing.path },
          { name: crumb, path: page.path },
        ]}
        eyebrow={eyebrow}
        title={title}
        accent={accent}
        lead={lead}
      >
        <ul className="chips" aria-label="With every project">
          {chips.map((c) => (
            <li key={c}>
              <CheckIcon /> {c}
            </li>
          ))}
        </ul>
      </PageHero>
      <PricingTabs current={flow as IntentId} />
      <section className="section section--tight" aria-label="Plan your project">
        <div className="container">
          <QuoteMaker flowId={flow} track={isProduction()} />
        </div>
      </section>
      <FAQSection title={`${crumb}: common questions`} items={faqs} where={`${flow}-pricing`} />
      <CTABand title="Prefer to talk it through?" where={`${flow}-pricing`} service={service} />
    </>
  );
}
