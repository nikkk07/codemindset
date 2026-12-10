import type { FAQ } from './types';

/**
 * Pricing for the Price Maker (owner-confirmed structure, 2026-12-10). Prices are final amounts:
 * CodeMindset is not GST-registered, so no GST is added. Third-party platforms (Hostinger, Shopify)
 * charge their own GST, shown on their lines. Every number lives here; the calculator, the reveal
 * card and the CRM all read from this file.
 */

export const PRICES_UPDATED = '2026-12-10';

/* ---------------- Step 1: business type ---------------- */

export interface Category {
  id: string;
  label: string;
  hi?: string;
  icon: string;
  /** Words people type, for the search box. */
  keywords: string;
  /** What leaders in this field do online: shown after they pick it. */
  insight: string;
  /** Pages we would suggest. */
  pages: number;
  /** Which goals to pre-select in step 2. */
  goals: GoalId[];
}

const c = (
  id: string,
  label: string,
  icon: string,
  keywords: string,
  insight: string,
  pages: number,
  goals: GoalId[],
  hi?: string,
): Category => ({ id, label, icon, keywords, insight, pages, goals, hi });

export const categories: Category[] = [
  /* The eight most common, shown as tiles. */
  c(
    'shop',
    'Shop or retail store',
    '🛍️',
    'shop store retail kirana mobile electronics clothes boutique dukan',
    'Stores that lead online let customers see products and order on WhatsApp in one tap.',
    6,
    ['calls', 'showcase'],
    'दुकान / रिटेल स्टोर',
  ),
  c(
    'restaurant',
    'Restaurant or café',
    '🍽️',
    'restaurant cafe food cloud kitchen bakery sweets dhaba catering',
    'Top restaurants put the menu, photos and a one-tap order or table booking on the first screen.',
    5,
    ['calls', 'showcase', 'bookings'],
    'रेस्टोरेंट / कैफ़े',
  ),
  c(
    'clinic',
    'Clinic or doctor',
    '🩺',
    'clinic doctor hospital dentist physio diagnostic lab health',
    'Leading clinics make booking an appointment effortless and answer common questions before the visit.',
    7,
    ['calls', 'bookings', 'showcase'],
    'क्लिनिक / डॉक्टर',
  ),
  c(
    'education',
    'School or coaching',
    '🎓',
    'school coaching tuition institute academy college classes training education',
    'Top institutes show results, courses and fees clearly, and take admission enquiries 24×7.',
    10,
    ['calls', 'showcase', 'blog'],
    'स्कूल / कोचिंग',
  ),
  c(
    'salon',
    'Salon, spa or gym',
    '💇',
    'salon spa gym fitness yoga beauty parlour makeup studio',
    'The busiest studios let clients pick a service and book a slot in seconds.',
    6,
    ['calls', 'bookings', 'showcase'],
    'सैलून / स्पा / जिम',
  ),
  c(
    'realestate',
    'Real estate',
    '🏢',
    'real estate property builder broker developer flats plots',
    'Top developers show every project with photos, floor plans and a quick site-visit request.',
    10,
    ['calls', 'showcase'],
    'रियल एस्टेट',
  ),
  c(
    'professional',
    'Consultant, CA or lawyer',
    '💼',
    'consultant ca chartered accountant lawyer advocate tax finance insurance',
    'Trusted firms explain each service in plain words and make the first call easy to book.',
    8,
    ['calls', 'showcase', 'bookings'],
    'कंसल्टेंट / CA / वकील',
  ),
  c(
    'ngo',
    'NGO or trust',
    '🤝',
    'ngo trust foundation charity society nonprofit donation',
    'Respected NGOs show their impact with real stories and make donating simple and safe.',
    8,
    ['showcase', 'payments', 'blog'],
    'NGO / ट्रस्ट',
  ),
  /* More, found by searching. */
  c(
    'manufacturer',
    'Manufacturer or exporter',
    '🏭',
    'manufacturer factory exporter industrial machinery b2b supplier wholesale',
    'Leading manufacturers present products with specs and take bulk enquiries from buyers anywhere.',
    12,
    ['calls', 'showcase'],
  ),
  c(
    'travel',
    'Travel or tour agency',
    '✈️',
    'travel tour agency holiday packages taxi cab trekking',
    'Top agencies show packages and itineraries, and take bookings on WhatsApp.',
    10,
    ['calls', 'showcase', 'bookings'],
  ),
  c(
    'hotel',
    'Hotel or homestay',
    '🏨',
    'hotel homestay resort guest house hostel',
    'Hotels that book direct show rooms, prices and reviews, and skip the commission apps.',
    7,
    ['calls', 'showcase', 'bookings'],
  ),
  c(
    'events',
    'Wedding or event planner',
    '💐',
    'wedding event planner decorator caterer banquet',
    'Top planners let their best work do the talking, with a gallery and a quick enquiry form.',
    6,
    ['calls', 'showcase'],
  ),
  c(
    'photographer',
    'Photographer or creative studio',
    '📸',
    'photographer studio designer artist portfolio creative video',
    'Leading creatives show a fast, beautiful portfolio and make enquiring effortless.',
    5,
    ['showcase', 'calls'],
  ),
  c(
    'automobile',
    'Car or bike dealer, garage',
    '🚗',
    'car bike showroom dealer garage workshop service automobile',
    'Top dealers list vehicles with prices and take test-drive and service bookings online.',
    8,
    ['calls', 'showcase', 'bookings'],
  ),
  c(
    'startup',
    'Startup or tech company',
    '🚀',
    'startup saas tech software app company it',
    'Leading startups explain the product in one line, show proof, and capture demo requests.',
    8,
    ['showcase', 'calls', 'blog'],
  ),
  c(
    'agency',
    'Marketing or digital agency',
    '📣',
    'marketing agency digital seo social media advertising branding',
    'Top agencies lead with results and case studies, and turn visitors into booked calls.',
    10,
    ['showcase', 'calls', 'blog'],
  ),
  c(
    'fashion',
    'Fashion or jewellery brand',
    '💎',
    'fashion clothing jewellery jewelry saree ethnic brand accessories',
    'Leading brands sell with beautiful product pages and checkout in a few taps.',
    8,
    ['showcase', 'sell'],
  ),
  c(
    'food-brand',
    'Food or FMCG brand',
    '🥫',
    'food brand fmcg snacks spices organic dairy beverages pickles',
    'Growing food brands sell direct online and build trust with ingredients and reviews.',
    8,
    ['showcase', 'sell'],
  ),
  c(
    'home-services',
    'Home services',
    '🛠️',
    'plumber electrician carpenter cleaning pest control ac repair packers movers',
    'The most-called local services show areas served, prices and a big call button.',
    5,
    ['calls', 'bookings'],
  ),
  c(
    'logistics',
    'Logistics or transport',
    '🚚',
    'logistics transport courier cargo freight trucking warehouse',
    'Top logistics firms show routes and coverage, and take quote requests in a minute.',
    8,
    ['calls', 'showcase'],
  ),
  c(
    'religious',
    'Temple or religious trust',
    '🛕',
    'temple mandir gurudwara church mosque religious ashram',
    'Well-run trusts share timings and events, and accept donations online safely.',
    6,
    ['showcase', 'payments'],
  ),
  c(
    'personal',
    'Personal brand or portfolio',
    '✨',
    'personal brand portfolio influencer coach speaker author freelancer resume',
    'Strong personal brands tell one clear story and make it easy to work with them.',
    4,
    ['showcase', 'calls'],
  ),
  c(
    'news',
    'News, blog or magazine',
    '📰',
    'news blog magazine media publication articles content',
    'Leading publications load fast, read well on mobile, and rank on Google and AI.',
    15,
    ['blog', 'showcase'],
  ),
  c(
    'pharmacy',
    'Pharmacy or medical store',
    '💊',
    'pharmacy chemist medical store medicines',
    'Trusted pharmacies make ordering on WhatsApp simple and show timings and delivery areas.',
    5,
    ['calls', 'showcase'],
  ),
  c(
    'agri',
    'Agriculture or dairy',
    '🌾',
    'agriculture farm dairy seeds fertilizer nursery organic',
    'Leading agri businesses show products and prices clearly and take orders by phone or WhatsApp.',
    6,
    ['calls', 'showcase'],
  ),
  c(
    'construction',
    'Construction or architecture',
    '🏗️',
    'construction contractor architect interior design civil',
    'Top firms let finished projects speak for them, with a quick quote request.',
    8,
    ['calls', 'showcase'],
  ),
  c(
    'other',
    'Something else',
    '🌟',
    'other business',
    'Every market has a leader online. Let’s make it you.',
    6,
    ['calls', 'showcase'],
    'कुछ और',
  ),
];

export const TOP_CATEGORIES = 8;

/* ---------------- Step 2: what the website should do ---------------- */

export type GoalId = 'calls' | 'showcase' | 'bookings' | 'sell' | 'payments' | 'blog';

export const goals: { id: GoalId; label: string; hi: string; icon: string }[] = [
  {
    id: 'calls',
    label: 'Bring calls & WhatsApp enquiries',
    hi: 'कॉल और WhatsApp पूछताछ लाए',
    icon: '📞',
  },
  { id: 'showcase', label: 'Show my work & reviews', hi: 'मेरा काम और रिव्यू दिखाए', icon: '⭐' },
  { id: 'bookings', label: 'Take bookings & appointments', hi: 'बुकिंग और अपॉइंटमेंट ले', icon: '📅' },
  { id: 'sell', label: 'Sell products online', hi: 'ऑनलाइन प्रोडक्ट बेचे', icon: '🛒' },
  { id: 'payments', label: 'Accept payments (UPI & cards)', hi: 'पेमेंट ले (UPI और कार्ड)', icon: '💳' },
  { id: 'blog', label: 'Publish articles & news', hi: 'आर्टिकल और न्यूज़ पब्लिश करे', icon: '📝' },
];

/* ---------------- Step 3: where the customers are ---------------- */

export type Reach = 'city' | 'india' | 'world';
export const reaches: {
  id: Reach;
  label: string;
  hi: string;
  icon: string;
  note: string;
  noteHi: string;
}[] = [
  {
    id: 'city',
    label: 'In my city',
    hi: 'मेरे शहर में',
    icon: '📍',
    note: 'Google Maps and “near me” searches.',
    noteHi: 'Google Maps और “near me” सर्च।',
  },
  {
    id: 'india',
    label: 'All over India',
    hi: 'पूरे भारत में',
    icon: '🇮🇳',
    note: 'Ranking in searches across India.',
    noteHi: 'पूरे भारत में, हिंदी और अंग्रेज़ी में।',
  },
  {
    id: 'world',
    label: 'Worldwide',
    hi: 'दुनिया भर में',
    icon: '🌍',
    note: 'A .com address and international search.',
    noteHi: '.com पता और दुनिया भर की सर्च।',
  },
];

/* ---------------- Step 5: free power-ups (₹0 to build, ₹0 a year) ---------------- */

export const powerUps: { id: string; label: string; hi: string; icon: string; info: string }[] = [
  {
    id: 'ai',
    label: 'AI assistant that answers 24×7',
    hi: '24×7 जवाब देने वाला AI असिस्टेंट',
    icon: '🤖',
    info: 'Answers customer questions on your website day and night, using your own business details.',
  },
  {
    id: 'content',
    label: 'Ranking content, written for you',
    hi: 'रैंक करने वाला कंटेंट',
    icon: '✍️',
    info: 'Pages written by our team to answer what your customers search on Google and AI assistants.',
  },
  {
    id: 'languages',
    label: 'Hindi + English',
    hi: 'हिंदी + अंग्रेज़ी',
    icon: '🗣️',
    info: 'Your website in two languages, so every customer reads it the way they prefer.',
  },
  {
    id: 'email',
    label: 'Business email (you@yourbrand.in)',
    hi: 'बिज़नेस ईमेल',
    icon: '✉️',
    info: 'Up to 5 mailboxes on your own domain (Zoho Mail free plan; works in the browser and the Zoho app).',
  },
  {
    id: 'logo',
    label: 'Logo & brand colours',
    hi: 'लोगो और ब्रांड रंग',
    icon: '🎨',
    info: 'A clean logo and colour set that make your brand look established everywhere.',
  },
  {
    id: 'visibility',
    label: 'Google & AI visibility pack',
    hi: 'Google और AI विज़िबिलिटी',
    icon: '🔎',
    info: 'SEO, AEO, GEO and LLMO: the setup that helps Google, ChatGPT, Gemini and Perplexity understand and recommend you.',
  },
];

/* ---------------- Step 6: platform ---------------- */

export type PlatformId = 'custom' | 'wordpress' | 'shopify';

export interface Platform {
  id: PlatformId;
  label: string;
  tag: string;
  why: string;
  /** What the customer pays the provider directly (shown as its own line). */
  fee: string;
  yearly: string;
  /** Paid to the provider in year one, including their GST (approximate). */
  firstYearCost: number;
  /** Short label for that cost. */
  costNote: string;
}

export const platforms: Platform[] = [
  {
    id: 'custom',
    label: 'Custom-built',
    tag: 'Recommended',
    why: 'Fastest loading and fully yours, hosted free on your own Cloudflare account.',
    fee: '₹0 hosting',
    yearly: '₹0 hosting',
    firstYearCost: 0,
    costNote: '₹0 hosting, forever',
  },
  {
    id: 'wordpress',
    label: 'WordPress',
    tag: 'Easy to edit',
    why: 'The world’s most-used website platform. Needs paid hosting, in your name.',
    fee: 'Hostinger hosting ₹3,312 + 18% GST for 4 years, paid to Hostinger',
    yearly: 'Hostinger hosting ₹289/month + GST after the first 4 years',
    firstYearCost: 3908,
    costNote: 'Hostinger hosting, 4 years paid upfront',
  },
  {
    id: 'shopify',
    label: 'Shopify',
    tag: 'Store platform',
    why: 'A popular managed store platform. Monthly subscription, in your name.',
    fee: 'Shopify Basic about ₹1,499/month + 18% GST, plus about 2% per sale',
    yearly: 'Shopify Basic about ₹1,499/month + GST',
    firstYearCost: 21226,
    costNote: 'Shopify Basic, 12 months + GST, plus ~2% per sale',
  },
];

/* ---------------- Domains (at cost, no markup) ---------------- */

/**
 * Yearly renewal including 18% GST, at registrar list price (Hostinger India, 2026-12-04:
 * .in ₹899, .com ₹1,499 before GST). 0 = price confirmed on request. First year is free with a website.
 */
export const domainPrices: { tld: string; price: number }[] = [
  { tld: 'in', price: 1061 },
  { tld: 'com', price: 1769 },
  { tld: 'co.in', price: 0 },
  { tld: 'net', price: 0 },
  { tld: 'org', price: 0 },
  { tld: 'app', price: 0 },
  { tld: 'online', price: 0 },
  { tld: 'store', price: 0 },
];

/* ---------------- Optional care plans (from year two) ---------------- */

export const carePlans = [
  {
    id: 'care',
    name: 'Care',
    price: 4999,
    includes: ['Changes whenever you need them', 'Fixes and security updates', 'Weekly backups'],
  },
  {
    id: 'priority',
    name: 'Priority Care',
    price: 9999,
    includes: [
      'Everything in Care',
      'Fresh content every month',
      'Speed & SEO report',
      'Same-day replies',
    ],
  },
];

/* ---------------- The six "included" chips (each with an ⓘ) ---------------- */

export const included: { label: string; info: string }[] = [
  {
    label: 'Fast on every phone',
    info: 'Built to pass Google’s Core Web Vitals, the speed checks Google uses in ranking.',
  },
  {
    label: 'Secure (HTTPS)',
    info: 'SSL, security headers and spam protection, so visitors and forms stay safe.',
  },
  {
    label: 'Found on Google & AI',
    info: 'Google Search Console, GA4 analytics, schema, sitemap and llms.txt, set up and verified.',
  },
  {
    label: 'UPI QR & order button',
    info: 'Customers can pay or order on WhatsApp straight from your website, even on the first plan.',
  },
  {
    label: '100% yours',
    info: 'Domain, code, hosting and every login are in your name. You can move anytime.',
  },
  {
    label: '1 year of care',
    info: '12 months of free support and changes after launch. We don’t stop until you love it.',
  },
];

/* ---------------- Price rules ---------------- */

/** Rounds to a price ending in 499 or 999. */
export const charm = (n: number) => Math.max(499, Math.round(n / 500) * 500 - 1);

/** Business & blog websites, by number of pages. */
export function pagesPrice(pages: number): number {
  const p = Math.max(1, Math.round(pages));
  if (p === 1) return 3499;
  if (p <= 5) return 4999 + 500 * (p - 2);
  if (p <= 9) return 7499 + 500 * (p - 6);
  if (p <= 15) return 9999;
  if (p <= 30) return 12999;
  if (p < 50) return charm(12999 + 350 * (p - 30));
  if (p === 50) return 19999;
  return 19999 + 3500 * Math.ceil((p - 50) / 10);
}

/** Service business websites (bookings or payments), by pages: up to 10, then to a ₹29,999 cap. */
export function servicePrice(pages: number): number {
  const p = Math.max(1, Math.round(pages));
  if (p <= 10) return 21999;
  return Math.min(29999, charm(21999 + 400 * (p - 10)));
}

/** E-commerce websites, by number of products (above 1,000: a written quote). */
export function storePrice(products: number): number {
  const n = Math.max(1, Math.round(products));
  if (n <= 50) return 24999;
  if (n <= 250) return charm(24999 + 50 * (n - 50));
  return Math.min(49999, charm(34999 + 20 * (n - 250)));
}

export const REDESIGN_OFF = 0.2;
export const SUPPORT_OFF = 0.1;
export const NEXT_SERVICE_OFF = 0.2;

export const pagePicks = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100];
export const productPicks = [10, 25, 50, 100, 150, 200, 250, 400, 600, 800, 1000];

export const pricingFaqs: FAQ[] = [
  {
    question: 'How much does a website cost in India with CodeMindset?',
    answer:
      'It depends on what your website must do and how big it is: a landing page, a business website, a service business website with bookings, or an e-commerce website. Answer six quick questions in the Price Maker to see your exact price, with the first-year domain, hosting and SSL included and nothing hidden.',
  },
  {
    question: 'Is GST added to the price?',
    answer:
      'No. The price you see is the final amount you pay us, with a simple UPI receipt. Only third-party platforms such as Hostinger or Shopify add their own GST, and those lines are shown separately.',
  },
  {
    question: 'What will I pay from the second year?',
    answer:
      'For a custom-built website, only the domain renewal, at the registrar’s own price with no markup. No hosting fee and no maintenance fee. Care plans are optional. WordPress hosting and Shopify subscriptions are paid directly to them, in your name.',
  },
  {
    question: 'How many revisions do I get?',
    answer:
      'As many as you need. We share a live preview and keep refining it until you love it, within the scope we agree at the start.',
  },
  {
    question: 'How do I pay?',
    answer:
      '30% to start and 70% when your website is complete and you have approved the live preview. We handle everything from the first idea to launch day.',
  },
  {
    question: 'Do you offer any discounts?',
    answer:
      'Entrepreneurs, students and NGOs get a genuine 10% off the build price (platform fees excluded). Every customer gets 20% off the next service they take from us within 12 months. Upgrading an existing website costs 20% less, because your content and brand already exist.',
  },
  {
    question: 'Who owns the website and the domain?',
    answer:
      'You do. The domain, hosting account, code and every login are in your name, and you can move anytime.',
  },
  {
    question: 'Can I cancel?',
    answer:
      'Yes. Before design work starts, you get a full refund. After the first design is shared, the 30% advance covers the work already done.',
  },
];

export const inr = (n: number) => n.toLocaleString('en-IN');
