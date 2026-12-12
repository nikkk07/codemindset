'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

/** Pages about websites, where the mobile bar offers the Price Maker instead of the quote form. */
const WEBSITE_PAGES = [
  '/services/website-development',
  '/pricing',
  '/industries/',
  '/india/',
  '/for/',
  '/knowledge/',
];

/** Other pricing pages: the bar jumps to that page's own calculator. */
const OWN: [string, string, string][] = [
  ['/pricing/seo-aeo-geo', '#search-plans', 'My plan'],
  ['/pricing/ai-chatbot', '#quote', 'Start'],
  ['/pricing/app', '#quote', 'My quote'],
  ['/pricing/crm', '#quote', 'My quote'],
  ['/services/seo-services', '/pricing/seo-aeo-geo/#search-plans', 'My plan'],
  ['/services/ai-chatbots-automation', '/pricing/ai-chatbot/', 'See price'],
  ['/services/mobile-app-development', '/pricing/app/', 'My quote'],
  ['/services/crm-whatsapp-integration', '/pricing/crm/', 'My quote'],
];

export function QuoteOrPrice() {
  const path = usePathname() ?? '';
  const own = OWN.find(([p]) => path.startsWith(p));
  if (own)
    return (
      <Link href={own[1]} className="action-bar__quote">
        {own[2]}
      </Link>
    );
  const website = WEBSITE_PAGES.some((p) => path.startsWith(p));
  return website ? (
    <Link href="/pricing/#price-maker" className="action-bar__quote">
      My price
    </Link>
  ) : (
    <Link href="/contact/" className="action-bar__quote">
      Get a quote
    </Link>
  );
}
