import { corePages } from '@/content/pages';
import { absoluteUrl, site } from '@/content/site';
import {
  getVisibleAudiences,
  getVisibleGlossary,
  getVisibleHubs,
  getVisibleIndustries,
  getVisibleLongGuides,
  getPageSubs,
  getVisibleProjects,
  getVisibleSubs,
  guideHref,
  hubHref,
  isGuideVisible,
  subHref,
} from '@/lib/visibility';

export const dynamic = 'force-static';

/**
 * /llms.txt — a plain-text summary for AI assistants (llmstxt.org proposal).
 * Lists only pages that are visible in this environment.
 */
export function GET() {
  const hubs = getVisibleHubs();
  const lines: string[] = [
    `# ${site.name}`,
    '',
    `> ${site.description}`,
    '',
    `${site.name} (${site.tagline}) serves businesses in every state and union territory of India. Contact: ${site.email}, or call or WhatsApp from the contact page.`,
    '',
    '## Services',
  ];
  for (const h of hubs) {
    lines.push(`- [${h.title}](${absoluteUrl(hubHref(h.slug))}): ${h.plainTitle}. ${h.blurb}.`);
    for (const s of getPageSubs(h))
      lines.push(`  - [${s.title}](${absoluteUrl(subHref(h.slug, s.slug))}): ${s.plain}`);
    const rest = getVisibleSubs(h).filter((s) => !s.page);
    if (rest.length > 0) lines.push(`  - Also: ${rest.map((s) => s.name).join(', ')}.`);
  }
  const work = getVisibleProjects();
  if (work.length > 0) {
    lines.push('', `## Case studies (${site.proof.websitesLive} websites delivered)`);
    for (const p of work)
      lines.push(
        `- [${p.name}](${absoluteUrl(`/work/${p.slug}/`)}): ${p.kind}, ${p.industry}. ${p.headline}`,
      );
  }
  const audiences = getVisibleAudiences();
  const industries = getVisibleIndustries();
  if (audiences.length + industries.length > 0) {
    lines.push('', '## Solutions');
    for (const a of audiences)
      lines.push(`- [For ${a.name.toLowerCase()}](${absoluteUrl(`/for/${a.slug}/`)}): ${a.short}`);
    for (const i of industries)
      lines.push(
        `- [${i.name}](${absoluteUrl(`/industries/${i.slug}/`)}): ${i.intro.split('. ')[0]}.`,
      );
  }
  lines.push(
    '',
    `## Website pricing (${absoluteUrl(corePages.pricing.path)})`,
    '- Website types: landing page website, business website, blog website, service business website (bookings and payments), e-commerce website (online store).',
    '- The exact price is shown by the Price Maker after six quick questions; prices are final, with no GST added.',
    '- Included: design for the brand, first-year domain, hosting and SSL, Google Search Console and GA4, UPI QR and order button, 1 year of free support and changes, and every login in the client’s name.',
    '- From year two, custom-built websites cost only the domain renewal at the registrar’s price; no hosting or maintenance fee. WordPress hosting and Shopify subscriptions are paid directly to those providers.',
    '- Payment: 30% to start, 70% on completion. Entrepreneurs, students and NGOs get 10% off; upgrades of existing websites cost 20% less.',
  );
  const long = getVisibleLongGuides();
  if (long.length > 0) {
    lines.push('', '## In-depth guides');
    for (const g of long)
      lines.push(`- [${g.title}](${absoluteUrl(`/knowledge/guides/${g.slug}/`)}): ${g.answer}`);
  }
  const guides = hubs.filter((h) => isGuideVisible(h));
  if (guides.length > 0) {
    lines.push('', '## Guides');
    for (const h of guides)
      lines.push(
        `- [${h.guide.question}](${absoluteUrl(guideHref(h.slug))}): ${h.guide.shortAnswer}`,
      );
  }
  const terms = getVisibleGlossary();
  if (terms.length > 0) {
    lines.push('', '## Glossary');
    for (const t of terms)
      lines.push(`- [${t.term}](${absoluteUrl(`/knowledge/glossary/${t.slug}/`)}): ${t.short}`);
  }
  lines.push(
    '',
    '## Company',
    `- [About](${absoluteUrl(corePages.about.path)})`,
    `- [Pricing](${absoluteUrl(corePages.pricing.path)})`,
    `- [How we work](${absoluteUrl(corePages.process.path)})`,
    `- [Our work](${absoluteUrl(corePages.work.path)})`,
    `- [Across India](${absoluteUrl(corePages.india.path)})`,
    `- [Get a quote](${absoluteUrl(corePages.contact.path)})`,
    '',
  );
  return new Response(lines.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
