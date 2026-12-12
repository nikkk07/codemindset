import { QuotePage } from '@/components/pricing/QuotePage';
import { corePages } from '@/content/pages';
import { buildMetadata } from '@/lib/seo';

const page = corePages.crmPricing;
export const metadata = buildMetadata(page);

export default function CrmPricingPage() {
  return (
    <QuotePage
      flow="crm"
      page={page}
      crumb="CRM cost"
      eyebrow="Custom CRM & software cost"
      title="A CRM built around"
      accent="how you work."
      lead="Tell us what it should manage and connect with. We send a fixed written quote for a CRM made for your business, not a software subscription you bend to fit."
      chips={['Built for your process', 'Fixed written quote', 'Data in your name']}
      serviceType="Custom CRM development"
      service="crm-whatsapp-integration"
      faqs={[
        {
          question: 'How much does a custom CRM cost in India?',
          answer:
            'It depends on what it manages, how many people use it and what it connects with. A lead and follow-up CRM for a small team costs far less than one with orders, stock, billing and an app. We quote each CRM in writing after your brief.',
        },
        {
          question: 'Why custom instead of a ready-made CRM?',
          answer:
            'Ready-made CRMs charge every month for every user, and you bend your work to fit them. A custom CRM follows your process, connects with WhatsApp and your website, and you own it.',
        },
        {
          question: 'Can it connect with WhatsApp and my website?',
          answer:
            'Yes. Enquiries from your website and WhatsApp can land in the CRM automatically, with reminders for follow-ups.',
        },
        {
          question: 'Can you move my data from Excel?',
          answer:
            'Yes. We import your existing sheets so you start with all your customers in place.',
        },
      ]}
    />
  );
}
