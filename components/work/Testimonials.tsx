import { getTestimonials } from '@/lib/cms';

/** Real words from real clients (published from the CRM only with the client's consent). */
export function Testimonials({ title = 'What clients say' }: { title?: string }) {
  const items = getTestimonials();
  if (!items.length) return null;
  return (
    <section className="section" aria-labelledby="testimonials-title">
      <div className="container">
        <h2 id="testimonials-title" className="testimonials__title">
          {title}
        </h2>
        <ul className="testimonials">
          {items.map((t) => (
            <li key={t.slug}>
              <figure className="testimonial">
                <blockquote>
                  <p>“{t.quote}”</p>
                </blockquote>
                <figcaption>
                  <b>{t.name}</b>
                  {t.role || t.company ? (
                    <span>{[t.role, t.company].filter(Boolean).join(', ')}</span>
                  ) : null}
                  {t.projectUrl ? (
                    <a href={t.projectUrl} target="_blank" rel="noopener noreferrer">
                      See the project ↗
                    </a>
                  ) : null}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
