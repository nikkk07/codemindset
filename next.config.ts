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
  // Inline the (small) stylesheet into every page: one less round trip before first paint, which
  // matters most on slow mobile connections.
  experimental: { inlineCss: true },
};

export default nextConfig;
