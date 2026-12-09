/**
 * Content published from the CodeMindset CRM (Website → Publish) into content/cms.json:
 * job openings, client testimonials and extra portfolio projects. Read at build time; every field
 * is checked here too, so a malformed file can never break a page.
 */
import raw from '@/content/cms.json';

export interface Job {
  slug: string;
  title: string;
  team: string;
  type: string;
  mode: 'Remote' | 'Hybrid' | 'On-site';
  location: string;
  experience: string;
  salary: string;
  summary: string;
  description: string;
  responsibilities: string[];
  requirements: string[];
  posted: string;
  closes: string;
}
export interface Testimonial {
  slug: string;
  name: string;
  role: string;
  company: string;
  quote: string;
  projectUrl: string;
}
export interface CmsProject {
  slug: string;
  name: string;
  category: string;
  url: string;
  summary: string;
  services: string[];
  year: string;
  image?: string;
}

type Obj = Record<string, unknown>;
const s = (v: unknown, max = 3000) => (typeof v === 'string' ? v.trim().slice(0, max) : '');
const list = (v: unknown) => (Array.isArray(v) ? v.map((x) => s(x, 300)).filter(Boolean) : []);
const slugOk = (v: unknown) => (typeof v === 'string' && /^[a-z0-9-]{1,70}$/.test(v) ? v : '');
const httpUrl = (v: unknown) => {
  const u = s(v, 300);
  return /^https?:\/\/[^\s"'<>]+$/.test(u) ? u : '';
};
const arr = (v: unknown): Obj[] =>
  Array.isArray(v) ? v.filter((x): x is Obj => !!x && typeof x === 'object') : [];
const today = () => new Date().toISOString().slice(0, 10);

const data = raw as unknown as Obj;

/** Open roles: published and not past their closing date. */
export function getJobs(now = today()): Job[] {
  return arr(data.jobs)
    .map((j) => ({
      slug: slugOk(j.slug),
      title: s(j.title, 100),
      team: s(j.team, 60),
      type: s(j.type, 30) || 'Full-time',
      mode: (['Remote', 'Hybrid', 'On-site'].includes(s(j.mode))
        ? s(j.mode)
        : 'Remote') as Job['mode'],
      location: s(j.location, 100) || 'India',
      experience: s(j.experience, 60),
      salary: s(j.salary, 60),
      summary: s(j.summary, 240),
      description: s(j.description),
      responsibilities: list(j.responsibilities),
      requirements: list(j.requirements),
      posted: /^\d{4}-\d{2}-\d{2}$/.test(s(j.posted)) ? s(j.posted) : now,
      closes: /^\d{4}-\d{2}-\d{2}$/.test(s(j.closes)) ? s(j.closes) : '',
    }))
    .filter((j) => j.slug && j.title && (!j.closes || j.closes >= now));
}

export const getJob = (slug: string) => getJobs().find((j) => j.slug === slug) ?? null;

export function getTestimonials(): Testimonial[] {
  return arr(data.testimonials)
    .map((t) => ({
      slug: slugOk(t.slug),
      name: s(t.name, 80),
      role: s(t.role, 80),
      company: s(t.company, 100),
      quote: s(t.quote, 600),
      projectUrl: httpUrl(t.projectUrl),
    }))
    .filter((t) => t.slug && t.name && t.quote);
}

export function getCmsProjects(): CmsProject[] {
  return arr(data.projects)
    .map((p) => ({
      slug: slugOk(p.slug),
      name: s(p.name, 80),
      category: s(p.category, 60),
      url: httpUrl(p.url),
      summary: s(p.summary, 300),
      services: list(p.services).slice(0, 6),
      year: /^\d{4}$/.test(s(p.year)) ? s(p.year) : '',
      image: /^\/cms\/[a-z0-9-]+\.(png|jpg|webp)$/.test(s(p.image)) ? s(p.image) : undefined,
    }))
    .filter((p) => p.slug && p.name);
}

const EMPLOYMENT: Record<string, string> = {
  'Full-time': 'FULL_TIME',
  'Part-time': 'PART_TIME',
  Internship: 'INTERN',
  Contract: 'CONTRACTOR',
  Freelance: 'CONTRACTOR',
};
export const employmentType = (t: string) => EMPLOYMENT[t] ?? 'OTHER';
