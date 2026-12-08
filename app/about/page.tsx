import Link from 'next/link';
import { BrandDuo } from '@/components/brand/BrandDuo';
import { CTABand } from '@/components/ui/Blocks';
import { PageHero } from '@/components/ui/PageHero';
import { Promises } from '@/components/ui/Promises';
import { corePages } from '@/content/pages';
import { site } from '@/content/site';
import { buildMetadata } from '@/lib/seo';

const page = corePages.about;
export const metadata = buildMetadata(page);

const mindset = [
  { title: 'Understand', text: 'Your business and the problem first, in your words.' },
  { title: 'Plan', text: 'Map the process, people and data before choosing technology.' },
  { title: 'Build in stages', text: 'Working versions early, checked with you at every stage.' },
  { title: 'Measure', text: 'Compare the result with how things worked before.' },
];

/** Who works on a project, and what each role makes sure of. No names, by design. */
const team: { role: string; short: string; does: string }[] = [
  { role: 'UI/UX designers', short: 'UX', does: 'Make it obvious what to tap next.' },
  { role: 'Web developers', short: 'WD', does: 'Build fast, mobile-first websites.' },
  { role: 'App developers', short: 'AD', does: 'Build and publish Android and iPhone apps.' },
  { role: 'AI & automation engineers', short: 'AI', does: 'Build chatbots that answer for you.' },
  { role: 'Integration specialists', short: 'IN', does: 'Connect your website, WhatsApp and CRM.' },
  {
    role: 'Cloud & DevOps engineers',
    short: 'OPS',
    does: 'Keep hosting fast, secure and backed up.',
  },
  { role: 'SEO specialists', short: 'SEO', does: 'Help customers find you on Google and AI.' },
  { role: 'QA testers', short: 'QA', does: 'Test on real phones before anything goes live.' },
  { role: 'Project managers', short: 'PM', does: 'Keep you updated in plain words.' },
];

export default function AboutPage() {
  return (
    <>
      <PageHero
        crumbs={[{ name: 'About', path: page.path }]}
        eyebrow={`About ${site.name}`}
        title="A website and software company"
        accent="for growing businesses."
        lead={`${site.name} is an Indian company that builds websites, mobile apps, AI chatbots, CRMs and custom software for growing businesses. You get a fixed written quote, plain-language updates and full ownership of everything we build.`}
      />

      <section className="section" aria-labelledby="facts-title">
        <div className="container">
          <div className="ap-head">
            <p className="ap-eyebrow">In short</p>
            <h2 id="facts-title">Who is {site.name}?</h2>
            <p>
              {site.name} is a website, app and software development company based in India, working
              with businesses across the country.
            </p>
          </div>
          <dl className="xp-facts">
            <div>
              <dt>What we build</dt>
              <dd>
                Websites, mobile apps, AI chatbots, CRM and WhatsApp integration, SEO and custom
                software.
              </dd>
            </div>
            <div>
              <dt>Who we work with</dt>
              <dd>Growing businesses, startups and agencies, anywhere in India.</dd>
            </div>
            <div>
              <dt>Delivered so far</dt>
              <dd>
                {site.proof.websitesLive} websites live.{' '}
                <Link href={corePages.work.path}>See our work</Link>
              </dd>
            </div>
            <div>
              <dt>How we work</dt>
              <dd>
                Remotely, by call, WhatsApp and video, with fixed written quotes.{' '}
                <Link href={corePages.process.path}>Our process</Link>
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="section section--alt" aria-labelledby="mindset-title">
        <div className="container">
          <div className="ap-head">
            <p className="ap-eyebrow">{site.tagline}</p>
            <h2 id="mindset-title">What does “{site.tagline}” mean?</h2>
            <p>
              It means we solve problems in clear, repeatable steps, so every project reliably
              produces a result.
            </p>
          </div>
          <ol className="xp-flow">
            {mindset.map((m, i) => (
              <li key={m.title} style={{ '--i': i } as React.CSSProperties}>
                <span className="xp-flow__node" aria-hidden="true">
                  {i + 1}
                </span>
                <h3>{m.title}</h3>
                <p>{m.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="brands-title">
        <div className="container">
          <BrandDuo />
        </div>
      </section>

      <section className="section section--alt" aria-labelledby="team-title">
        <div className="container">
          <div className="ap-head">
            <p className="ap-eyebrow">Our team</p>
            <h2 id="team-title">Who will work on my project?</h2>
            <p>
              The specialists your project needs, from design to testing, working as one team under
              one roof.
            </p>
            <Link href={corePages.careers.path} className="ap-link">
              Join the team ›
            </Link>
          </div>
          <ul className="xp-team">
            {team.map((t) => (
              <li key={t.role}>
                <span className="xp-team__avatar" aria-hidden="true">
                  {t.short}
                </span>
                <h3>{t.role}</h3>
                <p>{t.does}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Promises />

      <CTABand where="about" />
    </>
  );
}
