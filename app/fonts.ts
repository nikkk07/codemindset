import { Instrument_Serif, Inter, Plus_Jakarta_Sans } from 'next/font/google';

/**
 * Fonts are downloaded at build time and self-hosted by Next.js (no requests to Google at runtime).
 * Plus Jakarta Sans: modern geometric UI and headings. Inter: the logo wordmark only.
 * Instrument Serif (italic, ~20 KB): the editorial accent in the hero headline on phones and
 * tablets. Preloaded, because it is part of the largest text on the screen.
 * All SIL Open Font License.
 */
export const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
  display: 'swap',
});

export const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const serif = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['italic'],
  variable: '--font-serif',
  display: 'swap',
});
