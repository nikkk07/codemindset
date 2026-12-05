import type { NextConfig } from 'next';

/**
 * Static export: every page is pre-built into out/ and served by Cloudflare Workers static assets
 * (see wrangler.jsonc). Security and robots headers live in out/_headers, written after the build
 * by scripts/write-headers.ts from lib/security-headers.ts. The enquiry form posts to the Worker.
 */
const nextConfig: NextConfig = {
  output: 'export',
  trailingSlash: true,
  poweredByHeader: false,
  reactStrictMode: true,
  // Images are already compressed WebP; there is no image optimisation server on a static host.
  images: { unoptimized: true },
  // The stylesheet stays a separate file (cached for a year) rather than inlined: inlining copied
  // ~120 KB of CSS into every page twice (HTML + page data), making each page ~4x heavier and slower
  // to start on phones. Measured: home page 93 KB → 22 KB compressed, blocking time down ~70%.
  experimental: { inlineCss: false },
};

export default nextConfig;
