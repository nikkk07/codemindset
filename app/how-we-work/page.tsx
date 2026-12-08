import { ProcessStory, type StoryStep } from '@/components/process/ProcessStory';
import { CTABand, FAQSection } from '@/components/ui/Blocks';
import { PageHero } from '@/components/ui/PageHero';
import { Promises } from '@/components/ui/Promises';
import { corePages } from '@/content/pages';
import type { FAQ } from '@/content/types';
import { buildMetadata } from '@/lib/seo';

const page = corePages.process;
export const metadata = buildMetadata(page);

/** What actually happens at each step, in plain words. The chats are labelled examples. */
const steps: StoryStep[] = [
  {
    title: 'Tell us what you need',
    answer: 'A short call or WhatsApp chat about your business. No technical brief needed.',
    you: 'Tell us what isn’t working, in your own words.',
    we: 'Ask the right questions and suggest the simplest fix.',
    get: 'A clear picture of what to build, and what to skip.',
    chat: [
      { from: 'you', text: 'We keep missing enquiries when the shop gets busy.' },
      {
        from: 'us',
        text: 'Got it. Could you send two or three sites you like? We’ll suggest the simplest fix.',
      },
    ],
  },
  {
    title: 'Get a fixed quote',
    answer: 'A free written quote with the scope, what isn’t included and the delivery date.',
    you: 'Read it and ask anything. There’s no obligation.',
    we: 'Write it in plain words, and suggest a smaller first step if anything is unclear.',
    get: 'One fixed price. New requests are quoted separately, only if you agree.',
    chat: [
      {
        from: 'us',
        text: 'Here’s your quote: scope, exclusions, delivery date and payment schedule.',
      },
      { from: 'you', text: 'All clear. Let’s start.' },
    ],
  },
  {
    title: 'See it as we build',
    answer: 'You check working previews on your own phone and computer while we build.',
    you: 'Review the previews and tell us what to change.',
    we: 'Share progress in plain words: what’s done, what’s next, what we need from you.',
    get: 'No surprises. Nothing goes live until you approve it.',
    chat: [
      { from: 'us', text: 'Your preview is ready. Try booking a slot on your phone.' },
      { from: 'you', text: 'Looks great! Can the button be bigger?' },
      { from: 'us', text: 'Done. Refresh the preview.' },
    ],
  },
  {
    title: 'Launch and handover',
    answer:
      'We test on real phones, go live, and hand over the domain, code, hosting and every login in your name.',
    you: 'Give the final go-ahead.',
    we: 'Test, set up Google basics and analytics, then launch.',
    get: 'Full ownership, plus a short walkthrough for your team.',
    chat: [
      { from: 'us', text: 'You’re live! Every login is now in your name.' },
      { from: 'you', text: 'Thank you, team.' },
    ],
  },
  {
    title: 'Support after launch',
    answer: 'Fixes, updates and new features when you need them, on terms agreed in your quote.',
    you: 'Message us when something needs to change.',
    we: 'Fix, update and keep things secure. Optional monthly care adds backups and a short report.',
    get: 'A team that’s still here after launch.',
    chat: [
      { from: 'you', text: 'Can we add a festive offer banner?' },
      { from: 'us', text: 'Sure. We’ll share a preview first.' },
    ],
  },
];

const faqs: FAQ[] = [
  {
    question: 'How does payment work?',
    answer:
      'We write the payment schedule into your quote before any work starts, so you know exactly what is due and when.',
  },
  {
    question: 'What do you need from me?',
    answer:
      'Your logo, photos and basic business details, and someone who can answer questions and review previews. If you do not have content, we can write it.',
  },
  {
    question: 'What if I want changes after we start?',
    answer:
      'Tell us. Anything outside the agreed scope is quoted separately and made only after you agree.',
  },
  {
    question: 'Is the quote free?',
    answer:
      'Yes. The written quote is free and there is no obligation. You decide whether to go ahead.',
  },
  {
    question: 'Do I need technical knowledge to work with you?',
    answer:
      'No. Tell us what you need in your own words. Screenshots or examples you like help, but a technical brief is not needed.',
  },
  {
    question: 'Can I see the work before it goes live?',
    answer:
      'Yes. You review working previews throughout, and nothing goes live until you approve it.',
  },
];

export default function HowWeWorkPage() {
  return (
    <>
      <PageHero
        crumbs={[{ name: 'How we work', path: page.path }]}
        eyebrow="How we work"
        title="Clear steps,"
        accent="no surprises."
        lead="A CodeMindset project runs in five steps: a short call, a fixed written quote, previews while we build, launch with full handover, and support after. You approve everything before it goes live."
      />
      <section className="section" aria-labelledby="steps-title">
        <div className="container">
          <div className="ap-head">
            <p className="ap-eyebrow">Step by step</p>
            <h2 id="steps-title">How does a CodeMindset project work?</h2>
            <p>
              Five steps, from your first message to life after launch. Here’s who does what at each
              one.
            </p>
          </div>
          <ProcessStory steps={steps} />
        </div>
      </section>
      <Promises />
      <FAQSection title="Questions about working with us" items={faqs} where="process" />
      <CTABand where="process" title="Ready to start? Tell us what you need." />
    </>
  );
}
