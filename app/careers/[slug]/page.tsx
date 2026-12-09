import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ApplyForm } from '@/components/careers/ApplyForm';
import { JsonLd } from '@/components/ui/JsonLd';
import { PageHero } from '@/components/ui/PageHero';
import { absoluteUrl, site } from '@/content/site';
import { employmentType, getJob, getJobs } from '@/lib/cms';
import { buildMetadata, graph } from '@/lib/seo';
import { orPlaceholder } from '@/lib/static-params';

type Params = { params: Promise<{ slug: string }> };
export const dynamicParams = false;

export function generateStaticParams() {
  return orPlaceholder(
    getJobs().map((j) => ({ slug: j.slug })),
    'slug',
  );
}

export async function generateMetadata({ params }: Params) {
  const j = getJob((await params).slug);
  if (!j) return {};
  return buildMetadata({
    title: `${j.title} job (${j.mode === 'Remote' ? 'Remote, India' : j.location})`,
    description:
      j.summary ||
      `${site.name} is hiring a ${j.title}: ${j.type}, ${j.mode.toLowerCase()}${j.experience ? `, ${j.experience}` : ''}. Apply online.`,
    path: `/careers/${j.slug}/`,
    review: 'approved',
  });
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** One open role: details, Google Jobs structured data and the apply form. */
export default async function JobPage({ params }: Params) {
  const j = getJob((await params).slug);
  if (!j) notFound();
  const where = j.mode === 'Remote' ? 'Remote (India)' : `${j.mode} · ${j.location}`;
  const html = [
    j.description ? `<p>${esc(j.description).replace(/\n+/g, '</p><p>')}</p>` : '',
    j.responsibilities.length
      ? `<h3>What you’ll do</h3><ul>${j.responsibilities.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>`
      : '',
    j.requirements.length
      ? `<h3>What we look for</h3><ul>${j.requirements.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>`
      : '',
  ].join('');
  const posting = {
    '@type': 'JobPosting',
    title: j.title,
    description: html || `<p>${esc(j.summary || j.title)}</p>`,
    datePosted: j.posted,
    ...(j.closes ? { validThrough: `${j.closes}T23:59:59+05:30` } : {}),
    employmentType: employmentType(j.type),
    hiringOrganization: {
      '@type': 'Organization',
      name: site.name,
      sameAs: absoluteUrl('/'),
      logo: absoluteUrl('/brand/codemindset-logo-512.png'),
    },
    identifier: { '@type': 'PropertyValue', name: site.name, value: j.slug },
    directApply: true,
    url: absoluteUrl(`/careers/${j.slug}/`),
    ...(j.mode === 'Remote'
      ? {
          jobLocationType: 'TELECOMMUTE',
          applicantLocationRequirements: { '@type': 'Country', name: 'India' },
        }
      : {
          jobLocation: {
            '@type': 'Place',
            address: {
              '@type': 'PostalAddress',
              addressLocality: j.location,
              addressCountry: 'IN',
            },
          },
        }),
  };
  return (
    <>
      <PageHero
        crumbs={[
          { name: 'Careers', path: '/careers/' },
          { name: j.title, path: `/careers/${j.slug}/` },
        ]}
        eyebrow={[j.team, j.type].filter(Boolean).join(' · ') || 'Open role'}
        title={j.title}
        lead={j.summary || undefined}
      />
      <section className="section section--flush-top">
        <div className="container job-detail">
          <dl className="job-facts">
            <div>
              <dt>Where</dt>
              <dd>{where}</dd>
            </div>
            <div>
              <dt>Type</dt>
              <dd>{j.type}</dd>
            </div>
            {j.experience ? (
              <div>
                <dt>Experience</dt>
                <dd>{j.experience}</dd>
              </div>
            ) : null}
            {j.salary ? (
              <div>
                <dt>Salary</dt>
                <dd>{j.salary}</dd>
              </div>
            ) : null}
            {j.closes ? (
              <div>
                <dt>Apply by</dt>
                <dd>
                  {new Date(`${j.closes}T00:00:00Z`).toLocaleDateString('en-IN', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    timeZone: 'UTC',
                  })}
                </dd>
              </div>
            ) : null}
          </dl>
          <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
          <p>
            <Link href="/careers/">← All open roles</Link>
          </p>
        </div>
      </section>
      <section className="section section--alt" aria-labelledby="apply-title">
        <div className="container apply-wrap">
          <h2 id="apply-title">Apply for this role</h2>
          <ApplyForm
            roles={getJobs().map((x) => ({ slug: x.slug, title: x.title }))}
            jobId={j.slug}
          />
        </div>
      </section>
      <JsonLd data={graph(posting)} />
    </>
  );
}
