import type { Metadata, Viewport } from 'next';
import { ActionBar } from '@/components/layout/ActionBar';
import { LumiRoot } from '@/components/lumi/LumiRoot';
import { getVisibleHubs, getVisibleProjects } from '@/lib/visibility';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { ScrollManager } from '@/components/layout/ScrollManager';
import { JsonLd } from '@/components/ui/JsonLd';
import { site } from '@/content/site';
import { isProduction } from '@/lib/env';
import { CrmBeacon } from '@/components/analytics/CrmBeacon';
import { Reveal } from '@/components/motion/Reveal';
import { graph, organizationJsonLd, websiteJsonLd } from '@/lib/seo';
import './styles/tokens.css';
import './styles/base.css';
import './styles/layout.css';
import './styles/components.css';
import './styles/home.css';
import './styles/pages.css';
import './styles/forms.css';
import './styles/calm.css';
import './styles/premium.css';
import './styles/apple.css';
import './styles/experience.css';
import './styles/lumi.css';
import './styles/polish.css';
import './styles/pricing.css';
import './styles/devices.css';
import './styles/devices-real.css';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}, ${site.tagline}`, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: '#ffffff',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-scroll-behavior: page changes jump straight to the top instead of smooth-scrolling
    // through the new page (CSS smooth scrolling stays on for in-page #links).
    <html lang={site.language} data-scroll-behavior="smooth">
      <body>
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        <Header />
        <main id="main" tabIndex={-1}>
          {children}
        </main>
        <Footer />
        <ActionBar />
        <LumiRoot
          data={{
            services: getVisibleHubs().map((h) => ({ slug: h.slug, name: h.title })),
            cases: getVisibleProjects().map((p) => ({
              slug: p.slug,
              name: p.name,
              headline: p.headline,
              industry: p.industry,
            })),
          }}
        />
        <ScrollManager />
        <Reveal />
        <JsonLd data={graph(organizationJsonLd(), websiteJsonLd())} />
        {isProduction() && site.analytics.cloudflareToken ? (
          // Cloudflare Web Analytics: cookie-free page views, no personal data.
          <script
            defer
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: site.analytics.cloudflareToken })}
          />
        ) : null}
        <CrmBeacon beacon={isProduction()} />
      </body>
    </html>
  );
}
