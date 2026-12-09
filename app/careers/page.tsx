import { ApplyForm } from '@/components/careers/ApplyForm';
import { JobCard } from '@/components/careers/JobCard';
import { PageHero } from '@/components/ui/PageHero';
import { SectionHead } from '@/components/ui/Blocks';
import { teamRoles } from '@/content/home';
import { corePages } from '@/content/pages';
import { site } from '@/content/site';
import { getJobs } from '@/lib/cms';
import { buildMetadata } from '@/lib/seo';

const page = corePages.careers;
export const metadata = buildMetadata(page);

export default function CareersPage() {
  const jobs = getJobs();
  return (
    <>
      <PageHero
        crumbs={[{ name: 'Careers', path: page.path }]}
        eyebrow="Careers"
        title="Build useful technology"
        accent="for businesses across India."
        lead={`${site.name} brings together designers, developers, AI engineers and specialists who like solving real business problems.`}
      />
      <section className="section" aria-labelledby="open-roles">
        <div className="container">
          <SectionHead
            id="open-roles"
            eyebrow="Open roles"
            title={
              jobs.length
                ? `${jobs.length} open ${jobs.length === 1 ? 'role' : 'roles'}`
                : 'No open roles right now'
            }
          />
          {jobs.length ? (
            <ul className="job-list">
              {jobs.map((j) => (
                <JobCard key={j.slug} job={j} />
              ))}
            </ul>
          ) : (
            <p className="careers-note">
              You’re still welcome to apply below; we keep good profiles on file for future roles.
            </p>
          )}
        </div>
      </section>
      <section className="section section--alt" aria-labelledby="apply-title">
        <div className="container apply-wrap">
          <SectionHead
            id="apply-title"
            eyebrow="Apply"
            title={jobs.length ? 'Apply for a role' : 'Send your profile'}
          />
          <ApplyForm roles={jobs.map((j) => ({ slug: j.slug, title: j.title }))} />
        </div>
      </section>
      <section className="section">
        <div className="container">
          <SectionHead eyebrow="Roles we work with" title="The skills on our team" />
          <ul className="chips">
            {teamRoles.map((r) => (
              <li key={r} className="chip">
                {r}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
