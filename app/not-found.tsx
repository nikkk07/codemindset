import Link from 'next/link';
import { corePages } from '@/content/pages';
import { hubs } from '@/content/services';

export default function NotFound() {
  const popular = hubs.filter((h) => h.segment === 'everyday');
  return (
    <section className="section">
      <div
        className="container"
        style={{ display: 'flex', flexDirection: 'column', gap: 16, maxWidth: 760 }}
      >
        <p className="eyebrow">Page not found</p>
        <h1>This page doesn’t exist</h1>
        <p className="lead">
          The link may be out of date, or the address may have a typo. One of these is probably what
          you were looking for.
        </p>
        <div className="btn-row">
          <Link href="/" className="btn btn--primary">
            Home
          </Link>
          <Link href={corePages.contact.path} className="btn btn--outline">
            Get a free quote
          </Link>
        </div>
        <h2 style={{ marginTop: 24 }}>What do you need?</h2>
        <ul className="regions">
          {popular.map((h) => (
            <li key={h.slug}>
              <Link href={`/services/${h.slug}/`}>
                {h.plainTitle} <small>→</small>
              </Link>
            </li>
          ))}
          <li>
            <Link href={corePages.services.path}>
              All services <small>→</small>
            </Link>
          </li>
          <li>
            <Link href={corePages.work.path}>
              Our work <small>→</small>
            </Link>
          </li>
          <li>
            <Link href={corePages.guides.path}>
              Guides <small>→</small>
            </Link>
          </li>
        </ul>
      </div>
    </section>
  );
}
