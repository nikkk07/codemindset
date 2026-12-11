import type { Project } from '@/content/work';
import { CaseThumb } from './CaseThumb';
import { FlipCard } from './FlipCard';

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
 * A case story card that flips on tap to show Before and After (see FlipCard).
 * Confidential projects show only their kind of business; no real name, link or screenshot exists.
 */
export function ProjectCard({
  p,
  detailed = false,
  priority = false,
}: {
  p: Project;
  detailed?: boolean;
  /** The first card on screen loads its picture straight away. */
  priority?: boolean;
}) {
  return (
    <article className={`proj case-card${p.visibility === 'public' ? '' : ' proj--confidential'}`}>
      <FlipCard
        href={caseHref(p)}
        name={p.name}
        meta={`${relationshipLabel(p)} · ${p.industry}`}
        headline={p.headline}
        before={p.challenge}
        after={p.metrics.map((m) => ({ value: m.value, label: m.label }))}
        built={p.built}
        confidential={p.visibility !== 'public'}
        visual={<CaseThumb p={p} priority={priority} />}
        detailed={detailed}
      />
    </article>
  );
}
