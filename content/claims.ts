import type { Claim } from './types';

/**
 * Claims register (content-framework.md §2). Every consequential public statement is listed
 * here with its evidence and approval status. The launch gate fails while any claim is pending.
 */
export const claims: Claim[] = [
  {
    id: 'svc-capability',
    claim: 'CodeMindset delivers the services, platforms and technologies listed on the site.',
    where: 'Services, mega-menu, home, contact options',
    type: 'capability',
    evidence:
      'Owner statement 2026-10-16: the team covers all listed technologies. Confirm per row in docs/capability-matrix.md. Approved by owner 2026-10-21.',
    status: 'approved',
  },
  {
    id: 'team-roles',
    claim:
      'The team includes designers, web and app developers, AI engineers, integration, cloud/DevOps and SEO specialists, QA testers and project managers.',
    where: 'Home (Our team), About',
    type: 'capability',
    evidence: 'Owner statement 2026-10-16. Approved by owner 2026-10-21.',
    status: 'approved',
  },
  {
    id: 'pan-india',
    claim: 'CodeMindset is an Indian company delivering in every state and union territory.',
    where: 'Home, About, India pages, structured data (areaServed)',
    type: 'capability',
    evidence: 'Owner statement 2026-10-16',
    status: 'approved',
  },
  {
    id: 'fast-turnaround',
    claim:
      'Quick replies, quick written quotes and fast delivery (no specific times are published).',
    where: 'Home, service pages, FAQs, CTAs',
    type: 'practice',
    evidence: 'Owner statement 2026-10-16. Approved by owner 2026-10-21.',
    status: 'approved',
  },
  {
    id: 'written-quote',
    claim: 'A fixed, written quote is provided before work starts.',
    where: 'Home, service pages, FAQs',
    type: 'practice',
    evidence: 'Owner confirmation of standard engagement process. Approved by owner 2026-10-21.',
    status: 'approved',
  },
  {
    id: 'client-ownership',
    claim:
      'Code, accounts, domain and documentation belong to the client and are handed over at launch.',
    where: 'Home, service pages, FAQs',
    type: 'legal',
    evidence: 'Standard contract terms (not yet supplied). Approved by owner 2026-10-21.',
    status: 'approved',
  },
  {
    id: 'access-care',
    claim: 'Only the access a task needs is requested; the client can remove it any time.',
    where: 'Home (honest version)',
    type: 'practice',
    evidence: 'Owner confirmation of security practice. Approved by owner 2026-10-21.',
    status: 'approved',
  },
  {
    id: 'human-approval-ai',
    claim: 'AI systems answer from approved information and hand over to a person where needed.',
    where: 'AI chatbots & automation',
    type: 'practice',
    evidence: 'Owner confirmation. Approved by owner 2026-10-21.',
    status: 'approved',
  },
  {
    id: 'whatsapp',
    claim: '+91 80777 27669 is reachable on WhatsApp.',
    where: 'All WhatsApp buttons',
    type: 'capability',
    evidence: 'Owner confirmation 2026-10-16',
    status: 'approved',
  },
  {
    id: 'ssx-ownership',
    claim: 'CodeMindset owns Social ScaleX; Social ScaleX handles marketing and advertising.',
    where: 'Home FAQ, footer, About, structured data',
    type: 'legal',
    evidence: 'Owner confirmation 2026-10-15',
    status: 'approved',
  },
  {
    id: 'cwv-thresholds',
    claim: 'Core Web Vitals measure loading, responsiveness and visual stability.',
    where: 'Glossary',
    type: 'third-party',
    evidence: 'https://web.dev/articles/vitals',
    status: 'approved',
  },
  {
    id: 'published-prices',
    claim:
      'Website prices in the Price Maker (landing ₹3,499; business by pages to ₹19,999; service ₹21,999–₹29,999; e-commerce ₹24,999–₹49,999), final with no GST; domain renewal at registrar price; care plans ₹4,999 / ₹9,999.',
    where: 'Pricing (Price Maker), FAQ, llms.txt',
    type: 'practice',
    evidence:
      'Owner gave the price ranges and confirmed the Price Maker in chat, 2026-12-10/11; owner instructed “make it Live” on 2026-12-11.',
    status: 'approved',
  },
  {
    id: 'one-year-guarantees',
    claim:
      '1 year of free support and changes, revisions until the client is happy (within agreed scope), 30/70 payment, full ownership, refund before design starts.',
    where: 'Pricing, promises, FAQ, llms.txt',
    type: 'practice',
    evidence:
      'Owner statements in chat 2026-12-10/11; owner instructed “make it Live” on 2026-12-11.',
    status: 'approved',
  },
  {
    id: 'offers',
    claim:
      'Genuine 10% off for entrepreneurs, students and NGOs; 20% off upgrades of existing websites; 20% off the next service within 12 months; first-year domain and hosting free.',
    where: 'Price Maker, FAQ, llms.txt',
    type: 'practice',
    evidence:
      'Owner statements in chat 2026-12-10/11; owner instructed “make it Live” on 2026-12-11.',
    status: 'approved',
  },
];
