import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CTABand, FAQSection } from '@/components/ui/Blocks';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { CheckIcon } from '@/components/ui/Icons';
import { JsonLd } from '@/components/ui/JsonLd';
import { CaseThumb } from '@/components/work/CaseThumb';
import { CaseVisual } from '@/components/work/CaseVisual';
import { ProjectCard, relationshipLabel } from '@/components/work/ProjectCard';
import { corePages } from '@/content/pages';
import { absoluteUrl, site } from '@/content/site';
import { buildMetadata, graph } from '@/lib/seo';
import { fitMeta, fitTitle } from '@/lib/text';
import { getVisibleProjects, isWorkEnabled, resolveRef } from '@/lib/visibility';

export const dynamicParams = false;

export function generateStaticParams() {
  return getVisibleProjects().map((p) => ({ slug: p.slug }));
}

const find = (slug: string) => getVisibleProjects().find((p) => p.slug === slug);

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const p = find((await params).slug);
  if (!p) return {};
  const meta = buildMetadata({
    title: fitTitle([`${p.name}: case study`, `${p.name} case study`, p.name]),
    description: fitMeta([
      p.headline,
      p.summary,
      p.challenge,
      ...p.built.map((b) => (/[.!?]$/.test(b) ? b : `${b}.`)),
    ]),
    path: `/work/${p.slug}/`,
    review: p.review,
    type: 'article',
  });
  // Share previews use the case's own designed thumbnail.
  const image = {
    url: absoluteUrl(`/work/thumbs/${p.slug}-1536.webp`),
    width: 1536,
    height: 1024,
    alt: `Illustration: ${p.name}`,
  };
  return {
    ...meta,
    openGraph: { ...meta.openGraph, images: [image] },
    twitter: { ...meta.twitter, images: [image.url] },
  };
}

export default async function CasePage({ params }: { params: Promise<{ slug: string }> }) {
  if (!isWorkEnabled()) notFound();
  const p = find((await params).slug);
  if (!p) notFound();
  const path = `/work/${p.slug}/`;
  const crumbs = [
    { name: 'Our work', path: corePages.work.path },
    { name: p.name, path },
  ];
  const services = p.services.map((r) => resolveRef(r)).filter((x) => x !== null);
  const more = getVisibleProjects()
    .filter((x) => x.slug !== p.slug && x.category === p.category)
    .concat(getVisibleProjects().filter((x) => x.slug !== p.slug && x.category !== p.category))
    .slice(0, 3);

  return (
    <>
      {/* 1. The story in one line, with the product on screen */}
      <section className="case-hero" aria-labelledby="case-title">
        <div className="container">
          <Breadcrumbs items={crumbs} />
          <div className="case-hero__grid">
            <div>
              <p className="ap-eyebrow">
                {relationshipLabel(p)} · {p.industry} · {p.year}
              </p>
              <h1 id="case-title">{p.name}</h1>
              <p className="case-hero__headline">{p.headline}</p>
              <p className="case-hero__summary">{p.summary}</p>
              {p.visibility === 'public' && p.url ? (
                <a href={p.url} className="ap-link" target="_blank" rel="noopener">
                  Visit the live site ↗<span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                <p className="case-hero__note">
                  Live today. The name is withheld to protect the business.
                </p>
              )}
            </div>
            {p.visibility === 'public' ? (
              <CaseVisual p={p} priority />
            ) : (
              <div className="case-hero__thumb">
                <CaseThumb p={p} priority sizes="(min-width: 1000px) 640px, 100vw" />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Results first: numbers we can show and prove */}
      <section className="case-results" aria-labelledby="results-title">
        <div className="container">
          <h2 id="results-title" className="case-h2">
            What changed?
          </h2>
          <ul className="case-metrics">
            {p.metrics.map((m, i) => (
              <li key={m.label} style={{ '--i': i } as React.CSSProperties}>
                <b>{m.value}</b>
                <span>{m.label}</span>
                {m.note ? <small>{m.note}</small> : null}
              </li>
            ))}
          </ul>
          {p.running ? (
            <p className="case-running">
              <strong>Running cost after launch:</strong> {p.running}
            </p>
          ) : null}
        </div>
      </section>

      {/* 3. The problem and the build */}
      <section className="section" aria-labelledby="challenge-title">
        <div className="container case-split">
          <div>
            <p className="ap-eyebrow">The challenge</p>
            <h2 id="challenge-title" className="case-h2">
              What was the problem?
            </h2>
            <p className="case-lead">{p.challenge}</p>
          </div>
          <div>
            <p className="ap-eyebrow">What we built</p>
            <h2 className="case-h2">What did we build?</h2>
            <ul className="case-built">
              {p.built.map((b) => (
                <li key={b}>
                  <CheckIcon />
                  {b}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 4. How it works, drawn as a flow */}
      <section className="section section--alt" aria-labelledby="flow-title">
        <div className="container">
          <div className="ap-head">
            <p className="ap-eyebrow">How it works</p>
            <h2 id="flow-title">How does it work, step by step?</h2>
          </div>
          <ol className="case-flow">
            {p.flow.map((f, i) => (
              <li key={f.title} style={{ '--i': i } as React.CSSProperties}>
                <span className="case-flow__n" aria-hidden="true">
                  {i + 1}
                </span>
                <h3>{f.title}</h3>
                <p>{f.text}</p>
              </li>
            ))}
          </ol>
          <ul className="case-stack" aria-label="Built with">
            {p.stack.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </section>

      {services.length > 0 ? (
        <section className="sv-section sv-section--tight" aria-labelledby="want-title">
          <div className="container">
            <div className="ap-head">
              <h2 id="want-title">Want something like this?</h2>
              <p>The services behind this project:</p>
            </div>
            <ul className="sv-related case-services">
              {services.map((s) => (
                <li key={s.href}>
                  <Link href={s.href}>{s.label} ›</Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      <FAQSection title={`${p.name}: questions`} items={p.faqs} where={`case-${p.slug}`} />

      {more.length > 0 ? (
        <section className="section section--alt" aria-labelledby="more-title">
          <div className="container">
            <div className="ap-head">
              <h2 id="more-title">More stories.</h2>
              <Link href={corePages.work.path} className="ap-link">
                All work ›
              </Link>
            </div>
            <div className="case-grid">
              {more.map((x) => (
                <ProjectCard key={x.slug} p={x} />
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <CTABand where={`case-${p.slug}`} title="Want results like these? Tell us what you need." />

      <JsonLd
        data={graph({
          '@type': 'CreativeWork',
          '@id': `${absoluteUrl(path)}#case`,
          name: p.name,
          headline: p.headline,
          description: p.summary,
          url: absoluteUrl(path),
          dateCreated: p.year,
          genre: 'Case study',
          about: p.industry,
          keywords: p.stack.join(', '),
          creator: { '@id': `${site.url}/#organization` },
          ...(p.visibility === 'public' && p.url ? { mainEntityOfPage: p.url } : {}),
        })}
      />
    </>
  );
}
