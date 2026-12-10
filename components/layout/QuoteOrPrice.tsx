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

export function QuoteOrPrice() {
  const path = usePathname() ?? '';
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
