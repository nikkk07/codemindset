/**
 * The Pricing Hub (owner-approved 2026-12-12): one question, "What are you looking for?", then the
 * right calculator. Websites, Search Growth and AI chatbots show prices; apps, CRMs and software
 * get a 4-tap brief and a fixed written quote (owner: no prices for those).
 */

export type IntentId = 'website' | 'search' | 'chatbot' | 'app' | 'crm' | 'unsure';

export interface Intent {
  id: IntentId;
  icon: string;
  title: string;
  line: string;
  tab: string;
  cta: string;
  /** Real logo images shown instead of the emoji. */
  logos?: string[];
  /** Missing for "Not sure", which opens Lumi. */
  href?: string;
  badge?: string;
}

export const INTENTS: Intent[] = [
  {
    id: 'website',
    logos: ['/brand/platforms/web.png'],
    icon: '🌐',
    title: 'Website',
    line: 'Business site, online store or landing page',
    tab: 'Website',
    cta: 'See my price',
    href: '/pricing/#price-maker',
    badge: 'Most chosen',
  },
  {
    id: 'search',
    icon: '🔎',
    title: 'Get found on Google & AI',
    line: 'SEO, AEO and GEO plans',
    tab: 'SEO & AI search',
    cta: 'Find my plan',
    href: '/pricing/seo-aeo-geo/',
  },
  {
    id: 'chatbot',
    logos: ['/brand/platforms/chatbot.png'],
    icon: '🤖',
    title: 'AI chatbot',
    line: 'An AI assistant for your website or app',
    tab: 'AI chatbot',
    cta: 'See what it does',
    href: '/pricing/ai-chatbot/',
  },
  {
    id: 'app',
    logos: ['/brand/platforms/android.png', '/brand/platforms/apple.png'],
    icon: '📱',
    title: 'Mobile app',
    line: 'Android and iOS apps',
    tab: 'App',
    cta: 'Plan my app',
    href: '/pricing/app/',
  },
  {
    id: 'crm',
    logos: ['/brand/platforms/crm.png'],
    icon: '📊',
    title: 'CRM & business software',
    line: 'Leads, customers, orders and teams',
    tab: 'CRM & software',
    cta: 'Plan my CRM',
    href: '/pricing/crm/',
  },
  {
    id: 'unsure',
    logos: ['/brand/codemindset-mark.webp'],
    icon: '✨',
    title: 'Not sure yet?',
    line: 'Lumi asks two questions and points you to the right one',
    tab: 'Ask Lumi',
    cta: 'Ask Lumi',
  },
];

const KEY = 'cm-intent';

export function rememberIntent(id: IntentId) {
  try {
    if (id !== 'unsure') localStorage.setItem(KEY, id);
  } catch {
    /* storage can be blocked */
  }
}

export function readIntent(): IntentId | null {
  try {
    const v = localStorage.getItem(KEY);
    return INTENTS.some((i) => i.id === v) ? (v as IntentId) : null;
  } catch {
    return null;
  }
}

/* ---------------- The AI chatbot (₹10,000) ---------------- */

export const CHATBOT_PRICE = 10_000;

export const CHATBOT_FEATURES = [
  {
    icon: '🧠',
    title: 'Knows your business',
    text: 'Trained on your services, prices, policies and FAQs. It answers like your best salesperson.',
  },
  {
    icon: '🧭',
    title: 'Guides, not just answers',
    text: 'Asks one question at a time and leads each visitor to the right product or service.',
  },
  {
    icon: '📝',
    title: 'Fills the enquiry for them',
    text: 'Collects the details while chatting, then sends the lead to you on WhatsApp and your CRM.',
  },
  {
    icon: '🗣️',
    title: 'English, Hindi and Hinglish',
    text: 'Replies in the language your customer writes in.',
  },
  {
    icon: '📅',
    title: 'Books calls and appointments',
    text: 'Offers a time, takes the booking and confirms it.',
  },
  {
    icon: '🙋',
    title: 'Hands over to a person',
    text: 'When a customer wants a human, it passes the chat to you with the full context.',
  },
  {
    icon: '🛡️',
    title: 'Safe by design',
    text: 'Never invents prices or promises, blocks spam and stays on your topics.',
  },
  {
    icon: '📊',
    title: 'Shows what customers ask',
    text: 'See the questions people ask most, so you know what to sell and what to explain.',
  },
];

/* ---------------- Quote briefs (no prices) ---------------- */

export interface QuoteOption {
  id: string;
  label: string;
  icon: string;
  note?: string;
  /** Official platform logos shown instead of the emoji (files in /brand/platforms/). */
  logos?: ('android' | 'apple' | 'web')[];
}

export interface QuoteStep {
  id: string;
  question: string;
  sub: string;
  multi?: boolean;
  options: QuoteOption[];
}

export interface QuoteFlow {
  id: 'app' | 'crm' | 'chatbot';
  name: string;
  /** Service hub slug, for the CRM lead. */
  service: string;
  steps: QuoteStep[];
}

const WHEN: QuoteStep = {
  id: 'when',
  question: 'When do you need it?',
  sub: 'So we plan the team around your date.',
  options: [
    { id: 'asap', label: 'As soon as possible', icon: '⚡' },
    { id: '1-2m', label: 'In 1–2 months', icon: '📅' },
    { id: '3m', label: 'In 3 months or more', icon: '🗓️' },
    { id: 'exploring', label: 'Just exploring', icon: '🔭' },
  ],
};

export const QUOTE_FLOWS: Record<QuoteFlow['id'], QuoteFlow> = {
  app: {
    id: 'app',
    name: 'Mobile app',
    service: 'mobile-app-development',
    steps: [
      {
        id: 'kind',
        question: 'What kind of app?',
        sub: 'Pick the closest one.',
        options: [
          { id: 'shop', label: 'Shopping or ordering', icon: '🛍️' },
          { id: 'booking', label: 'Bookings or appointments', icon: '📅' },
          { id: 'delivery', label: 'Delivery or service at home', icon: '🛵' },
          { id: 'learning', label: 'Learning or coaching', icon: '🎓' },
          { id: 'business', label: 'Tool for my team', icon: '🧰' },
          { id: 'other', label: 'Something new', icon: '💡' },
        ],
      },
      {
        id: 'platforms',
        question: 'Where should it work?',
        sub: 'One codebase covers both phones.',
        options: [
          {
            id: 'both',
            label: 'Android and iPhone',
            icon: '📱',
            note: 'Most chosen',
            logos: ['android', 'apple'],
          },
          { id: 'android', label: 'Android only', icon: '📱', logos: ['android'] },
          { id: 'iphone', label: 'iPhone only', icon: '📱', logos: ['apple'] },
          { id: 'web', label: 'Phones and a web version', icon: '🌐', logos: ['web'] },
        ],
      },
      {
        id: 'features',
        question: 'What must it have?',
        sub: 'Tap all that apply.',
        multi: true,
        options: [
          { id: 'login', label: 'Login and profiles', icon: '👤' },
          { id: 'payments', label: 'Online payments', icon: '💳' },
          { id: 'notifications', label: 'Notifications', icon: '🔔' },
          { id: 'chat', label: 'Chat', icon: '💬' },
          { id: 'maps', label: 'Maps and location', icon: '📍' },
          { id: 'admin', label: 'Admin panel', icon: '🗂️' },
          { id: 'ai', label: 'AI assistant', icon: '🤖' },
          { id: 'unsure', label: 'Not sure, suggest', icon: '✨' },
        ],
      },
      WHEN,
    ],
  },
  crm: {
    id: 'crm',
    name: 'CRM & business software',
    service: 'crm-whatsapp-integration',
    steps: [
      {
        id: 'manage',
        question: 'What should it manage?',
        sub: 'Tap all that apply.',
        multi: true,
        options: [
          { id: 'leads', label: 'Leads and sales', icon: '🎯' },
          { id: 'customers', label: 'Customers and follow-ups', icon: '🤝' },
          { id: 'orders', label: 'Orders and stock', icon: '📦' },
          { id: 'bookings', label: 'Bookings', icon: '📅' },
          { id: 'team', label: 'Staff and tasks', icon: '👥' },
          { id: 'billing', label: 'Invoices and payments', icon: '🧾' },
        ],
      },
      {
        id: 'team',
        question: 'How many people will use it?',
        sub: 'A rough number is fine.',
        options: [
          { id: '1-5', label: '1 to 5', icon: '🙂' },
          { id: '6-20', label: '6 to 20', icon: '👥' },
          { id: '21-50', label: '21 to 50', icon: '🏢' },
          { id: '50+', label: 'More than 50', icon: '🏙️' },
        ],
      },
      {
        id: 'connect',
        question: 'What should it connect with?',
        sub: 'Tap all that apply.',
        multi: true,
        options: [
          { id: 'whatsapp', label: 'WhatsApp', icon: '💬' },
          { id: 'website', label: 'Website forms', icon: '🌐' },
          { id: 'email', label: 'Email', icon: '✉️' },
          { id: 'payments', label: 'Payments', icon: '💳' },
          { id: 'excel', label: 'My Excel sheets', icon: '📄' },
          { id: 'app', label: 'A mobile app', icon: '📱' },
        ],
      },
      WHEN,
    ],
  },
  chatbot: {
    id: 'chatbot',
    name: 'AI chatbot',
    service: 'ai-chatbots-automation',
    steps: [
      {
        id: 'where',
        question: 'Where will it live?',
        sub: 'It works the same on both.',
        options: [
          { id: 'website', label: 'My website', icon: '🌐' },
          { id: 'app', label: 'My app', icon: '📱' },
          { id: 'both', label: 'Website and app', icon: '✨' },
        ],
      },
      {
        id: 'jobs',
        question: 'What should it do?',
        sub: 'Tap all that apply.',
        multi: true,
        options: [
          { id: 'answer', label: 'Answer questions 24×7', icon: '💬' },
          { id: 'leads', label: 'Collect enquiries', icon: '📝' },
          { id: 'guide', label: 'Guide to the right product', icon: '🧭' },
          { id: 'book', label: 'Book calls or appointments', icon: '📅' },
          { id: 'support', label: 'Help existing customers', icon: '🛟' },
        ],
      },
      {
        id: 'languages',
        question: 'Which languages?',
        sub: 'Tap all that apply.',
        multi: true,
        options: [
          { id: 'en', label: 'English', icon: '🇬🇧' },
          { id: 'hi', label: 'Hindi', icon: '🇮🇳' },
          { id: 'hinglish', label: 'Hinglish', icon: '💬' },
          { id: 'more', label: 'Other Indian languages', icon: '🗣️' },
        ],
      },
    ],
  },
};

export type QuoteAnswers = Record<string, string[]>;

/** Readable lines for WhatsApp and the CRM. */
export function briefLines(flow: QuoteFlow, a: QuoteAnswers) {
  return flow.steps.map((s) => ({
    label: s.question.replace(/\?$/, ''),
    value:
      (a[s.id] ?? [])
        .map((id) => s.options.find((o) => o.id === id)?.label)
        .filter(Boolean)
        .join(', ') || 'Not answered',
  }));
}

export function briefMessage(flow: QuoteFlow, a: QuoteAnswers, id: string, name = '') {
  const price = flow.id === 'chatbot' ? `\nPrice: ₹${CHATBOT_PRICE.toLocaleString('en-IN')}` : '';
  return [
    `Hi CodeMindset${name ? `, I'm ${name}` : ''}. Here is my ${flow.name.toLowerCase()} brief.`,
    `*${flow.name} · ${id}*${price}`,
    '━━━━━━━━━━',
    ...briefLines(flow, a).map((l) => `• *${l.label}:* ${l.value}`),
    '━━━━━━━━━━',
    flow.id === 'chatbot' ? 'Please get it started.' : 'Please send my fixed written quote.',
  ].join('\n');
}
