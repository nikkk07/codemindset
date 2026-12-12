import { audiences } from '@/content/audiences';
import { industries } from '@/content/industries';
import { glossary } from '@/content/knowledge';
import { corePages } from '@/content/pages';
import { promises } from '@/content/promises';
import { site } from '@/content/site';
import {
  getPageSubs,
  getVisibleAudiences,
  getVisibleGlossary,
  getVisibleHubs,
  getVisibleIndustries,
  getVisibleLongGuides,
  getVisibleProjects,
  hubHref,
  longGuideHref,
  subHref,
} from '@/lib/visibility';

/**
 * Lumi's knowledge: the site's own published content, cut into small chunks with the page each one
 * came from. Built at deploy time (scripts/write-lumi-knowledge.ts), so Lumi can only ever say what
 * the site already says, and the answers follow every content change automatically.
 *
 * Deliberately left out: the contact person's name, the phone number, prices, and anything not
 * visible on a page in this environment.
 */
export interface Chunk {
  id: string;
  title: string;
  url: string;
  text: string;
}

export interface Knowledge {
  version: number;
  /** Always sent to the model: who CodeMindset is and how it works. */
  core: string;
  chunks: Chunk[];
  /** Every page Lumi may link to. */
  pages: { url: string; title: string }[];
  /** Services Lumi can recognise for the WhatsApp message. */
  services: { slug: string; name: string; url: string }[];
  /** Public case studies Lumi may show as cards. */
  cases: { slug: string; name: string; url: string }[];
}

const clean = (s: string) => s.replace(/\s+/g, ' ').trim();
const faqText = (faqs: { question: string; answer: string }[] | undefined) =>
  (faqs ?? []).map((f) => `Q: ${f.question} A: ${f.answer}`).join(' ');

export function buildKnowledge(env?: NodeJS.ProcessEnv): Knowledge {
  const chunks: Chunk[] = [];
  const pages = new Map<string, string>();
  const add = (id: string, title: string, url: string, text: string) => {
    chunks.push({ id, title, url, text: clean(text) });
    // The first chunk of a page names it (the page title, not a section of it).
    if (!pages.has(url)) pages.set(url, title);
  };

  const hubs = getVisibleHubs(env);
  for (const h of hubs) {
    const url = hubHref(h.slug);
    add(
      `hub:${h.slug}`,
      h.title,
      url,
      `${h.title} (${h.plainTitle}). ${h.blurb}. ${h.answer} Included: ${h.includes
        .map((i) => `${i.title}: ${i.text}`)
        .join(' ')}`,
    );
    if (h.faqs.length) add(`faq:${h.slug}`, `${h.title}: questions`, url, faqText(h.faqs));
    for (const s of getPageSubs(h, env))
      add(
        `sub:${h.slug}/${s.slug}`,
        s.title,
        subHref(h.slug, s.slug),
        `${s.title}. ${s.plain} Best for: ${s.best}. Includes: ${s.includes.join(', ')}. ${faqText(
          s.faqs,
        )}`,
      );
    add(
      `guide:${h.slug}`,
      h.guide.question,
      url,
      `${h.guide.question} ${h.guide.shortAnswer} ${h.guide.goals
        .map((g) => `${g.label}: ${g.title}. ${g.why}`)
        .join(' ')}`,
    );
  }

  const cases = getVisibleProjects(env);
  for (const p of cases)
    add(
      `case:${p.slug}`,
      `Case study: ${p.name}`,
      `/work/${p.slug}/`,
      `${p.name}: ${p.kind}, ${p.industry}, ${p.year}. ${p.headline} Problem: ${p.challenge} Built: ${p.built.join(
        '; ',
      )}. Results: ${p.metrics
        .map((m) => `${m.value} ${m.label}${m.note ? ` (${m.note})` : ''}`)
        .join('; ')}.${p.running ? ` Running cost after launch: ${p.running}` : ''}`,
    );

  for (const g of getVisibleLongGuides(env))
    add(`lg:${g.slug}`, g.title, longGuideHref(g.slug), `${g.title}. ${g.description}`);

  const visibleAud = new Set(getVisibleAudiences(env).map((a) => a.slug));
  for (const a of audiences.filter((x) => visibleAud.has(x.slug)))
    add(
      `for:${a.slug}`,
      `For ${a.name.toLowerCase()}`,
      `/for/${a.slug}/`,
      `${a.short} ${a.intro} ${faqText(a.faqs)}`,
    );
  const visibleInd = new Set(getVisibleIndustries(env).map((i) => i.slug));
  for (const i of industries.filter((x) => visibleInd.has(x.slug)))
    add(
      `ind:${i.slug}`,
      i.name,
      `/industries/${i.slug}/`,
      `${i.name}. ${i.intro} ${i.problems.map((p) => `${p.problem} → ${p.fix}`).join(' ')}`,
    );
  const visibleGlo = new Set(getVisibleGlossary(env).map((g) => g.slug));
  for (const t of glossary.filter((x) => visibleGlo.has(x.slug)))
    add(
      `glo:${t.slug}`,
      t.term,
      `/knowledge/glossary/${t.slug}/`,
      `${t.term}: ${t.short} ${t.explain} ${t.matters}`,
    );

  add(
    'page:how',
    'How we work',
    corePages.process.path,
    `How a project runs: you tell us what you need, we send a fixed written quote with scope, exclusions and delivery date, you review working previews on your phone as we build, nothing goes live until you approve, then launch and support. ${promises
      .map((p) => `${p.title} ${p.proof}`)
      .join(' ')}`,
  );
  add(
    'page:contact',
    'Contact',
    corePages.contact.path,
    'To start: use the quote form (two short steps, only name and phone required), call us, WhatsApp us or email us. You can also pick a preferred time for a call and we confirm it on WhatsApp.',
  );
  for (const key of [
    'about',
    'work',
    'services',
    'privacy',
    'terms',
    'knowledge',
    'pricing',
    'searchPricing',
    'chatbotPricing',
    'appPricing',
    'crmPricing',
  ] as const)
    pages.set(corePages[key].path, corePages[key].title);

  const core = clean(
    `${site.name} (${site.tagline}) is an ${site.descriptor} that builds websites, mobile apps, AI chatbots, CRM and WhatsApp automation, SEO/AEO/GEO and custom software for businesses across India. ${site.proof.websitesLive} websites live. Every project gets a fixed written quote before work starts, full ownership of code, domain and accounts, working previews during the build, testing on real phones, and support after launch. Prices are never quoted in chat: websites, SEO plans and AI chatbots show their price on the pricing pages, and apps, CRMs and other software get a fixed written quote after a short brief. Contact: Call us, WhatsApp us or Email us buttons, the quote form, or "Schedule a call".`,
  );

  return {
    version: 1,
    core,
    chunks,
    pages: [...pages].map(([url, title]) => ({ url, title })),
    services: hubs.map((h) => ({ slug: h.slug, name: h.title, url: hubHref(h.slug) })),
    cases: cases.map((p) => ({ slug: p.slug, name: p.name, url: `/work/${p.slug}/` })),
  };
}
