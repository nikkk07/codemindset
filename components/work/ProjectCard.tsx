import Link from 'next/link';
import type { Project } from '@/content/work';
import { CaseVisual } from './CaseVisual';

export const relationshipLabel = (p: Project) =>
  p.relationship === 'own-brand'
    ? p.visibility === 'public'
      ? 'Our own brand'
      : 'Our own product'
    : p.relationship === 'team-built'
      ? 'Built by our team'
      : 'Client project';

export const caseHref = (p: Project) => `/work/${p.slug}/`;

/**
 * A case story card: illustration, what it is, the strongest result and one key number.
 * Confidential projects show only their kind of business; no real name, link or screenshot exists.
 */
export function ProjectCard({ p, detailed = false }: { p: Project; detailed?: boolean }) {
  const top = p.metrics[0];
  return (
    <article className={`proj case-card${p.visibility === 'public' ? '' : ' proj--confidential'}`}>
      <Link href={caseHref(p)} className="case-card__link">
        <div className="case-card__visual">
          <CaseVisual p={p} />
          {p.visibility === 'public' ? null : (
            <span className="case-card__lock">Name withheld</span>
          )}
        </div>
        <div className="case-card__body">
          <p className="proj__meta">
            {relationshipLabel(p)} · {p.industry}
          </p>
          <h3>{p.name}</h3>
          <p className="case-card__headline">{p.headline}</p>
          {detailed && top ? (
            <p className="case-card__metric">
              <b>{top.value}</b> {top.label}
            </p>
          ) : null}
          <span className="case-card__more">Read the story ›</span>
        </div>
      </Link>
    </article>
  );
}
