import type { IconName } from '@/content/types';
import { getVisibleHubs } from '@/lib/visibility';
import { BUDGETS, CONTACT_PREFS, EXISTING, NOT_SURE_SERVICE, TIMEFRAMES } from './schema';

export interface Option {
  value: string;
  label: string;
  hint?: string;
  /** Shown by default. The rest stay accepted (for links like ?service=custom-software) but hidden. */
  primary?: boolean;
  /** Icon shown in the service picker. */
  icon?: IconName;
}

/** One- or two-word labels: quick to scan, nothing to decode. */
const SHORT: Record<string, string> = {
  'website-development': 'Website',
  'mobile-app-development': 'Mobile app',
  'ai-chatbots-automation': 'AI chatbot',
  'crm-whatsapp-integration': 'CRM & automation',
  'seo-services': 'SEO & AI search',
  'custom-software': 'Custom software',
  'ai-engineering': 'AI agent',
  'data-engineering': 'Data & analytics',
  cybersecurity: 'Security',
  blockchain: 'Blockchain',
};
const short = (slug: string, fallback: string) => SHORT[slug] ?? fallback;

/** The short list visitors see: the five everyday needs, then "something else". */
const PRIMARY = [
  'website-development',
  'mobile-app-development',
  'ai-chatbots-automation',
  'crm-whatsapp-integration',
  'seo-services',
];

/** "What do you need?" — plain words first, the technical name as a hint. */
export function getServiceOptions(env?: NodeJS.ProcessEnv): Option[] {
  const visible = getVisibleHubs(env);
  const primary = PRIMARY.flatMap((slug) => {
    const h = visible.find((x) => x.slug === slug);
    return h
      ? [
          {
            value: h.slug,
            label: short(h.slug, h.plainTitle),
            hint: h.title,
            primary: true,
            icon: h.icon,
          },
        ]
      : [];
  });
  const help = visible.find((h) => h.slug === 'technical-assessment');
  const other: Option = help
    ? {
        value: help.slug,
        label: 'Not sure yet',
        hint: 'We’ll help work it out',
        primary: true,
        icon: 'spark' as IconName,
      }
    : {
        value: NOT_SURE_SERVICE,
        label: 'Not sure yet',
        hint: 'We’ll help work it out',
        primary: true,
        icon: 'spark' as IconName,
      };
  const rest = visible
    .filter((h) => !PRIMARY.includes(h.slug) && h.slug !== 'technical-assessment')
    .map((h) => ({
      value: h.slug,
      label: short(h.slug, h.plainTitle),
      hint: h.title,
      primary: false,
      icon: h.icon,
    }));
  return [...primary, other, ...rest];
}

export const labelFor = (options: readonly Option[], value: string) => {
  const o = options.find((x) => x.value === value);
  return o ? (o.hint ? `${o.label} (${o.hint})` : o.label) : value;
};

export const timeframeLabel = (value: string) =>
  TIMEFRAMES.find((t) => t.value === value)?.label ?? '';
export const contactPrefLabel = (value: string) =>
  CONTACT_PREFS.find((c) => c.value === value)?.label ?? '';

export const budgetLabel = (value: string) => BUDGETS.find((b) => b.value === value)?.label ?? '';

export const existingLabels = (values: string[]) =>
  values.map((v) => EXISTING.find((x) => x.value === v)?.label ?? '').filter(Boolean);
