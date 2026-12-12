import type { LongGuide } from './guides';

/**
 * Keyword guides (owner-approved 2026-12-12): budget, comparison, problem and Hinglish searches
 * that big agencies rarely answer well. Written to help first, following Google's helpful-content
 * guidance; market figures come from the sources listed on each guide. No CodeMindset build
 * prices here: the calculators show those.
 */

const PRICE = '/pricing/#price-maker';
const SEO = '/pricing/seo-aeo-geo/';

const S = {
  starter: {
    title: 'Google Search Central: SEO Starter Guide',
    url: 'https://developers.google.com/search/docs/fundamentals/seo-starter-guide',
  },
  needSeo: {
    title: 'Google Search Central: Do you need an SEO?',
    url: 'https://developers.google.com/search/docs/fundamentals/do-i-need-seo',
  },
  ai: {
    title: 'Google Search Central: AI features and your website',
    url: 'https://developers.google.com/search/docs/appearance/ai-features',
  },
  vitals: { title: 'web.dev: Web Vitals', url: 'https://web.dev/articles/vitals' },
  hostinger: {
    title: 'Hostinger: How much does a website cost in India in 2026?',
    url: 'https://www.hostinger.com/in/tutorials/website-cost',
  },
  domainIndia: {
    title: 'Domain India: The true cost of building a website in India',
    url: 'https://domainindia.com/support/kb/decoding-the-true-cost-of-building-a-website-in-india',
  },
  cheap: {
    title: 'DEV Community: Cheap website in India under ₹10,000 — honest options',
    url: 'https://dev.to/buildbyravirai/cheap-website-in-india-under-10000-in-2026-6-honest-options-what-you-actually-get-and-lose-2gho',
  },
  openaiBots: {
    title: 'OpenAI: Overview of OpenAI crawlers',
    url: 'https://developers.openai.com/api/docs/bots',
  },
  geo: {
    title: 'Aggarwal et al.: GEO, Generative Engine Optimization (arXiv)',
    url: 'https://arxiv.org/abs/2311.09735',
  },
  sel: {
    title: 'Search Engine Land: Google says normal SEO works for AI Overviews',
    url: 'https://searchengineland.com/google-says-normal-seo-works-for-ranking-in-ai-overviews-and-llms-txt-wont-be-used-459422',
  },
  shopify: { title: 'Shopify India: Pricing', url: 'https://www.shopify.com/in/pricing' },
  woo: { title: 'WooCommerce', url: 'https://woocommerce.com/' },
  wordpress: { title: 'WordPress.org: About', url: 'https://wordpress.org/about/' },
  ecom: {
    title: 'Prateeksha: E-commerce website cost in India 2026',
    url: 'https://prateeksha.com/blog/ecommerce-website-cost-india-2026',
  },
};

/* ------------------------------------------------------------------ */

const budgetGuide: LongGuide = {
  slug: 'website-packages-by-budget',
  title: 'Website packages in India by budget: what each budget really buys',
  seoTitle: 'Website Packages in India by Budget (2026): What You Really Get',
  description:
    'What a website budget of ₹5,000, ₹10,000, ₹25,000 or ₹50,000+ really buys in India: pages, design, domain, hosting, support and the costs that come later.',
  updated: '2026-12-12',
  readMinutes: 7,
  service: 'website-development',
  whatsapp: 'Hi CodeMindset, I read your website budget guide. Can you help me choose?',
  answer:
    'Under ₹10,000 you usually get a template or a small site with short support. ₹10,000 to ₹30,000 buys a proper business website with your own design, and ₹30,000 and above covers online stores, bookings and custom features. The smartest budget is the one that still works in year two, so always ask what you will pay after the first year.',
  keyPoints: [
    'Decide what the website must do first; the budget follows.',
    'Ask for the year-two cost before you compare prices.',
    'Check that the domain, hosting and code will be in your name.',
    'A cheap site that brings no enquiries costs more than a good one.',
  ],
  sections: [
    {
      id: 'by-budget',
      heading: 'What does each budget buy?',
      blocks: [
        {
          type: 'table',
          caption: 'Typical website packages in India by budget, 2026',
          columns: ['Budget', 'What you usually get', 'Watch out for'],
          rows: [
            [
              'Under ₹5,000',
              'A website-builder template or a one-page site',
              'Builder subscriptions, short support, no SEO work',
            ],
            [
              '₹5,000–₹10,000',
              'A small template site, often 3–5 pages',
              'Renewal prices, a domain in the developer’s name',
            ],
            [
              '₹10,000–₹30,000',
              'A business website designed for your brand, 5–15 pages, basic SEO',
              'Whether content writing and support are included',
            ],
            [
              '₹30,000–₹80,000',
              'Bookings, payments, an online store or many pages',
              'Platform fees for Shopify or paid plugins',
            ],
            [
              '₹80,000 and above',
              'Custom design, integrations, portals and advanced features',
              'A clear written scope and delivery date',
            ],
          ],
        },
        {
          type: 'callout',
          tone: 'fact',
          title: 'Where these ranges come from',
          text: 'They follow published Indian price guides from Hostinger and Domain India, checked in December 2026. Your own price depends on pages, features and who writes the content.',
        },
      ],
    },
    {
      id: 'what-matters',
      heading: 'What matters more than the price?',
      blocks: [
        {
          type: 'list',
          items: [
            'Speed on a phone: most of your visitors will arrive on one.',
            'One clear page for each service, so Google can rank it.',
            'A one-tap way to call or WhatsApp you.',
            'Support after launch, for at least a year.',
            'Ownership: the domain and every login in your name.',
          ],
        },
        {
          type: 'hook',
          title: 'See your exact price, not a range',
          text: 'Our Website Cost Calculator asks five quick questions and shows your price with everything included. No phone number needed.',
          cta: 'See my price',
          href: PRICE,
        },
      ],
    },
    {
      id: 'year-two',
      heading: 'What will I pay after the first year?',
      blocks: [
        {
          type: 'p',
          text: 'Most packages include the first year of domain and hosting. From year two you pay the renewals, and sometimes a maintenance fee. A .in domain renews for about ₹625 a year at Domain India’s list price; hosting renewals vary widely, so ask for them in rupees.',
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Add GST where it applies',
          text: 'Many price lists exclude 18% GST. A ₹20,000 quote can become ₹23,600 on the invoice.',
        },
      ],
    },
    {
      id: 'choose',
      heading: 'How do I choose the right package?',
      blocks: [
        {
          type: 'steps',
          items: [
            { title: 'Write down the goal', text: 'Calls, bookings, orders or showing your work.' },
            { title: 'Count the pages', text: 'Home, about, contact and one page per service.' },
            {
              title: 'Get two or three written quotes',
              text: 'With pages, features, delivery date and exclusions.',
            },
            { title: 'Compare three years', text: 'Build price plus two years of renewals.' },
          ],
        },
      ],
    },
    {
      id: 'upgrade',
      heading: 'Should I upgrade the website I already have?',
      blocks: [
        {
          type: 'p',
          text: 'If your site is slow, hard to update or brings no enquiries, an upgrade usually costs less than starting from zero, because the content, domain and Google history carry over.',
        },
        {
          type: 'hook',
          title: 'Upgrading costs less',
          text: 'Tell the calculator you already have a website. Upgrades of existing websites get 20% off.',
          cta: 'See my upgrade price',
          href: PRICE,
        },
      ],
    },
  ],
  faqs: [
    {
      question: 'Can I get a good website for ₹10,000?',
      answer:
        'Yes, for a focused site of a few pages, if the quote includes design for your brand, mobile layout, basic SEO, the first-year domain and hosting, and support. Check what you will pay in year two.',
    },
    {
      question: 'Is a website builder cheaper than hiring a developer?',
      answer:
        'At first, often yes. Over three years, builder subscriptions can cost more, and you cannot move the site easily. Compare the three-year total.',
    },
  ],
  sources: [S.hostinger, S.domainIndia, S.cheap],
  related: ['website-development', 'seo-services'],
  review: 'approved',
};

/* ------------------------------------------------------------------ */

const wpVsCustomGuide: LongGuide = {
  slug: 'wordpress-vs-custom-website',
  title: 'WordPress vs a custom-coded website: which is right for your business?',
  seoTitle: 'WordPress vs Custom Website: Which Is Better for Your Business?',
  description:
    'WordPress or a custom-coded website? Compare cost, speed, security, updates and ownership, and see which one fits a business website in India.',
  updated: '2026-12-12',
  readMinutes: 6,
  service: 'website-development',
  whatsapp: 'Hi CodeMindset, I read your WordPress vs custom guide. Which should I choose?',
  answer:
    'WordPress is best when you want to edit lots of pages and posts yourself and are fine with plugin updates and paid hosting. A custom-coded website is faster, needs almost no maintenance and can run on free hosting, but changes go through your developer. For most business websites that change a few times a month, custom-coded is cheaper to run and quicker to load.',
  keyPoints: [
    'WordPress runs on paid hosting and needs regular plugin and theme updates.',
    'Custom-coded static sites load fast and have very little to attack.',
    'Both can rank well on Google; speed and content matter more than the platform.',
    'Either way, the domain and code should be in your name.',
  ],
  sections: [
    {
      id: 'compare',
      heading: 'How do they compare side by side?',
      blocks: [
        {
          type: 'table',
          caption: 'WordPress vs custom-coded website',
          columns: ['', 'WordPress', 'Custom-coded'],
          rows: [
            [
              'Editing',
              'You edit pages yourself',
              'Your developer edits, or a simple editor is added',
            ],
            ['Hosting', 'Paid PHP hosting every year', 'Can run on free, fast hosting'],
            ['Maintenance', 'Core, theme and plugin updates', 'Very little'],
            ['Speed', 'Depends on theme and plugins', 'Fast by default'],
            ['Security', 'Plugins are a common weak spot', 'Very small attack surface'],
            ['Best for', 'Blogs and content-heavy sites', 'Business, service and landing websites'],
          ],
        },
      ],
    },
    {
      id: 'when-wordpress',
      heading: 'When should I choose WordPress?',
      blocks: [
        {
          type: 'list',
          items: [
            'You publish articles or news every week.',
            'Several people in your team edit the site.',
            'You need a plugin that does exactly what you want.',
          ],
        },
      ],
    },
    {
      id: 'when-custom',
      heading: 'When is a custom-coded website better?',
      blocks: [
        {
          type: 'list',
          items: [
            'You want the fastest possible site on phones.',
            'You don’t want to pay for hosting or worry about updates.',
            'Your content changes a few times a month, not every day.',
            'You want a design that looks like no one else’s.',
          ],
        },
        {
          type: 'hook',
          title: 'Compare both prices in one place',
          text: 'Our Website Cost Calculator shows custom-coded, WordPress and Shopify side by side, with what each costs in year one.',
          cta: 'Compare my prices',
          href: PRICE,
        },
      ],
    },
    {
      id: 'speed',
      heading: 'Does the platform affect Google rankings?',
      blocks: [
        {
          type: 'p',
          text: 'Google does not prefer a platform. It rewards helpful content and a good page experience, including Core Web Vitals: LCP within 2.5 seconds, INP within 200 milliseconds and CLS below 0.1. A heavy WordPress theme can miss these; a lean site of either kind can pass them.',
        },
      ],
    },
    {
      id: 'decide',
      heading: 'How do I decide in five minutes?',
      blocks: [
        {
          type: 'steps',
          items: [
            {
              title: 'Count your updates',
              text: 'Weekly posts lean WordPress; monthly edits lean custom.',
            },
            { title: 'Check who edits', text: 'A team of editors leans WordPress.' },
            { title: 'Add up three years', text: 'Include hosting and maintenance for WordPress.' },
            { title: 'Test speed', text: 'Run a sample site through PageSpeed Insights.' },
          ],
        },
        {
          type: 'hook',
          title: 'Not sure? Ask us',
          text: 'Tell us how you will use the site and we’ll recommend one honestly, even if it is the cheaper option.',
          cta: 'Get a recommendation',
        },
      ],
    },
  ],
  faqs: [
    {
      question: 'Is WordPress free?',
      answer:
        'The WordPress software is free and open source. You pay for hosting, a domain, and often a premium theme or plugins.',
    },
    {
      question: 'Can I move from WordPress to a custom website later?',
      answer:
        'Yes. Pages, images and addresses can be moved, with redirects so you keep your Google rankings.',
    },
  ],
  sources: [S.wordpress, S.vitals, S.starter],
  related: ['website-development'],
  review: 'approved',
};

/* ------------------------------------------------------------------ */

const shopifyVsWooGuide: LongGuide = {
  slug: 'shopify-vs-woocommerce-india',
  title: 'Shopify vs WooCommerce in India: which is better for your online store?',
  seoTitle: 'Shopify vs WooCommerce in India (2026): Costs, Pros and Cons',
  description:
    'Shopify or WooCommerce for an online store in India? Compare monthly fees, transaction costs, payment gateways, control and the true first-year cost.',
  updated: '2026-12-12',
  readMinutes: 6,
  service: 'website-development',
  whatsapp: 'Hi CodeMindset, I read your Shopify vs WooCommerce guide. Which suits my store?',
  answer:
    'Shopify is the easiest to run: hosting, security and checkout are handled for you, for a monthly fee plus transaction charges. WooCommerce is free software on WordPress, so you pay for hosting and plugins instead and get full control. Small stores that want zero technical work lean Shopify; stores that want lower running costs and full ownership lean WooCommerce or a custom store.',
  keyPoints: [
    'Shopify Basic costs about ₹1,499 a month plus GST, plus fees per sale.',
    'WooCommerce is free, but needs paid hosting, updates and often paid plugins.',
    'Both work with Indian payment gateways such as Razorpay and UPI.',
    'Compare the first-year total, not the plan price.',
  ],
  sections: [
    {
      id: 'compare',
      heading: 'How do Shopify and WooCommerce compare?',
      blocks: [
        {
          type: 'table',
          caption: 'Shopify vs WooCommerce for an Indian store',
          columns: ['', 'Shopify', 'WooCommerce'],
          rows: [
            ['Software', 'Monthly subscription', 'Free plugin for WordPress'],
            ['Hosting', 'Included', 'Paid separately'],
            ['Per-sale fees', 'Yes, on most plans', 'Only your payment gateway’s fee'],
            ['Updates and security', 'Handled by Shopify', 'Your job, or your developer’s'],
            ['Control', 'Limited to Shopify’s rules', 'Full control of code and data'],
          ],
        },
      ],
    },
    {
      id: 'true-cost',
      heading: 'What is the true first-year cost?',
      blocks: [
        {
          type: 'p',
          text: 'On Shopify, add twelve months of the plan, 18% GST, paid apps and the fee on each sale. On WooCommerce, add hosting, a premium theme if you use one, and paid plugins. Indian agencies report that apps and fees often push Shopify’s real cost well above the plan price.',
        },
        {
          type: 'hook',
          title: 'See all three side by side',
          text: 'Our calculator compares a custom store, WooCommerce-style WordPress and Shopify, with the first-year platform fees shown separately.',
          cta: 'Compare my store prices',
          href: '/pricing/?for=ecommerce-websites#price-maker',
        },
      ],
    },
    {
      id: 'shopify-fit',
      heading: 'Who should choose Shopify?',
      blocks: [
        {
          type: 'list',
          items: [
            'You want to launch fast and never think about servers.',
            'You sell a modest number of products and are fine with apps.',
            'You value Shopify’s ready checkout over lower fees.',
          ],
        },
      ],
    },
    {
      id: 'woo-fit',
      heading: 'Who should choose WooCommerce or a custom store?',
      blocks: [
        {
          type: 'list',
          items: [
            'You want no monthly platform fee and no per-sale commission.',
            'You need custom pricing, wholesale rules or unusual products.',
            'You want your store data fully in your own hands.',
          ],
        },
      ],
    },
    {
      id: 'decide',
      heading: 'How do I decide?',
      blocks: [
        {
          type: 'steps',
          items: [
            { title: 'Estimate monthly sales', text: 'Per-sale fees grow with your sales.' },
            { title: 'List must-have features', text: 'Check whether each needs a paid app.' },
            { title: 'Add up the first year', text: 'Plan or hosting, GST, apps and fees.' },
            {
              title: 'Think about year three',
              text: 'The cheaper start is not always cheaper later.',
            },
          ],
        },
        {
          type: 'hook',
          title: 'Get an honest recommendation',
          text: 'Send us what you sell and how many products. We’ll tell you which platform costs less for you.',
          cta: 'Ask us',
        },
      ],
    },
  ],
  faqs: [
    {
      question: 'Does Shopify work with UPI and Razorpay?',
      answer: 'Yes. Shopify supports Indian payment gateways, including options that accept UPI.',
    },
    {
      question: 'Is WooCommerce really free?',
      answer:
        'The plugin is free. Hosting, a domain, security, backups and some extensions cost money.',
    },
  ],
  sources: [S.shopify, S.woo, S.ecom],
  related: ['website-development'],
  review: 'approved',
};

/* ------------------------------------------------------------------ */

const notOnGoogleGuide: LongGuide = {
  slug: 'website-not-showing-on-google',
  title: 'Why is my website not showing on Google? 9 causes and how to fix them',
  seoTitle: 'Website Not Showing on Google? 9 Causes and How to Fix Them',
  description:
    'Your website is live but not on Google? Check these 9 common causes, from a noindex tag to thin pages, with simple steps to fix each one.',
  updated: '2026-12-12',
  readMinutes: 7,
  service: 'seo-services',
  whatsapp: 'Hi CodeMindset, my website is not showing on Google. Can you check it?',
  answer:
    'Usually Google either has not found your site yet, has been told not to show it, or does not see it as the best answer for the search. Check Search Console first: it shows whether each page is indexed and why not. New sites can take days to weeks to appear.',
  keyPoints: [
    'Search “site:yourdomain.in” on Google to see what is indexed.',
    'Search Console’s URL Inspection tells you exactly why a page is missing.',
    'A noindex tag or a blocked robots.txt hides the whole site.',
    'Ranking for a phrase needs a page that answers it well.',
  ],
  sections: [
    {
      id: 'check',
      heading: 'How do I check whether Google has my site?',
      blocks: [
        {
          type: 'steps',
          items: [
            {
              title: 'Search site:yourdomain.in',
              text: 'No results means nothing is indexed yet.',
            },
            { title: 'Open Search Console', text: 'Add and verify your domain if you haven’t.' },
            {
              title: 'Inspect your home page',
              text: 'URL Inspection shows indexed or not, and why.',
            },
            { title: 'Submit your sitemap', text: 'Point Google to every page you want shown.' },
          ],
        },
      ],
    },
    {
      id: 'causes',
      heading: 'What are the most common causes?',
      blocks: [
        {
          type: 'list',
          ordered: true,
          items: [
            'The site is new and Google has not crawled it yet.',
            'A “noindex” tag left on from development.',
            'robots.txt blocks Google.',
            'No sitemap and no links pointing to the site.',
            'Pages are thin, copied or nearly the same as each other.',
            'The site is very slow or broken on phones.',
            'Your page targets a phrase that big sites already answer better.',
            'The domain changed without redirects.',
            'A manual action from Google (shown in Search Console).',
          ],
        },
      ],
    },
    {
      id: 'rank',
      heading: 'My site is indexed. Why don’t I rank?',
      blocks: [
        {
          type: 'p',
          text: 'Being indexed only means Google knows the page. To rank, the page must be the most helpful answer for that search: clear, specific to your city or customers, fast, and trusted by other sites that mention you.',
        },
        {
          type: 'hook',
          title: 'Find out exactly what’s stopping you',
          text: 'Our free check shows where you stand on Google and AI. The ₹1,499 Expert Audit adds a video walkthrough and a 30-day fix plan.',
          cta: 'Get my free check',
          href: SEO,
        },
      ],
    },
    {
      id: 'time',
      heading: 'How long does it take to appear?',
      blocks: [
        {
          type: 'p',
          text: 'Indexing can take from a few days to a few weeks. Ranking well takes longer: Google’s own guidance says SEO changes usually take four months to a year to show their full effect.',
        },
      ],
    },
    {
      id: 'next',
      heading: 'What should I do this week?',
      blocks: [
        {
          type: 'checklist',
          title: 'This week',
          items: [
            'Verify your site in Search Console.',
            'Remove any noindex tag from pages you want shown.',
            'Submit your sitemap.',
            'Write one clear page for each service and city you serve.',
          ],
        },
        {
          type: 'hook',
          title: 'Want us to fix it?',
          text: 'Search Growth plans cover Google, ChatGPT, Gemini and Perplexity together. Find the right size in four taps.',
          cta: 'Find my plan',
          href: SEO,
        },
      ],
    },
  ],
  faqs: [
    {
      question: 'Do I have to pay Google to appear in search?',
      answer: 'No. Organic results are free. Paid ads are a separate, optional product.',
    },
    {
      question: 'Why does my site show for my business name but not my service?',
      answer:
        'Your name is unique, so you win it easily. Service searches have competition, so you need a strong page for each service.',
    },
  ],
  sources: [S.starter, S.needSeo],
  related: ['seo-services', 'website-development'],
  review: 'approved',
};

/* ------------------------------------------------------------------ */

const slowSiteGuide: LongGuide = {
  slug: 'slow-website-fix',
  title: 'Why is my website slow? How to speed it up (and why it costs you customers)',
  seoTitle: 'Why Is My Website Slow? How to Speed It Up in 2026',
  description:
    'A slow website loses visitors and Google rankings. Learn how to test your speed, the common causes, and the fixes that make the biggest difference.',
  updated: '2026-12-12',
  readMinutes: 6,
  service: 'seo-services',
  whatsapp: 'Hi CodeMindset, my website is slow. Can you check it?',
  answer:
    'Most slow websites are slowed down by heavy images, too many plugins or scripts, and cheap shared hosting. Test your site with PageSpeed Insights on a phone, fix the biggest item first, and aim for Google’s Core Web Vitals: LCP within 2.5 seconds, INP within 200 ms and CLS below 0.1.',
  keyPoints: [
    'Test on mobile: most visitors in India browse on phones.',
    'Images are the most common cause of slow pages.',
    'Every plugin, chat widget and tracking script adds weight.',
    'Speed is part of Google’s page experience signals.',
  ],
  sections: [
    {
      id: 'test',
      heading: 'How do I test my website’s speed?',
      blocks: [
        {
          type: 'steps',
          items: [
            { title: 'Open PageSpeed Insights', text: 'Paste your home page address.' },
            { title: 'Read the mobile result', text: 'Look at LCP, INP and CLS first.' },
            { title: 'Note the top three issues', text: 'They usually explain most of the delay.' },
            { title: 'Test your busiest page too', text: 'Not just the home page.' },
          ],
        },
      ],
    },
    {
      id: 'causes',
      heading: 'What usually makes a website slow?',
      blocks: [
        {
          type: 'list',
          items: [
            'Large photos that are not compressed or resized.',
            'Too many WordPress plugins and a heavy theme.',
            'Sliders, videos and fonts loading before the content.',
            'Many tracking and chat scripts.',
            'Slow shared hosting far from your visitors.',
          ],
        },
      ],
    },
    {
      id: 'fixes',
      heading: 'Which fixes make the biggest difference?',
      blocks: [
        {
          type: 'table',
          caption: 'Speed fixes, from biggest effect to smallest',
          columns: ['Fix', 'What it helps'],
          rows: [
            ['Modern, resized images (WebP or AVIF)', 'Page load (LCP)'],
            ['Remove unused plugins and scripts', 'Load and responsiveness (INP)'],
            ['Set image and ad sizes', 'Layout jumps (CLS)'],
            ['A content delivery network (CDN)', 'Load everywhere in India'],
            ['Lighter theme or a custom-coded site', 'Everything'],
          ],
        },
        {
          type: 'hook',
          title: 'Speed boost, done for you',
          text: 'We fix Core Web Vitals as a one-time job, with a before-and-after report.',
          cta: 'See one-time fixes',
          href: `${SEO}#onetime-h`,
        },
      ],
    },
    {
      id: 'why',
      heading: 'Why does speed matter for my business?',
      blocks: [
        {
          type: 'p',
          text: 'Every second of waiting gives a visitor a reason to go back to Google and tap a competitor. Core Web Vitals are also part of how Google measures page experience.',
        },
      ],
    },
    {
      id: 'rebuild',
      heading: 'When is it better to rebuild?',
      blocks: [
        {
          type: 'p',
          text: 'If the theme itself is heavy, small fixes only go so far. A lean, custom-coded rebuild often costs less than months of patching, and upgrades of existing sites cost less than new ones.',
        },
        {
          type: 'hook',
          title: 'See what a fast new site costs',
          text: 'Tell the calculator you already have a website and see your upgrade price in 60 seconds.',
          cta: 'See my upgrade price',
          href: PRICE,
        },
      ],
    },
  ],
  faqs: [
    {
      question: 'What is a good page load time?',
      answer:
        'Google’s target is the main content showing within 2.5 seconds (LCP) for most visits, measured on real phones.',
    },
    {
      question: 'Will a faster site rank higher?',
      answer:
        'Speed helps, but content matters more. A fast page that answers the search well has the best chance.',
    },
  ],
  sources: [S.vitals, S.starter],
  related: ['seo-services', 'website-development'],
  review: 'approved',
};

/* ------------------------------------------------------------------ */

const noLeadsGuide: LongGuide = {
  slug: 'website-not-getting-leads',
  title: 'Website getting visitors but no enquiries? 10 fixes that bring leads',
  seoTitle: 'Website Not Getting Leads? 10 Fixes That Bring Enquiries',
  description:
    'Visitors but no calls or enquiries? Fix the 10 most common reasons a business website fails to convert, from hidden contact buttons to unclear offers.',
  updated: '2026-12-12',
  readMinutes: 6,
  service: 'website-development',
  whatsapp: 'Hi CodeMindset, my website gets visitors but no enquiries. Can you help?',
  answer:
    'Most websites lose enquiries because visitors cannot quickly see what you offer, why they should trust you, and how to contact you in one tap. Put a clear offer, proof and a WhatsApp or call button at the top of every page, and make sure the site is fast on a phone.',
  keyPoints: [
    'Visitors decide in seconds whether to stay.',
    'A WhatsApp button usually beats a long form in India.',
    'Real photos, reviews and results build trust.',
    'Each service needs its own page with one clear next step.',
  ],
  sections: [
    {
      id: 'fixes',
      heading: 'What are the 10 most common fixes?',
      blocks: [
        {
          type: 'list',
          ordered: true,
          items: [
            'Say what you do and for whom in the first line.',
            'Add a one-tap WhatsApp and call button on every page.',
            'Shorten forms to name and phone.',
            'Show real photos, not stock images.',
            'Add reviews, results and client names you can share.',
            'Give each service its own page.',
            'Show prices or a way to see them.',
            'Speed up the site on phones.',
            'Answer the top five questions customers ask.',
            'Reply to enquiries fast, ideally within minutes.',
          ],
        },
      ],
    },
    {
      id: 'traffic',
      heading: 'Are the right people visiting?',
      blocks: [
        {
          type: 'p',
          text: 'Visitors searching for jobs, free advice or another city will never enquire. Search Console shows the searches that bring people to you; if they don’t match what you sell, the fix is SEO, not design.',
        },
        {
          type: 'hook',
          title: 'Bring the right visitors',
          text: 'Search Growth plans target the searches your customers actually make, on Google and in AI assistants.',
          cta: 'Find my plan',
          href: SEO,
        },
      ],
    },
    {
      id: 'measure',
      heading: 'How do I measure enquiries?',
      blocks: [
        {
          type: 'steps',
          items: [
            { title: 'Track button taps', text: 'Count calls, WhatsApp taps and form sends.' },
            { title: 'Ask every lead', text: '“How did you find us?”' },
            { title: 'Check monthly', text: 'Which pages bring enquiries, which don’t.' },
            { title: 'Fix the weakest page', text: 'One change at a time.' },
          ],
        },
      ],
    },
    {
      id: 'chatbot',
      heading: 'Can an AI chatbot help?',
      blocks: [
        {
          type: 'p',
          text: 'Yes, when it does more than answer FAQs. A good AI assistant asks what the visitor needs, guides them to the right service, and collects their details at night and on weekends, when nobody is there to reply.',
        },
        {
          type: 'hook',
          title: 'An AI assistant that collects enquiries',
          text: 'See what our agentic AI chatbot does, and try the one on this website.',
          cta: 'See the AI chatbot',
          href: '/pricing/ai-chatbot/',
        },
      ],
    },
    {
      id: 'rebuild',
      heading: 'When should I rebuild instead?',
      blocks: [
        {
          type: 'p',
          text: 'If the site is slow, looks dated on phones or is hard to change, a rebuild designed around enquiries is often faster than fixing it page by page.',
        },
      ],
    },
  ],
  faqs: [
    {
      question: 'How many enquiries should a website get?',
      answer:
        'There is no single right number; it depends on your market and traffic. Track enquiries every month and keep improving the page that brings the fewest.',
    },
    {
      question: 'Is WhatsApp better than a contact form?',
      answer:
        'For most Indian customers, yes. Offer both: WhatsApp for quick questions, a short form for detailed requests.',
    },
  ],
  sources: [S.starter, S.vitals],
  related: ['website-development', 'seo-services', 'ai-chatbots-automation'],
  review: 'approved',
};

/* ------------------------------------------------------------------ */

const chatgptGuide: LongGuide = {
  slug: 'why-chatgpt-does-not-recommend-my-business',
  title: 'Why doesn’t ChatGPT recommend my business? How to get mentioned by AI',
  seoTitle: 'Why Doesn’t ChatGPT Recommend My Business? How to Fix It',
  description:
    'ChatGPT, Gemini and Perplexity recommend competitors but not you? Learn how AI assistants choose businesses and the steps that help yours get mentioned.',
  updated: '2026-12-12',
  readMinutes: 7,
  service: 'seo-services',
  whatsapp: 'Hi CodeMindset, ChatGPT doesn’t recommend my business. Can you check?',
  answer:
    'AI assistants recommend businesses they can find, understand and trust. If your website is hard to crawl, your details differ across the web, or few trusted sites mention you, they pick someone else. Google says normal SEO is the foundation for its AI features; on top of that, clear answers and consistent business facts help every assistant.',
  keyPoints: [
    'AI assistants rely on search indexes and pages they can crawl.',
    'Clear, direct answers on your pages are easier to quote.',
    'Your name, address and services should match everywhere.',
    'Mentions on trusted sites tell AI that you are real and relevant.',
  ],
  sections: [
    {
      id: 'how',
      heading: 'How do AI assistants choose which business to mention?',
      blocks: [
        {
          type: 'p',
          text: 'When someone asks “best clinic near me” or “who builds websites in Delhi”, assistants such as ChatGPT, Gemini and Perplexity search the web, read the pages they find and summarise the businesses that look most relevant and trustworthy. If they can’t find or understand your site, you are left out.',
        },
      ],
    },
    {
      id: 'causes',
      heading: 'Why might they skip my business?',
      blocks: [
        {
          type: 'list',
          items: [
            'Your robots.txt blocks AI search crawlers such as OAI-SearchBot.',
            'Your pages don’t say clearly what you do, where and for whom.',
            'Your business details differ between your site and directories.',
            'Few independent sites, reviews or articles mention you.',
            'Your site is slow or hides content behind scripts.',
          ],
        },
        {
          type: 'hook',
          title: 'See what AI says about you today',
          text: 'Our free check asks ChatGPT, Gemini and Perplexity about your business and your competitors, and sends you the results.',
          cta: 'Get my free check',
          href: SEO,
        },
      ],
    },
    {
      id: 'fix',
      heading: 'What helps AI recommend my business?',
      blocks: [
        {
          type: 'steps',
          items: [
            {
              title: 'Let them in',
              text: 'Allow search crawlers, including OAI-SearchBot, in robots.txt.',
            },
            {
              title: 'Answer clearly',
              text: 'Put direct answers to customer questions on your pages.',
            },
            { title: 'Be consistent', text: 'Same name, address, phone and services everywhere.' },
            { title: 'Earn mentions', text: 'Reviews, directories and articles on trusted sites.' },
          ],
        },
        {
          type: 'callout',
          tone: 'fact',
          title: 'What the research says',
          text: 'A study on generative engine optimisation found that adding citations, quotations and statistics made pages noticeably more visible in AI answers.',
        },
      ],
    },
    {
      id: 'google-ai',
      heading: 'What about Google’s AI Overviews?',
      blocks: [
        {
          type: 'p',
          text: 'Google says there is no special trick for its AI features: pages need to be indexed and eligible to show a snippet, and the same helpful-content and SEO best practices apply.',
        },
      ],
    },
    {
      id: 'plan',
      heading: 'How long does it take?',
      blocks: [
        {
          type: 'p',
          text: 'Technical fixes can help within weeks. Trust and mentions build over months, which is why AI visibility works best as a steady monthly plan rather than a one-off job.',
        },
        {
          type: 'hook',
          title: 'Google and AI, in one plan',
          text: 'Every Search Growth plan covers SEO, AEO and GEO. Find the right size in four taps.',
          cta: 'Find my plan',
          href: SEO,
        },
      ],
    },
  ],
  faqs: [
    {
      question: 'Can I pay ChatGPT to recommend my business?',
      answer:
        'No. Recommendations in answers can’t be bought; they come from what the assistant finds and trusts.',
    },
    {
      question: 'Do I need an llms.txt file?',
      answer:
        'Google says its AI features don’t use it. It does no harm, but crawlable pages with clear answers matter far more.',
    },
  ],
  sources: [S.ai, S.openaiBots, S.geo, S.sel],
  related: ['seo-services'],
  review: 'approved',
};

/* ------------------------------------------------------------------ */

const hinglishWebsiteGuide: LongGuide = {
  slug: 'website-banwane-ka-kharcha',
  title: 'Website banwane ka kharcha kitna hai? 2026 ka seedha hisaab',
  seoTitle: 'Website Banwane Ka Kharcha Kitna Hai? (2026, Pura Hisaab)',
  description:
    'Website banwane ka kharcha kitna aata hai? Business website, online store aur landing page ka market rate, saal-dar-saal ka kharcha aur chhupe charges, aasan bhasha mein.',
  updated: '2026-12-12',
  readMinutes: 6,
  service: 'website-development',
  whatsapp: 'Hi CodeMindset, maine website kharcha wala guide padha. Mujhe website banwani hai.',
  answer:
    'India mein ek business website ka kharcha aam taur par ₹10,000 se ₹80,000 tak aata hai, aur online store ₹25,000 se shuru hota hai. Asli farak design, pages ki ginti, features aur support se padta hai. Sirf pehle saal ka price mat dekhiye: doosre aur teesre saal ka renewal bhi jodiye.',
  keyPoints: [
    'Teen saal ka total compare kijiye, sirf pehla bill nahi.',
    'Domain aur saare login aapke naam par hone chahiye.',
    'Renewal ka price pehle hi rupees mein likhwa lijiye.',
    'Kai quotes mein 18% GST alag se judta hai.',
  ],
  sections: [
    {
      id: 'kharcha',
      heading: 'Kis type ki website ka kitna kharcha aata hai?',
      blocks: [
        {
          type: 'table',
          caption: 'India mein website ka market rate, 2026',
          columns: ['Website', 'Aam kharcha', 'Price kis par depend karta hai'],
          rows: [
            ['Template wali website', '₹5,000–₹12,000', 'Template, builder ka subscription'],
            ['Business website, 5–15 pages', '₹10,000–₹80,000', 'Design, pages, content, SEO'],
            ['Custom design wali website', '₹80,000–₹1,50,000', 'Original design aur features'],
            ['Online store (e-commerce)', '₹25,000 se upar', 'Products, payment, shipping'],
          ],
        },
        {
          type: 'callout',
          tone: 'fact',
          title: 'Ye range kahan se aayi?',
          text: 'Hostinger aur Domain India ki published price guides se, December 2026 mein check ki gayi.',
        },
      ],
    },
    {
      id: 'saal',
      heading: 'Website banne ke baad har saal kitna lagta hai?',
      blocks: [
        {
          type: 'p',
          text: 'Har website ke do saalana kharche hote hain: domain (aapka address) aur hosting (jahan website chalti hai). Ek .in domain Domain India par lagbhag ₹625 mein renew hota hai. Hosting aur maintenance ka kharcha company ke hisaab se badalta hai, isliye pehle hi poochh lijiye.',
        },
        {
          type: 'hook',
          title: 'Apna exact price 60 second mein dekhiye',
          text: 'Hamara Website Cost Calculator paanch aasan sawaal poochhta hai aur aapka pura price dikhata hai, free extras ke saath. Phone number ki zaroorat nahi.',
          cta: 'Mera price dekhiye',
          href: PRICE,
        },
      ],
    },
    {
      id: 'chhupe',
      heading: 'Kaun se chhupe charges se bachna chahiye?',
      blocks: [
        {
          type: 'list',
          items: [
            'Pehle saal sasta domain, phir bahut mehenga renewal.',
            'Domain developer ke naam par register hona.',
            'Support jo launch ke kuch hafton baad khatam ho jaye.',
            'Har chhote change ke alag paise.',
            'Bill par 18% GST alag se.',
          ],
        },
      ],
    },
    {
      id: 'kaise',
      heading: 'Sahi quote kaise chunein?',
      blocks: [
        {
          type: 'steps',
          items: [
            { title: 'Goal likhiye', text: 'Calls, bookings, orders ya sirf apna kaam dikhana.' },
            { title: 'Pages giniye', text: 'Home, about, contact aur har service ka ek page.' },
            {
              title: 'Likhit quote lijiye',
              text: 'Pages, features, delivery date aur kya shamil nahi hai.',
            },
            { title: 'Teen saal jodiye', text: 'Build + do saal ka renewal + support.' },
          ],
        },
      ],
    },
    {
      id: 'free',
      heading: 'Kya domain aur hosting free mil sakti hai?',
      blocks: [
        {
          type: 'p',
          text: 'Kai companies pehle saal ka domain aur hosting package mein de deti hain. Asli sawaal ye hai ki doosre saal se kya dena hoga. CodeMindset ki custom-coded websites mein doosre saal se hosting aur maintenance ka ₹0 hai: sirf domain renewal, registrar ke price par.',
        },
        {
          type: 'hook',
          title: 'Pura hisaab, ek jagah',
          text: 'Calculator pehle saal ka price aur doosre saal ka kharcha, dono saath dikhata hai.',
          cta: 'Calculator kholiye',
          href: PRICE,
        },
      ],
    },
  ],
  faqs: [
    {
      question: '₹10,000 mein achhi website ban sakti hai?',
      answer:
        'Haan, chhoti focused website ke liye, agar quote mein design, mobile layout, basic SEO, pehle saal ka domain-hosting aur support shamil ho. Doosre saal ka kharcha zaroor poochhiye.',
    },
    {
      question: 'Website banne mein kitna time lagta hai?',
      answer:
        'Chhoti website kuch dinon mein, aur online store ya custom features wali website kuch hafton mein ban jaati hai.',
    },
  ],
  sources: [S.hostinger, S.domainIndia],
  related: ['website-development'],
  review: 'approved',
};

/* ------------------------------------------------------------------ */

const hinglishSeoGuide: LongGuide = {
  slug: 'seo-karwane-ka-kharcha',
  title: 'SEO karwane ka kharcha kitna hai? Google aur AI dono par aane ka hisaab',
  seoTitle: 'SEO Karwane Ka Kharcha Kitna Hai? (2026 Guide, Hinglish)',
  description:
    'SEO karwane ka kharcha kis cheez par depend karta hai, monthly plan mein kya milna chahiye, aur Google ke saath ChatGPT, Gemini par kaise aayein. Aasan Hinglish mein.',
  updated: '2026-12-12',
  readMinutes: 6,
  service: 'seo-services',
  whatsapp: 'Hi CodeMindset, maine SEO kharcha wala guide padha. Mera free check kar dijiye.',
  answer:
    'SEO ka kharcha is par depend karta hai ki aap kitne shehron ya kitne bade market mein dikhna chahte hain, kitne pages aur articles chahiye, aur competition kitna hai. Achha SEO plan har mahine kaam aur report dono dikhata hai. Aaj ke zamane mein plan mein Google ke saath ChatGPT, Gemini aur Perplexity (AEO aur GEO) bhi shamil hone chahiye.',
  keyPoints: [
    'SEO ka asar aane mein aam taur par 4 mahine se 1 saal lagta hai.',
    'Monthly report mein asli results dikhne chahiye, sirf kaam ki list nahi.',
    'Lambe plan mein har mahine ka kharcha kam hona chahiye.',
    '“Guaranteed number 1 rank” ka wada karne walon se bachiye.',
  ],
  sections: [
    {
      id: 'depend',
      heading: 'SEO ka kharcha kis par depend karta hai?',
      blocks: [
        {
          type: 'list',
          items: [
            'Aap kahan dikhna chahte hain: ek shehar, kai shehar ya pura India.',
            'Kitne search phrases par kaam hoga.',
            'Har mahine kitne naye articles aur pages likhe jayenge.',
            'Website ki technical halat kaisi hai.',
            'Aapke competitors kitne mazboot hain.',
          ],
        },
      ],
    },
    {
      id: 'plan',
      heading: 'Monthly SEO plan mein kya milna chahiye?',
      blocks: [
        {
          type: 'checklist',
          title: 'Achhe plan ki pehchaan',
          items: [
            'Technical check aur fixes',
            'Keywords aur competitor plan',
            'Har mahine naye articles ya pages',
            'FAQ aur structured data (AEO)',
            'AI assistants par visibility check (GEO)',
            'Har mahine report: rank, visitors aur enquiries',
          ],
        },
        {
          type: 'hook',
          title: 'Apna plan 4 tap mein dekhiye',
          text: 'Search Growth plans mein SEO, AEO aur GEO teeno shamil hain. Aapke business aur market ke hisaab se sahi size chuniye.',
          cta: 'Mera plan dekhiye',
          href: SEO,
        },
      ],
    },
    {
      id: 'ai',
      heading: 'AEO aur GEO kya hai, aur zaroori kyun hai?',
      blocks: [
        {
          type: 'p',
          text: 'AEO (Answer Engine Optimisation) aapke pages ko customers ke sawaalon ka seedha jawab banata hai. GEO (Generative Engine Optimisation) ChatGPT, Gemini aur Perplexity jaise AI assistants ko aapka business samajhne aur recommend karne mein madad karta hai. Ab bahut log Google ke saath AI se bhi poochhte hain, isliye dono par dikhna zaroori hai.',
        },
      ],
    },
    {
      id: 'shuru',
      heading: 'Shuruaat kaise karein?',
      blocks: [
        {
          type: 'steps',
          items: [
            {
              title: 'Free check karwaiye',
              text: 'Google aur AI par aap aaj kahan hain, ye dekhiye.',
            },
            { title: 'Audit lijiye', text: 'Kya theek karna hai, kis order mein.' },
            { title: 'Plan chuniye', text: 'Apne market ke hisaab se size.' },
            { title: 'Har mahine report dekhiye', text: 'Rank, visitors aur enquiries.' },
          ],
        },
        {
          type: 'hook',
          title: '₹1,499 ka Expert Audit',
          text: 'Ek senior specialist aapki website khud check karta hai, video walkthrough aur 30 din ka plan deta hai. Plan shuru karne par pura ₹1,499 pehle mahine mein adjust ho jata hai.',
          cta: 'Audit book kijiye',
          href: SEO,
        },
      ],
    },
    {
      id: 'bachiye',
      heading: 'Kin baaton se bachna chahiye?',
      blocks: [
        {
          type: 'list',
          items: [
            '“Pakka number 1 rank” ka wada: Google khud kehta hai ki koi ye guarantee nahi de sakta.',
            'Hazaaron sasti backlinks: ye website ko nuksaan pahuncha sakti hain.',
            'Report jismein sirf kaam ki list ho, results nahi.',
            'Lamba contract jismein beech mein chhodne ka option na ho.',
          ],
        },
      ],
    },
  ],
  faqs: [
    {
      question: 'SEO ka result kitne time mein aata hai?',
      answer:
        'Google ki apni guidance ke mutabik SEO ka pura asar aane mein aam taur par 4 mahine se 1 saal lagta hai. Pehle mahine se kaam aur report dikhni chahiye.',
    },
    {
      question: 'Kya beech mein plan band kar sakte hain?',
      answer:
        'CodeMindset mein haan: bache hue mahinon ka paisa wapas milta hai, aur use kiye mahine us length ke plan ke rate par jode jaate hain.',
    },
  ],
  sources: [S.needSeo, S.starter, S.ai],
  related: ['seo-services'],
  review: 'approved',
};

export const keywordGuides: LongGuide[] = [
  budgetGuide,
  wpVsCustomGuide,
  shopifyVsWooGuide,
  notOnGoogleGuide,
  slowSiteGuide,
  noLeadsGuide,
  chatgptGuide,
  hinglishWebsiteGuide,
  hinglishSeoGuide,
];
