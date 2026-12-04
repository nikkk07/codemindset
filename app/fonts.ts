import { Instrument_Serif } from 'next/font/google';

/**
 * Display serif for headings only (Ink & Champagne, 2026-12). next/font downloads it at build time
 * and serves it from our own domain: no request to Google from visitors' browsers, and the CSP's
 * font-src 'self' still holds. Body text stays on the zero-download system font stack.
 */
export const display = Instrument_Serif({
  subsets: ['latin'],
  weight: '400',
  style: ['normal', 'italic'],
  display: 'optional',
  variable: '--font-display',
  adjustFontFallback: true,
});
