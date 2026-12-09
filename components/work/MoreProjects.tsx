import { getCmsProjects } from '@/lib/cms';

/** Extra delivered projects added from the CRM, after the detailed case studies. */
export function MoreProjects() {
  const items = getCmsProjects();
  if (!items.length) return null;
  return (
    <section className="section section--alt" aria-labelledby="more-projects">
      <div className="container">
        <h2 id="more-projects" className="testimonials__title">
          More projects we’ve delivered
        </h2>
        <ul className="more-projects">
          {items.map((p) => (
            <li key={p.slug} className="more-project">
              {p.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={p.image}
                  alt={`${p.name} logo`}
                  width={160}
                  height={64}
                  loading="lazy"
                  decoding="async"
                />
              ) : null}
              <h3>{p.name}</h3>
              <p className="more-project__meta">
                {[p.category, p.year].filter(Boolean).join(' · ')}
              </p>
              {p.summary ? <p>{p.summary}</p> : null}
              {p.services.length ? (
                <ul className="more-project__tags">
                  {p.services.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
              ) : null}
              {p.url ? (
                <a href={p.url} target="_blank" rel="noopener noreferrer">
                  Visit {new URL(p.url).hostname.replace(/^www\./, '')} ↗
                </a>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
