import type { Project } from '@/content/work';

/** A case's designed thumbnail (illustration, no real brand), responsive and lazy by default. */
export function CaseThumb({
  p,
  priority = false,
  sizes = '(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw',
}: {
  p: Project;
  priority?: boolean;
  sizes?: string;
}) {
  const base = `/work/thumbs/${p.slug}`;
  return (
    // Static export serves images unoptimised, so this plain img carries its own WebP srcset.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className="case-thumb"
      src={`${base}-768.webp`}
      srcSet={`${base}-768.webp 768w, ${base}-1536.webp 1536w`}
      sizes={sizes}
      width={1536}
      height={1024}
      alt={`Illustration: ${p.name}`}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : 'auto'}
      decoding="async"
    />
  );
}
