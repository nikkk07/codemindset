import type { FAQ, ReviewStatus } from './types';

/**
 * Live projects built by the CodeMindset team, told as case stories.
 *
 * Confidentiality (owner decision 2026-12-08): only the Social ScaleX website is named. Every other
 * project is described by its kind of business alone. Real names, URLs and screenshots of those
 * projects are not stored here at all, so they cannot reach a page, the sitemap, llms.txt or the
 * public repository.
 *
 * Results: only numbers that are measured (with the date) or taken from the build itself. Nothing is
 * estimated or rounded up. Lighthouse scores were measured from the live sites on 2026-12-08.
 */
export type CaseCategory = 'website' | 'ai' | 'crm' | 'store';
export type CaseVisual =
  | 'agency'
  | 'charter'
  | 'pilgrimage'
  | 'academy'
  | 'tutor'
  | 'crm'
  | 'outreach'
  | 'studio'
  | 'agency-crm'
  | 'store';

export interface Metric {
  /** The big number or short fact, e.g. "100" or "−92%". */
  value: string;
  label: string;
  /** Where the number comes from, shown in small type. */
  note?: string;
}

export interface Project {
  slug: string;
  /** Display name. For confidential projects this is a description, never the real brand. */
  name: string;
  /** Public projects only. */
  url?: string;
  category: CaseCategory;
  kind: string;
  industry: string;
  year: string;
  location?: string;
  /** One sentence: what it is and what it does. */
  summary: string;
  /** The strongest true result, in one confident line. */
  headline: string;
  /** The problem, in plain words. */
  challenge: string;
  /** What was built, as short feature lines. */
  built: string[];
  /** How it works, step by step (drawn as an animated flow). */
  flow: { title: string; text: string }[];
  stack: string[];
  metrics: Metric[];
  /** What it costs to keep running, only where known. */
  running?: string;
  faqs: FAQ[];
  /** Service refs ("hub" or "hub/sub") this project demonstrates. */
  services: string[];
  /** Real screenshot, public projects only. */
  image?: string;
  visual: CaseVisual;
  featured: boolean;
  relationship: 'client' | 'own-brand' | 'team-built';
  visibility: 'public' | 'confidential';
  review: ReviewStatus;
}

export const CATEGORY_LABEL: Record<CaseCategory, string> = {
  website: 'Websites',
  ai: 'AI & automation',
  crm: 'CRMs & internal tools',
  store: 'Online stores',
};

export const projects: Project[] = [
  {
    slug: 'social-scalex',
    name: 'Social ScaleX',
    url: 'https://www.socialscalex.in/',
    category: 'website',
    kind: 'Agency website',
    industry: 'Marketing agency',
    year: '2026',
    location: 'Delhi NCR',
    summary:
      'The website of our sister brand, a social media marketing agency, built to win enquiries from Google and AI answers.',
    headline: 'Perfect 100 for accessibility, best practices and SEO, on phone and desktop.',
    challenge:
      'A new agency had to look credible from day one, explain its services in plain words and show up when business owners search on Google or ask an AI assistant.',
    built: [
      'Service pages written answer-first for Google and AI',
      'Guides for business owners with real buying intent',
      'Strategy-call booking, WhatsApp and a short enquiry form',
      'Structured data on every page and a file that tells AI assistants what the site covers',
    ],
    flow: [
      { title: 'Search', text: 'A business owner searches or asks an AI assistant.' },
      { title: 'Answer', text: 'A clear, quotable answer leads every page.' },
      { title: 'Trust', text: 'Plain service details and guides build confidence.' },
      { title: 'Enquiry', text: 'One tap to WhatsApp, a call or the form.' },
    ],
    stack: ['Next.js', 'TypeScript', 'Supabase', 'Cloudflare'],
    metrics: [
      { value: '100', label: 'SEO score', note: 'Lighthouse, mobile, 8 Dec 2026' },
      { value: '100', label: 'Accessibility', note: 'Lighthouse, mobile, 8 Dec 2026' },
      { value: '93', label: 'Speed on mobile', note: 'Lighthouse, 8 Dec 2026' },
      { value: '1.4 s', label: 'Main content on screen (mobile)', note: 'Lighthouse LCP' },
      { value: '50', label: 'Pages in the sitemap', note: 'Counted 8 Dec 2026' },
      { value: '0', label: 'Layout shift', note: 'Lighthouse CLS, mobile and desktop' },
    ],
    running: '₹0 a month for hosting, on Cloudflare’s free plan.',
    faqs: [
      {
        question: 'Is the Social ScaleX website fast on phones?',
        answer:
          'Yes. Lighthouse scored it 93 for speed on mobile and 100 on desktop on 8 December 2026, with the main content on screen in 1.4 seconds on mobile.',
      },
      {
        question: 'Can AI assistants read and quote this website?',
        answer:
          'Yes. Every page leads with a direct answer, carries structured data, and the site allows the major AI crawlers and publishes an llms.txt summary.',
      },
    ],
    services: ['website-development/business-websites', 'seo-services'],
    image: '/work/social-scalex-showcase.webp',
    visual: 'agency',
    featured: true,
    relationship: 'own-brand',
    visibility: 'public',
    review: 'approved',
  },
  {
    slug: 'charter-booking-platform',
    name: 'Private jet & helicopter charter platform',
    category: 'website',
    kind: 'Booking platform',
    industry: 'Aviation & travel',
    year: '2026',
    summary:
      'A charter platform for private jets, helicopters and empty-leg flights across India, with live 3D aircraft and a fast quote flow.',
    headline: 'Eight charter services in one platform, each within three taps of the home page.',
    challenge:
      'Charter buyers expect a premium experience but want an answer fast. The old site was built for one service and buried the rest.',
    built: [
      '3D aircraft for every type, drawn in code so pages stay light',
      'Quote flow: route, date, time and passengers in a few taps',
      'Separate pages for jets, helicopters, empty legs, corporate and pilgrimage flights',
      'Call, WhatsApp and quote bar fixed on phones',
      'Every enquiry lands straight in the business’s CRM',
    ],
    flow: [
      { title: 'Choose', text: 'Pick jet, helicopter or empty leg.' },
      { title: 'Route', text: 'Airport, date, time and passengers.' },
      { title: 'Enquire', text: 'Quote request, WhatsApp or call.' },
      { title: 'CRM', text: 'The lead reaches the charter desk instantly.' },
    ],
    stack: ['Next.js', 'TypeScript', 'React Three Fiber', 'GSAP', 'Tailwind'],
    metrics: [
      { value: '8', label: 'Charter services in one place' },
      { value: '≤3', label: 'Taps from home to any service' },
      { value: '0', label: 'Downloaded 3D model files', note: 'Every aircraft is drawn in code' },
      { value: '1', label: 'Inbox for every enquiry', note: 'Website leads go into the CRM' },
    ],
    faqs: [
      {
        question: 'Can a charter website show 3D aircraft without slowing down?',
        answer:
          'Yes. We drew every aircraft in code instead of loading heavy 3D files, so the models appear without large downloads.',
      },
      {
        question: 'Where do the charter enquiries go?',
        answer:
          'Straight into the business’s own CRM, so the charter desk sees every request in one place and can reply fast.',
      },
    ],
    services: ['website-development/business-websites', 'crm-whatsapp-integration'],
    visual: 'charter',
    featured: true,
    relationship: 'team-built',
    visibility: 'confidential',
    review: 'approved',
  },
  {
    slug: 'helicopter-pilgrimage-booking',
    name: 'Helicopter pilgrimage booking website',
    category: 'website',
    kind: 'Booking website',
    industry: 'Pilgrimage travel',
    year: '2026',
    summary:
      'A booking website for helicopter pilgrimages and charters in the Himalayas, rebuilt for speed, honesty and search.',
    headline: 'We cut the site’s media weight by 92%, from about 99 MB to 8.1 MB.',
    challenge:
      'The site was slow, heavy with video, and carried claims nobody could prove. Pilgrims on mountain networks were waiting too long, and search engines saw a messy structure.',
    built: [
      'Background videos re-encoded: about 99 MB down to 8.1 MB',
      'Clean, short page addresses with permanent redirects from the old ones',
      'Structured data on every page and an AI-crawler allowlist',
      'A claims register: every number on the site checked against a source',
      'Analytics and call and WhatsApp tracking',
    ],
    flow: [
      { title: 'Audit', text: 'Every page, file and claim checked.' },
      { title: 'Lighten', text: 'Heavy media re-encoded and trimmed.' },
      { title: 'Restructure', text: 'Short URLs, redirects and schema.' },
      { title: 'Verify', text: 'Only sourced claims stay live.' },
    ],
    stack: ['Next.js', 'Tailwind', 'FFmpeg', 'Vercel'],
    metrics: [
      { value: '−92%', label: 'Media weight', note: 'About 99 MB → 8.1 MB' },
      { value: '25', label: 'Claims checked against sources' },
      { value: '100%', label: 'Pages with structured data' },
      { value: '3', label: 'Old addresses redirected', note: 'Permanent redirects, no lost links' },
    ],
    faqs: [
      {
        question: 'Why does page weight matter for a pilgrimage website?',
        answer:
          'Many visitors browse on slow mountain or mobile networks. A lighter site opens faster, so fewer people leave before they enquire.',
      },
      {
        question: 'Do you remove claims that cannot be proved?',
        answer:
          'Yes. We keep a register of every factual claim on the site and remove anything without a dated source, which protects the business with customers and with search engines.',
      },
    ],
    services: ['website-development/business-websites', 'seo-services'],
    visual: 'pilgrimage',
    featured: false,
    relationship: 'team-built',
    visibility: 'confidential',
    review: 'approved',
  },
  {
    slug: 'pilot-academy-websites',
    name: 'Two pilot training academy websites',
    category: 'website',
    kind: 'Education websites',
    industry: 'Pilot training',
    year: '2026',
    summary:
      'Websites for two pilot training academies, with answer-first course pages and an engine that publishes a new expert article every day.',
    headline: 'A new, fact-checked article every day, published automatically on both sites.',
    challenge:
      'Students and parents research for months before choosing an academy. The sites had duplicate pages, unproven claims and no steady flow of useful content.',
    built: [
      'Answer-first course, exam and career pages',
      'Automated daily articles, checked before they go live',
      'A weekly automated SEO and AI-visibility review',
      'Duplicate city pages merged with permanent redirects',
      'Free counselling enquiries by call, WhatsApp and form',
    ],
    flow: [
      { title: 'Research', text: 'Real questions students and parents ask.' },
      { title: 'Write', text: 'A sourced, answer-first article.' },
      { title: 'Check', text: 'Facts and claims verified before publishing.' },
      { title: 'Publish', text: 'Live on the site, every day.' },
    ],
    stack: ['React', 'Next.js', 'Vercel', 'GitHub Actions', 'Claude'],
    metrics: [
      { value: '2', label: 'Academy websites' },
      { value: 'Daily', label: 'New article on each site' },
      { value: '16', label: 'Duplicate pages merged', note: 'With permanent redirects' },
      { value: '7', label: 'AI crawlers allowed', note: 'So AI assistants can cite the pages' },
    ],
    faqs: [
      {
        question: 'Can a website publish a new article every day without a writer?',
        answer:
          'Yes. An automated routine researches, writes and checks one article a day, and a build check blocks anything with unverified claims.',
      },
      {
        question: 'Why merge duplicate pages?',
        answer:
          'Near-identical pages compete with each other in search. Merging them into one strong page with permanent redirects keeps every link’s value.',
      },
    ],
    services: ['website-development/business-websites', 'seo-services'],
    visual: 'academy',
    featured: false,
    relationship: 'team-built',
    visibility: 'confidential',
    review: 'approved',
  },
  {
    slug: 'exam-prep-ai-tutor',
    name: 'Exam-prep platform with a voice AI tutor',
    category: 'ai',
    kind: 'Learning platform',
    industry: 'Aviation education',
    year: '2026',
    summary:
      'A study platform for aviation exams with an AI tutor that listens and talks back in English and Hinglish.',
    headline: 'Students ask out loud, in English or Hinglish, and get an answer they can hear.',
    challenge:
      'Students preparing for aviation exams wanted help outside class hours, in the language they think in, without the chatbot wandering off the syllabus.',
    built: [
      'Voice AI tutor: speak a question, hear the answer',
      'English and Hinglish, text or voice',
      'Answers locked to the course topics',
      'Fast and mobile-first',
    ],
    flow: [
      { title: 'Ask', text: 'Type or speak a question.' },
      { title: 'Understand', text: 'The AI checks it is on the syllabus.' },
      { title: 'Answer', text: 'A clear reply, in text and voice.' },
      { title: 'Learn', text: 'Follow-up questions keep the thread.' },
    ],
    stack: ['React', 'Groq API', 'Speech to text', 'Text to speech'],
    metrics: [
      { value: '2', label: 'Languages', note: 'English and Hinglish' },
      { value: 'Voice', label: 'In and out', note: 'Speak a question, hear the answer' },
      { value: '100%', label: 'Answers kept on the syllabus' },
      { value: '24/7', label: 'Help outside class hours' },
    ],
    faqs: [
      {
        question: 'Can an AI tutor answer in Hinglish?',
        answer:
          'Yes. This tutor understands and replies in English or Hinglish, by text or voice, and stays within the course topics.',
      },
    ],
    services: ['ai-chatbots-automation', 'ai-engineering'],
    visual: 'tutor',
    featured: false,
    relationship: 'team-built',
    visibility: 'confidential',
    review: 'approved',
  },
  {
    slug: 'business-crm-ai-ads',
    name: 'All-in-one business CRM with AI ad agents',
    category: 'crm',
    kind: 'CRM & internal software',
    industry: 'Education & aviation group',
    year: '2026',
    summary:
      'One CRM for a group of businesses: leads from every website, students, staff attendance, WhatsApp automation and AI agents that run Google and Meta ads.',
    headline: 'Leads from four websites, ads, WhatsApp and attendance, all in one calm app.',
    challenge:
      'Enquiries arrived from several websites into different places, attendance was manual, and ad spend needed daily attention nobody had time for.',
    built: [
      'Leads from four websites in one list, split by business',
      'Biometric attendance that syncs on its own',
      'AI agents that manage Google and Meta ads within a fixed daily budget',
      'WhatsApp automation built on Meta’s official API',
      'Installable phone app with push notifications',
      'A fleet map of charter aircraft for the sales desk',
    ],
    flow: [
      { title: 'Capture', text: 'Website, ad and WhatsApp leads arrive.' },
      { title: 'Organise', text: 'Sorted by business and stage.' },
      { title: 'Automate', text: 'Welcome messages, reminders and ad tuning.' },
      { title: 'Report', text: 'One home screen with what matters today.' },
    ],
    stack: ['React', 'Supabase', 'Cloudflare Workers', 'Meta & Google APIs', 'PWA'],
    metrics: [
      { value: '4', label: 'Websites feeding one inbox' },
      { value: '2', label: 'Ad platforms run by AI agents', note: 'Google and Meta' },
      { value: 'Auto', label: 'Biometric attendance sync' },
      { value: '₹0', label: 'Monthly hosting', note: 'Runs on free plans' },
    ],
    running: '₹0 a month for hosting: it runs on free plans, with ad spend capped by the owner.',
    faqs: [
      {
        question: 'Can one CRM handle several businesses?',
        answer:
          'Yes. Leads are split by business, and each team sees only what it needs, from one login.',
      },
      {
        question: 'Can AI manage ads without overspending?',
        answer:
          'Yes. The AI agents adjust ads only within a daily budget the owner sets, and report their changes inside the CRM.',
      },
    ],
    services: ['crm-whatsapp-integration', 'custom-software', 'ai-engineering'],
    visual: 'crm',
    featured: true,
    relationship: 'team-built',
    visibility: 'confidential',
    review: 'approved',
  },
  {
    slug: 'ai-outreach-engine',
    name: 'AI partner-discovery and outreach engine',
    category: 'ai',
    kind: 'AI automation',
    industry: 'Education partnerships',
    year: '2026',
    summary:
      'An AI engine that finds approved partner schools country by country, checks them against official registers and runs the email outreach.',
    headline: 'It finds, verifies and contacts partners on its own, using free tools only.',
    challenge:
      'Finding genuine, approved partner schools abroad took weeks of manual searching, and follow-ups were easy to forget.',
    built: [
      'Discovery country by country, area by area',
      'Checks against official approval registers',
      'AI-written emails from the owner’s own brief, with placeholders per school',
      'Email auto-pilot with warm-up pace and automatic follow-ups',
      'A pipeline view: sent, pending, replied and follow-up',
    ],
    flow: [
      { title: 'Discover', text: 'Schools found country by country.' },
      { title: 'Verify', text: 'Checked against official registers.' },
      { title: 'Reach out', text: 'Personal email, sent at a safe pace.' },
      { title: 'Follow up', text: 'Automatic follow-ups until a reply.' },
    ],
    stack: ['Supabase', 'Google Places API', 'Groq & Gemini', 'Tavily search'],
    metrics: [
      { value: '4', label: 'Launch countries' },
      { value: '2–3', label: 'Automatic follow-ups', note: 'Count and timing adjustable' },
      { value: '₹0', label: 'Paid AI or search APIs', note: 'Free tiers only' },
      { value: '24/7', label: 'Background checking' },
    ],
    running: '₹0 a month in paid APIs: it runs on free tiers.',
    faqs: [
      {
        question: 'Can AI find and verify business partners automatically?',
        answer:
          'Yes. This engine discovers schools, checks each one against official approval registers and sorts them into eligible, not qualified or check needed.',
      },
    ],
    services: ['ai-engineering', 'ai-chatbots-automation'],
    visual: 'outreach',
    featured: false,
    relationship: 'team-built',
    visibility: 'confidential',
    review: 'approved',
  },
  {
    slug: 'ai-video-studio',
    name: 'AI video studio for social media',
    category: 'ai',
    kind: 'AI web app',
    industry: 'Social media marketing',
    year: '2026',
    summary:
      'A web app that turns raw clips into finished Reels with captions and graphics, schedules them, and answers Instagram comments by DM.',
    headline: 'From raw clips to an approved, ready-to-post Reel, in one app.',
    challenge:
      'Editing, posting and replying to comments for several brands took hours every day and depended on one editor’s time.',
    built: [
      'AI video editor: kinetic captions, graphics, music and sound',
      'Step-by-step edits with keep/cut control and approval',
      'Instagram comment-to-DM automation',
      'Rendering on the studio’s own computers, not paid cloud',
    ],
    flow: [
      { title: 'Upload', text: 'Raw clips or a voice-over.' },
      { title: 'Edit', text: 'AI cuts, captions and adds graphics.' },
      { title: 'Approve', text: 'Nothing posts without approval.' },
      { title: 'Post', text: 'Published once approved.' },
    ],
    stack: ['Next.js', 'Supabase', 'Gemini', 'FFmpeg', 'Cloudflare'],
    metrics: [
      { value: '2', label: 'Studio machines sharing the work' },
      { value: '100%', label: 'Posts approved before going live' },
      { value: '₹0', label: 'Cloud rendering cost', note: 'Renders on own machines' },
      { value: 'Auto', label: 'Comment-to-DM replies' },
    ],
    running: '₹0 a month in cloud rendering: videos render on the studio’s own machines.',
    faqs: [
      {
        question: 'Can AI edit social media videos?',
        answer:
          'Yes. This studio cuts clips, adds captions, graphics and music, and waits for a person to approve before anything is posted.',
      },
    ],
    services: ['ai-engineering', 'custom-software'],
    visual: 'studio',
    featured: false,
    relationship: 'own-brand',
    visibility: 'confidential',
    review: 'approved',
  },
  {
    slug: 'agency-client-crm',
    name: 'Multi-client agency CRM',
    category: 'crm',
    kind: 'CRM & client logins',
    industry: 'Marketing agency',
    year: '2026',
    summary:
      'A CRM for a marketing agency: every client and its history in one place, with separate logins for the team and for clients.',
    headline:
      'Every client and its full history in one place, with the right access for each person.',
    challenge:
      'Client details and work lived in chats and spreadsheets, and staff needed access to only the clients they handle.',
    built: [
      'Every client, with full history, in one place',
      'Separate logins for the team and for clients',
      'Staff see only the clients assigned to them',
      'Old records moved over from the previous system',
    ],
    flow: [
      { title: 'Client', text: 'Added once, with full history.' },
      { title: 'Assign', text: 'Staff see only their clients.' },
      { title: 'Work', text: 'Tasks and updates in one place.' },
      { title: 'Review', text: 'Admins see everything at a glance.' },
    ],
    stack: ['Next.js', 'Supabase', 'Row-level security'],
    metrics: [
      { value: '3', label: 'Access levels', note: 'Admin, staff, client' },
      { value: '1', label: 'Place for every client record' },
      { value: '0', label: 'Spreadsheets needed' },
      { value: '100%', label: 'Old records carried over' },
    ],
    faqs: [
      {
        question: 'Can staff see only their own clients in a CRM?',
        answer:
          'Yes. Access is set per role, so staff open only the clients assigned to them while admins see everything.',
      },
    ],
    services: ['crm-whatsapp-integration', 'custom-software'],
    visual: 'agency-crm',
    featured: false,
    relationship: 'own-brand',
    visibility: 'confidential',
    review: 'approved',
  },
  {
    slug: 'outdoor-gear-store',
    name: 'Outdoor gear online store',
    category: 'store',
    kind: 'E-commerce store',
    industry: 'Outdoor gear retail',
    year: '2025',
    summary:
      'An online store for camping, trekking and riding gear, with cash on delivery, seasonal collections and Instagram sales automation.',
    headline:
      'Shoppers can buy with cash on delivery, and Instagram comments turn into DMs automatically.',
    challenge:
      'A gear brand selling mostly through Instagram needed a proper store, and a way to answer every product comment without a person on call all day.',
    built: [
      'Online store with multi-level categories',
      'Cart, wishlist and quick view',
      'Cash on delivery and coupon offers',
      'Instagram comment-to-DM with the product link',
      'Blog and WhatsApp support',
    ],
    flow: [
      { title: 'Discover', text: 'A shopper sees a Reel.' },
      { title: 'Comment', text: 'They comment on the post.' },
      { title: 'DM', text: 'The product link arrives by DM.' },
      { title: 'Order', text: 'Checkout with cash on delivery.' },
    ],
    stack: ['Shopify', 'Instagram API', 'WhatsApp'],
    metrics: [
      { value: 'COD', label: 'Cash on delivery at checkout' },
      { value: 'Auto', label: 'Comment-to-DM on every post' },
      { value: '3', label: 'Ways to reach the store', note: 'DM, WhatsApp and the store' },
      { value: 'Live', label: 'Selling online today' },
    ],
    faqs: [
      {
        question: 'Can Instagram comments lead straight to a sale?',
        answer:
          'Yes. When someone comments on a product post, they receive the product link by DM automatically, ready to order.',
      },
    ],
    services: ['website-development/ecommerce-websites', 'website-development/shopify'],
    visual: 'store',
    featured: false,
    relationship: 'client',
    visibility: 'confidential',
    review: 'approved',
  },
];
