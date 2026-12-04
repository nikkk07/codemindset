import Image from 'next/image';
import { CheckIcon } from '@/components/ui/Icons';
import type { Project } from '@/content/work';

const host = (url: string) => new URL(url).hostname.replace(/^www\./, '');

const label = (p: Project) =>
  p.relationship === 'own-brand'
    ? 'Our own brand'
    : p.relationship === 'team-built'
      ? 'Built by our team'
      : 'Client project';

/**
 * A live project. Public: real screenshot, name and a link to the live site. Confidential: the
 * name, URL and real screenshot never reach the page (not even hidden or blurred in the HTML),
 * only the kind of business, what was built and a pre-blurred image.
 */
export function ProjectCard({ p, detailed = false }: { p: Project; detailed?: boolean }) {
  const open = p.visibility === 'public';
  const meta = (
    <p className="proj__meta">
      {label(p)} · {p.kind} · {p.industry}
      {open && p.location ? ` · ${p.location}` : ''}
    </p>
  );
  const built = detailed ? (
    <ul>
      {p.built.map((b) => (
        <li key={b}>
          <CheckIcon />
          {b}
        </li>
      ))}
    </ul>
  ) : null;

  if (!open) {
    return (
      <article className="proj proj--confidential" data-tilt>
        <div className="proj__img">
          <Image
            src={p.image.replace(/\.webp$/, '-confidential.webp')}
            alt=""
            width={800}
            height={500}
            sizes="(min-width: 1024px) 560px, 100vw"
          />
          <span className="proj__lock">Confidential</span>
        </div>
        <div className="proj__body">
          {meta}
          <h3>
            Confidential client{' '}
            <span className="proj__name-hidden" aria-hidden="true">
              Name withheld
            </span>
          </h3>
          <p>{p.summary}</p>
          {built}
          <p className="proj__note">Name and link withheld at the client’s request.</p>
        </div>
      </article>
    );
  }

  return (
    <article className="proj" data-tilt>
      <a
        href={p.url}
        className="proj__img"
        target="_blank"
        rel="noopener"
        tabIndex={-1}
        aria-hidden="true"
      >
        <Image
          src={p.image}
          alt=""
          width={800}
          height={500}
          sizes="(min-width: 1024px) 560px, 100vw"
        />
      </a>
      <div className="proj__body">
        {meta}
        <h3>{p.name}</h3>
        <p>{p.summary}</p>
        {built}
        <a href={p.url} className="proj__link" target="_blank" rel="noopener">
          Visit {host(p.url)} ↗<span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </article>
  );
}
