import type { LongGuide } from './guides';

/**
 * Buying-intent guides (added 2026-12-10): what a website really costs in India, the charges
 * people find out about too late, and what you must own. Market figures are quoted from the sources
 * listed on each guide; CodeMindset's own prices come from content/pricing.ts (owner-approved).
 */

export const costGuide: LongGuide = {
  slug: 'website-cost-india',
  title: 'Website development cost in India (2026): real prices, explained',
  seoTitle: 'Website Development Cost in India 2026: Real Prices & Breakdown',
  description:
    'What a website costs in India in 2026: market price ranges by type, the yearly running costs, hidden extras, a three-year total and how to get a fixed quote.',
  updated: '2026-12-12',
  published: '2026-12-12',
  readMinutes: 10,
  service: 'website-development',
  whatsapp: 'Hi CodeMindset, I read your website cost guide and want a quote.',
  answer:
    'In India, a business website usually costs ₹10,000 to ₹80,000 to build, and a custom-designed professional site ₹80,000 to ₹1,50,000. Online stores start around ₹25,000 and can pass ₹5 lakh. On top of the build, budget for yearly domain, hosting and maintenance costs, and always compare the three-year total, not the first invoice.',
  keyPoints: [
    'Compare the three-year cost, including renewals, not just the build price.',
    'Prices on most sites exclude 18% GST.',
    'Ask for the renewal price of the domain and hosting before you pay.',
    'The domain and every login should be in your name.',
  ],
  sections: [
    {
      id: 'by-type',
      heading: 'How much does each type of website cost?',
      blocks: [
        {
          type: 'p',
          text: 'Price depends far more on how the site is built than on its type. The ranges below come from published Indian price guides and agency price lists checked in December 2026.',
        },
        {
          type: 'table',
          caption: 'Typical website prices in India, 2026 (excluding GST)',
          columns: ['What you get', 'Typical price', 'What decides the price'],
          rows: [
            [
              'Website-builder bundle (template)',
              '₹5,000–₹12,000',
              'Template design, builder subscription, short support window',
            ],
            [
              'Business website, 5–15 pages',
              '₹10,000–₹80,000',
              'Design quality, number of pages, content, SEO work',
            ],
            [
              'Professional custom-designed site, 10–20 pages',
              '₹80,000–₹1,50,000',
              'Original design, branding, advanced features',
            ],
            [
              'Basic online store',
              '₹25,000–₹60,000',
              'Platform, number of products, payment and shipping setup',
            ],
            [
              'Professional online store',
              '₹80,000–₹2,50,000',
              'Custom design, integrations, conversion work',
            ],
            [
              'Custom web app, portal or CRM',
              '₹1,00,000 and above',
              'Features, users, integrations, security needs',
            ],
          ],
        },
        {
          type: 'callout',
          tone: 'fact',
          title: 'Why quotes for “the same website” differ so much',
          text: 'A ₹6,000 quote and a ₹60,000 quote usually describe different work: a template with your logo, or a design and content plan made for your customers. Ask each developer to list what is included, what is not, and what you will pay in year two.',
        },
      ],
    },
    {
      id: 'what-drives-cost',
      heading: 'What makes a website cost more?',
      blocks: [
        {
          type: 'list',
          items: [
            'Original design instead of a template.',
            'The number of pages, and whether the developer writes the content.',
            'Features such as bookings, payments, logins, multiple languages or a chat assistant.',
            'SEO work: page structure, schema, speed and Search Console setup.',
            'Branding, logo, photography and product descriptions, which Hostinger estimates at ₹5,000–₹30,000 when bought separately.',
            'Support after launch: how long it lasts and what it covers.',
          ],
        },
      ],
    },
    {
      id: 'running-costs',
      heading: 'What will I pay every year after the website is built?',
      blocks: [
        {
          type: 'p',
          text: 'Every website has two recurring basics: the domain (your address, rented by the year) and hosting (where the site runs). Many sites also need maintenance, security updates and backups.',
        },
        {
          type: 'table',
          caption: 'Yearly running costs (list prices, excluding GST)',
          columns: ['Item', 'Typical yearly cost', 'Watch out for'],
          rows: [
            [
              '.in domain',
              '₹575 first year, ₹625 renewal at Domain India',
              'Very low first-year offers with high renewals',
            ],
            [
              '.co.in domain',
              '₹475 first year, ₹525 renewal at Domain India',
              'The same first-year trick',
            ],
            [
              'Hosting',
              'Depends on plan; shared hosting is the cheapest',
              'Renewal at a higher rate than the first term',
            ],
            ['SSL certificate', 'Usually free (Let’s Encrypt)', 'Being charged for a basic SSL'],
            [
              'Maintenance and support',
              'Varies by provider',
              'Support that ends a few weeks after launch',
            ],
          ],
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Add 18% GST to every price',
          text: 'Most Indian price lists show prices before GST, and the invoice adds 18%. A ₹20,000 quote becomes ₹23,600.',
        },
        {
          type: 'hook',
          title: 'See the year-two price before you pay',
          text: 'CodeMindset’s Website Cost Calculator shows your exact price and what you pay from year two before you start: for custom-built sites, only the domain renewal at the registrar’s price.',
          cta: 'See my price in 60 seconds',
          href: '/pricing/#price-maker',
        },
      ],
    },
    {
      id: 'three-year-total',
      heading: 'How do I compare quotes fairly?',
      blocks: [
        {
          type: 'p',
          text: 'Add the build price to two years of renewals and any paid support. Here is how it adds up for a custom-built CodeMindset website, so you can repeat the sum with any other quote.',
        },
        {
          type: 'table',
          caption:
            'Three-year cost of a 10-page custom-built business website at CodeMindset (final prices, no GST added)',
          columns: ['Year', 'What you pay', 'Amount'],
          rows: [
            [
              'Year 1',
              'The build, with first-year domain, hosting, SSL and 1 year of support and changes',
              'Your price (60-second calculator)',
            ],
            [
              'Year 2',
              '.in domain renewal at the registrar’s price (₹625 at Domain India); hosting and maintenance ₹0',
              '₹625',
            ],
            ['Year 3', 'The same domain renewal', '₹625'],
            ['Total', 'Three years', 'Your price + ₹1,250'],
          ],
        },
        {
          type: 'steps',
          items: [
            {
              title: 'Get every quote in writing',
              text: 'Scope, pages, features, delivery date and exclusions.',
            },
            {
              title: 'Ask for year-two prices',
              text: 'Domain renewal, hosting renewal and support, in rupees.',
            },
            {
              title: 'Add it up for three years',
              text: 'Build + two years of renewals + any paid support, plus GST.',
            },
            {
              title: 'Check ownership',
              text: 'The domain, hosting account and code must be in your name.',
            },
          ],
        },
      ],
    },
    {
      id: 'ecommerce',
      heading: 'Why do online stores cost more?',
      blocks: [
        {
          type: 'p',
          text: 'A store needs a product catalogue, cart, checkout, payments, order management, shipping and invoices, and every one of them has to work on a phone. Platform fees add to the build: one Indian agency estimates Shopify’s true cost at 40–70% above the plan price once payment fees, apps and theme work are counted.',
        },
        {
          type: 'hook',
          title: 'Want your own number?',
          text: 'Our Website Cost Calculator shows your exact price in 60 seconds, with the free extras you unlock. No phone number needed.',
          cta: 'See my price',
          href: '/pricing/#price-maker',
        },
      ],
    },
  ],
  faqs: [
    {
      question: 'What is the cheapest way to get a business website in India?',
      answer:
        'A website-builder bundle costs about ₹5,000–₹12,000 for one to three years, including domain and hosting, but uses a template and short support. A custom-built site costs more up front and is usually faster, easier to rank and fully yours.',
    },
    {
      question: 'Is ₹10,000 enough for a good website?',
      answer:
        'For a focused 5-page site, yes, if the quote includes design, mobile layout, SEO basics, the first-year domain and hosting, and support. Check what you will pay in year two.',
    },
    {
      question: 'How much does website maintenance cost per year?',
      answer:
        'It varies by provider and what is covered. At CodeMindset, a custom-built website has no hosting or maintenance fee from year two: you pay only the domain renewal at the registrar’s price. Optional care plans cost ₹4,999 or ₹9,999 a year, with no GST added.',
    },
  ],
  sources: [
    {
      title: 'Hostinger: How much does a website cost in India in 2026?',
      url: 'https://www.hostinger.com/in/tutorials/website-cost',
    },
    {
      title: 'Domain India: The true cost of building a website in India',
      url: 'https://domainindia.com/support/kb/decoding-the-true-cost-of-building-a-website-in-india',
    },
    {
      title: 'DEV Community: Cheap website in India under ₹10,000 — honest options',
      url: 'https://dev.to/buildbyravirai/cheap-website-in-india-under-10000-in-2026-6-honest-options-what-you-actually-get-and-lose-2gho',
    },
    {
      title: 'Noir & Blanco: E-commerce website development packages in India',
      url: 'https://noirandblanco.com/ecommerce-website-development-packages-in-india/',
    },
    {
      title: 'Prateeksha: E-commerce website cost in India 2026',
      url: 'https://prateeksha.com/blog/ecommerce-website-cost-india-2026',
    },
  ],
  related: ['website-development', 'seo-services'],
  review: 'approved',
};

export const hiddenChargesGuide: LongGuide = {
  slug: 'website-hidden-charges',
  title: 'Hidden charges in website development: what to check before you pay',
  seoTitle: 'Hidden Charges in Website Development (India): 9 to Check',
  description:
    'The charges people discover after paying for a website in India: renewal jumps, forced add-ons, GST, revision limits and paid support. What to ask, in writing.',
  updated: '2026-12-10',
  readMinutes: 8,
  service: 'website-development',
  whatsapp:
    'Hi CodeMindset, I read your hidden charges guide. Can you quote with everything included?',
  answer:
    'Most hidden website charges appear after launch: domain or hosting renewals at a much higher price, add-ons that were not in the quote, GST added on top, limited revisions and support that ends after a few weeks. Ask for a written quote that lists inclusions, exclusions and year-two prices before you pay.',
  keyPoints: [
    'Renewal price matters more than the first-year price.',
    'A ₹99 domain offer can require buying hosting with it.',
    'Never let a developer register your domain in their own name.',
    'Get revisions, support length and exclusions in writing.',
  ],
  sections: [
    {
      id: 'the-charges',
      heading: 'Which charges catch people out?',
      blocks: [
        {
          type: 'table',
          caption: 'Common surprise charges and the question that prevents each',
          columns: ['Charge', 'How it shows up', 'Ask before paying'],
          rows: [
            [
              'Renewal jump',
              'Domain or hosting renews at several times the first-year price',
              'What is the renewal price for each item, in rupees?',
            ],
            [
              'Forced add-ons',
              'A cheap domain that only works if you buy hosting too',
              'Is anything else required for this to work?',
            ],
            [
              'GST on top',
              'The invoice adds 18% to the quoted price',
              'Is this price including GST?',
            ],
            [
              'Revision limits',
              'Extra design rounds billed separately',
              'How many revision rounds are included?',
            ],
            [
              'Paid support',
              'Fixes free for a few weeks, then charged',
              'How long is support included, and what does it cover?',
            ],
            [
              'Content and images',
              'Writing, photos or logo billed as extras',
              'Who writes the content and supplies the images?',
            ],
            [
              'Licences and plugins',
              'Yearly fees for premium themes or plugins',
              'Are there any yearly licence fees?',
            ],
            [
              'Payment gateway fees',
              'A share of every online payment',
              'Which gateway, and what are its fees?',
            ],
            [
              'Exit charges',
              'A fee to hand over the domain or files',
              'Will I get every login and the code at launch?',
            ],
          ],
        },
      ],
    },
    {
      id: 'renewals',
      heading: 'Why are renewals so often the biggest surprise?',
      blocks: [
        {
          type: 'p',
          text: 'Low first-year prices are common, and renewals are where the margin is recovered. Public reviews show customers quoted more than ₹10,000 to renew a .com that usually renews for about ₹1,000–₹1,500 elsewhere, and complaints that renewals cost more than at other providers. Others report a ₹99 domain offer that then required buying a hosting plan.',
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'A simple test',
          text: 'Ask for the year-two total in one number: domain + hosting + SSL + support. If nobody can tell you, the cost has not been decided yet, which means it can change.',
        },
      ],
    },
    {
      id: 'ownership',
      heading: 'What happens if the developer owns your domain?',
      blocks: [
        {
          type: 'p',
          text: 'If the domain is registered in the developer’s name, it legally belongs to them. Moving it can mean a dispute, and in the worst case, court. Entrepreneur India’s advice is blunt: never let a web developer buy a domain name for you, and keep a full backup of your site somewhere the developer doesn’t control.',
        },
        {
          type: 'checklist',
          title: 'At launch, you should have',
          items: [
            'The domain registered in your or your business’s name',
            'Your own login to the domain registrar',
            'Your own login to the hosting account',
            'Admin access to the website and its code',
            'Access to Google Search Console and analytics',
          ],
        },
      ],
    },
    {
      id: 'protect-yourself',
      heading: 'How do I protect myself before paying?',
      blocks: [
        {
          type: 'steps',
          items: [
            {
              title: 'Get the quote in writing',
              text: 'Inclusions, exclusions, delivery date and payment stages, on one page.',
            },
            {
              title: 'Pay in stages',
              text: 'Tie payments to milestones you can see: start, design approval, launch.',
            },
            {
              title: 'Own the accounts from day one',
              text: 'Register the domain and hosting in your name, then share access.',
            },
            {
              title: 'Keep your own backup',
              text: 'Ask for a copy of the site and its data at launch, stored outside the developer’s server.',
            },
          ],
        },
        {
          type: 'hook',
          title: 'Not sure about a quote you received?',
          text: 'Send it to us. We’ll point out anything missing, even if you don’t choose us.',
          cta: 'Get a second opinion',
        },
      ],
    },
    {
      id: 'questions',
      heading: 'What should a good quote include?',
      blocks: [
        {
          type: 'checklist',
          title: 'Check the written quote for',
          items: [
            'Number of pages and every feature, listed',
            'What is not included',
            'Delivery date and payment stages',
            'Revision rounds',
            'Support length and what it covers',
            'Year-two prices for domain, hosting and support',
            'Who owns the domain, code and accounts',
            'Whether GST is included',
          ],
        },
        {
          type: 'hook',
          title: 'A quote with nothing left out',
          text: 'Our packages list every inclusion, the year-two price and the limits of each guarantee, before you pay.',
          cta: 'Get a written quote',
        },
      ],
    },
  ],
  faqs: [
    {
      question: 'Is it normal to pay GST on a website?',
      answer:
        'Yes. Website development and domain or hosting services from a GST-registered business carry 18% GST. Ask whether a quote includes it, so you can compare quotes fairly.',
    },
    {
      question: 'Can a developer refuse to give me my website files?',
      answer:
        'If ownership isn’t written down, it can become a dispute. Agree in writing before paying that the code, domain and accounts belong to you and are handed over at launch.',
    },
    {
      question: 'How do I avoid renewal price shocks?',
      answer:
        'Ask for renewal prices in rupees before you buy, keep the domain in your own name, and set it to renew automatically so it never lapses.',
    },
  ],
  sources: [
    {
      title: 'Trustpilot: customer review on a ₹10,000+ .com renewal quote',
      url: 'https://au.trustpilot.com/review/rytehost.net',
    },
    {
      title: 'Trustpilot: reviews of a ₹99 domain offer requiring hosting',
      url: 'https://ca.trustpilot.com/review/netgetindia.com',
    },
    {
      title: 'ConsumerComplaints.in: GoDaddy India complaints',
      url: 'https://www.consumercomplaints.in/godaddy-india-b113640',
    },
    {
      title:
        'Entrepreneur India: 3 things to keep in mind before buying a domain from web developers',
      url: 'https://india.entrepreneur.com/en-in/technology/why-is-buying-domain-from-web-developers-not-a-great-idea/310633',
    },
    {
      title: 'Domain India: Are there any hidden costs or setup fees?',
      url: 'https://domainindia.com/support/kb/are-there-any-hidden-costs-or-setup-fees',
    },
  ],
  related: ['website-development'],
  review: 'approved',
};

export const ownershipGuide: LongGuide = {
  slug: 'domain-hosting-ownership',
  title: 'Domain and hosting in India: costs, choices and what you must own',
  seoTitle: 'Domain & Hosting Cost in India, and Who Should Own Them',
  description:
    'Domain and hosting explained for Indian businesses: .in or .com, yearly prices, SSL, email, and the accounts that must be in your name. Checklists included.',
  updated: '2026-12-10',
  readMinutes: 7,
  service: 'website-development',
  whatsapp: 'Hi CodeMindset, I read your domain and hosting guide and want help choosing.',
  answer:
    'A domain is your website’s address, rented by the year; hosting is where the site runs. In India a .in domain costs roughly ₹600–₹1,000 a year and a .com ₹1,000–₹1,500, before GST. Basic SSL is usually free. Whatever you choose, register both in your own name and note the renewal prices.',
  keyPoints: [
    '.in suits businesses serving India; .com suits a wider audience.',
    'Basic SSL (HTTPS) is free with most hosting.',
    'Register the domain in your own name, with your own login.',
    'Turn on auto-renew so the domain never lapses.',
  ],
  sections: [
    {
      id: 'choose-domain',
      heading: 'Should I choose .in or .com?',
      blocks: [
        {
          type: 'table',
          caption: 'Choosing an extension',
          columns: ['Extension', 'Best for', 'Note'],
          rows: [
            ['.in', 'Businesses serving customers in India', 'Clearly Indian; usually cheaper'],
            ['.co.in', 'Indian companies', 'Often the cheapest; less familiar to customers'],
            ['.com', 'Brands with customers abroad', 'Most recognised worldwide'],
            [
              '.store / .online',
              'Shops and new brands',
              'Easier to find short names; higher prices',
            ],
          ],
        },
        {
          type: 'callout',
          tone: 'tip',
          title: 'Short, spoken and spelled once',
          text: 'Pick a name customers can spell after hearing it once on a call. Avoid hyphens and numbers, and book the .in and .com together if you can.',
        },
      ],
    },
    {
      id: 'hosting',
      heading: 'What kind of hosting does a business website need?',
      blocks: [
        {
          type: 'list',
          items: [
            'Shared hosting: cheapest; fine for simple sites with modest traffic.',
            'Cloud or edge hosting: faster across India, scales when traffic spikes.',
            'Platform hosting (Shopify, Wix): included in a monthly subscription.',
          ],
        },
        {
          type: 'p',
          text: 'For speed, what matters is how close the server is to your visitors and how heavy the site is. A lightweight site on a good CDN often loads faster than a heavy theme on expensive hosting.',
        },
      ],
    },
    {
      id: 'email',
      heading: 'Do I need business email with my domain?',
      blocks: [
        {
          type: 'p',
          text: 'An address like you@yourbusiness.in looks more trustworthy than a free webmail address on an invoice or quote. Mailboxes at your own domain come with many hosting plans, or from a separate email service billed per mailbox.',
        },
        {
          type: 'callout',
          tone: 'fact',
          title: 'Email depends on your domain',
          text: 'If the domain lapses, email at that domain stops too. One more reason to keep the domain in your own name, on auto-renew.',
        },
      ],
    },
    {
      id: 'transfer',
      heading: 'How do I move a domain into my own name?',
      blocks: [
        {
          type: 'steps',
          items: [
            {
              title: 'Find where it is registered',
              text: 'Look the domain up with a registry lookup (RDAP or WHOIS) to see the registrar.',
            },
            {
              title: 'Ask for a registrant change or transfer',
              text: 'Ask the current holder to change the registrant to you, or unlock it and share the transfer code.',
            },
            {
              title: 'Start the transfer at your registrar',
              text: 'Enter the transfer code, pay for a year of renewal and approve the confirmation email.',
            },
            {
              title: 'Check the details',
              text: 'Confirm your name, email and auto-renew are set, and the website still loads.',
            },
          ],
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Mind the 60-day lock',
          text: 'For .com and other generic domains, a transfer to another registrar is usually blocked for 60 days after registration or a previous transfer. A registrant change at the same registrar is often quicker.',
        },
        {
          type: 'hook',
          title: 'Domain held by someone else?',
          text: 'We’ll help you get it into your name and keep your website and email running while it moves.',
          cta: 'Get help with a domain',
        },
      ],
    },
    {
      id: 'own-it',
      heading: 'Which accounts must be in my name?',
      blocks: [
        {
          type: 'steps',
          items: [
            {
              title: 'Domain registrar',
              text: 'Registrant name and email are yours or your business’s.',
            },
            { title: 'Hosting', text: 'The account and billing are in your name.' },
            { title: 'Website admin', text: 'You have the main admin login.' },
            {
              title: 'Google tools',
              text: 'Search Console and analytics are owned by your Google account.',
            },
          ],
        },
        {
          type: 'callout',
          tone: 'warning',
          title: 'Check today',
          text: 'Look up your domain’s registration details with your registrar. If it shows your developer’s name or email, ask for it to be transferred to you now, while things are friendly.',
        },
        {
          type: 'hook',
          title: 'Search your domain name',
          text: 'Check live availability and our flat yearly price, the same at renewal, on our pricing page.',
          cta: 'Get help choosing',
        },
      ],
    },
  ],
  faqs: [
    {
      question: 'How much does a .in domain cost per year?',
      answer:
        'Roughly ₹600–₹1,000 a year before GST, depending on the registrar. Domain India, for example, lists ₹575 for the first year and ₹625 to renew. Always check the renewal price.',
    },
    {
      question: 'Do I need to pay for an SSL certificate?',
      answer:
        'Usually not. Free certificates from Let’s Encrypt are standard with most hosting, and a paid certificate is rarely needed for a business website.',
    },
    {
      question: 'What happens if my domain expires?',
      answer:
        'Your website and email stop working, and after a grace period someone else can register the name. Turn on auto-renew and keep your contact email up to date.',
    },
  ],
  sources: [
    {
      title: 'Domain India: The true cost of building a website in India',
      url: 'https://domainindia.com/support/kb/decoding-the-true-cost-of-building-a-website-in-india',
    },
    {
      title:
        'Entrepreneur India: 3 things to keep in mind before buying a domain from web developers',
      url: 'https://india.entrepreneur.com/en-in/technology/why-is-buying-domain-from-web-developers-not-a-great-idea/310633',
    },
    {
      title: 'IANA: RDAP bootstrap registry for domain lookups',
      url: 'https://data.iana.org/rdap/dns.json',
    },
  ],
  related: ['website-development'],
  review: 'approved',
};
