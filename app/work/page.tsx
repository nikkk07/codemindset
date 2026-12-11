import { notFound } from 'next/navigation';
import { CTABand } from '@/components/ui/Blocks';
import { JsonLd } from '@/components/ui/JsonLd';
import { PageHero } from '@/components/ui/PageHero';
import { ProjectCard } from '@/components/work/ProjectCard';
import { WorkFilter } from '@/components/work/WorkFilter';
import { MoreProjects } from '@/components/work/MoreProjects';
import { Testimonials } from '@/components/work/Testimonials';
import { corePages } from '@/content/pages';
import { CATEGORY_LABEL, type CaseCategory } from '@/content/work';
import { absoluteUrl, site } from '@/content/site';
import { buildMetadata, graph, itemListJsonLd } from '@/lib/seo';
import { getVisibleProjects, isWorkEnabled } from '@/lib/visibility';

const page = corePages.work;
export const metadata = buildMetadata(page);

export default function WorkPage() {
  if (!isWorkEnabled()) notFound();
  const projects = getVisibleProjects();
  const categories = (Object.keys(CATEGORY_LABEL) as CaseCategory[])
    .map((id) => ({
      id,
      label: CATEGORY_LABEL[id],
      count: projects.filter((p) => p.category === id).length,
    }))
    .filter((c) => c.count > 0);

  return (
    <>
      <PageHero
        crumbs={[{ name: 'Our work', path: page.path }]}
        eyebrow="Our work"
        title="Real products,"
        accent="live and working."
        lead={`${site.name} has built websites, booking platforms, AI tools and CRMs that businesses use every day. Each story shows the problem, what we built and the results we can prove.`}
      />
      <section className="section section--flush-top" aria-labelledby="projects-title">
        <div className="container">
          <h2 id="projects-title" className="sr-only">
            Case studies
          </h2>
          <WorkFilter categories={categories}>
            <div className="case-grid">
              {projects.map((p, i) => (
                <div key={p.slug} data-cat={p.category}>
                  <ProjectCard p={p} detailed priority={i === 0} />
                </div>
              ))}
            </div>
          </WorkFilter>
          <p className="work-note">
            Names are withheld to protect each business, except Social ScaleX, our own brand. Every
            number is measured or comes from the build itself, with its source shown.
          </p>
        </div>
      </section>
      <MoreProjects />
      <Testimonials />
      <CTABand where="work" title="Want to be the next story? Tell us what you need." />
      <JsonLd
        data={graph(
          itemListJsonLd(
            `Case studies by ${site.name}`,
            projects.map((p) => ({ name: p.name, url: absoluteUrl(`/work/${p.slug}/`) })),
          ),
        )}
      />
    </>
  );
}
