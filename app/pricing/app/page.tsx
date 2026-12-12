import { QuotePage } from '@/components/pricing/QuotePage';
import { corePages } from '@/content/pages';
import { buildMetadata } from '@/lib/seo';

const page = corePages.appPricing;
export const metadata = buildMetadata(page);

export default function AppPricingPage() {
  return (
    <QuotePage
      flow="app"
      page={page}
      crumb="App cost"
      eyebrow="App Development Cost Calculator"
      title="Plan your app"
      accent="in four taps."
      lead="Tell us what your app should do. We send a fixed written quote, made for exactly your app. No guesswork, no hidden extras later."
      chips={['Android and iPhone', 'Fixed written quote', 'Code in your name']}
      serviceType="Mobile app development"
      service="mobile-app-development"
      faqs={[
        {
          question: 'How much does an app cost in India?',
          answer:
            'It depends on the screens, features and who uses it. A simple information or booking app costs far less than a marketplace with payments, chat and live tracking. That is why we quote each app in writing after your brief, so you pay for exactly what you need.',
        },
        {
          question: 'Will my app work on both Android and iPhone?',
          answer:
            'Yes. We build both from one codebase, so you get both apps without paying twice. We can also add a web version.',
        },
        {
          question: 'Who owns the app and the code?',
          answer:
            'You do. The code, the Play Store and App Store accounts and every login are in your name.',
        },
        {
          question: 'What happens after I send my brief?',
          answer:
            'We read it, ask anything that is unclear on WhatsApp or a short call, then send a fixed written quote with features, timeline and payment steps.',
        },
      ]}
    />
  );
}
