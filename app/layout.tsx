import type { Metadata, Viewport } from 'next';
import { ActionBar } from '@/components/layout/ActionBar';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { ScrollManager } from '@/components/layout/ScrollManager';
import { JsonLd } from '@/components/ui/JsonLd';
import { site } from '@/content/site';
import { isProduction } from '@/lib/env';
import { CrmBeacon } from '@/components/analytics/CrmBeacon';
import { Fx } from '@/components/motion/Fx';
import { Reveal } from '@/components/motion/Reveal';
import { display } from './fonts';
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
import './styles/lux.css';

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}, ${site.tagline}`, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: '#0a0a0f',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={site.language} className={display.variable}>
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
        <ScrollManager />
        <Reveal />
        <Fx />
        <JsonLd data={graph(organizationJsonLd(), websiteJsonLd())} />
        {isProduction() && site.analytics.cloudflareToken ? (
          // Cloudflare Web Analytics: cookie-free page views, no personal data.
          <script
            defer
            src="https://static.cloudflareinsights.com/beacon.min.js"
            data-cf-beacon={JSON.stringify({ token: site.analytics.cloudflareToken })}
          />
        ) : null}
        {isProduction() ? <CrmBeacon /> : null}
      </body>
    </html>
  );
}
