import type { Metadata } from 'next';
import { hubs } from '@/content/services';
import { absoluteUrl, site } from '@/content/site';
import type { LongGuide } from '@/content/guides';
import type { Article, GlossaryTerm, ReviewStatus } from '@/content/types';
import { isIndexable } from './visibility';

interface PageMetaInput {
  title: string;
  description: string;
  path: string;
  review: ReviewStatus;
  /** Use the title as-is instead of applying the "| CodeMindset" template. */
  absoluteTitle?: boolean;
  type?: 'website' | 'article';
}

export const OG_IMAGE = {
  url: '/og/default.png',
  width: 1200,
  height: 630,
  alt: 'CodeMindset — Think in Algorithm',
};

export function buildMetadata(
  { title, description, path, review, absoluteTitle, type = 'website' }: PageMetaInput,
  env?: NodeJS.ProcessEnv,
): Metadata {
  const indexable = isIndexable(review, env);
  const url = absoluteUrl(path);
  // The brand suffix is added only when the whole title still fits in 60 characters; Google
  // shows the site name separately (from WebSite schema), so long titles keep their keywords.
  const branded = `${title} | ${site.name}`;
  const fullTitle = absoluteTitle || branded.length > 60 ? title : branded;
  return {
    title: { absolute: fullTitle },
    description,
    alternates: { canonical: url },
    robots: indexable ? { index: true, follow: true } : { index: false, follow: true },
    openGraph: {
      type,
      url,
      siteName: site.name,
      locale: site.locale,
      title: fullTitle,
      description,
      images: [OG_IMAGE],
    },
    twitter: { card: 'summary_large_image', title: fullTitle, description, images: [OG_IMAGE.url] },
  };
}

/* ---------------- JSON-LD builders ---------------- */

const ORG_ID = `${site.url}/#organization`;
const WEBSITE_ID = `${site.url}/#website`;
const INDIA = { '@type': 'Country', name: site.country.name };

export function organizationJsonLd() {
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: site.name,
    ...(site.legal.entityName ? { legalName: site.legal.entityName } : {}),
    description: site.description,
    url: absoluteUrl('/'),
    slogan: site.tagline,
    logo: {
      '@type': 'ImageObject',
      url: absoluteUrl('/brand/codemindset-logo-512.png'),
      width: 512,
      height: 512,
    },
    email: site.email,
    telephone: site.phone.schema,
    areaServed: INDIA,
    knowsAbout: [
      ...hubs.map((h) => h.title),
      ...hubs.flatMap((h) => [...h.platforms, ...h.types].filter((x) => x.page).map((x) => x.name)),
    ],
    // The services buyers search for most, as an offer catalogue (entity signal for search and AI).
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: `${site.name} services`,
      itemListElement: hubs
        .filter((h) => h.segment === 'everyday')
        .map((h) => ({
          '@type': 'Offer',
          itemOffered: {
            '@type': 'Service',
            name: h.title,
            description: h.seo.description,
            url: absoluteUrl(`/services/${h.slug}/`),
            areaServed: INDIA,
          },
        })),
    },
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'sales',
      telephone: site.phone.schema,
      email: site.email,
      areaServed: site.country.code,
      availableLanguage: [...site.enquiryLanguages],
    },
    // Only profiles that represent CodeMindset itself (never Social ScaleX).
    sameAs: [site.social.linkedin, site.social.instagram],
    subOrganization: {
      '@type': 'Organization',
      name: site.ownedBrands.socialScalex.name,
      url: site.ownedBrands.socialScalex.url,
    },
  };
}

export function websiteJsonLd() {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: absoluteUrl('/'),
    name: site.name,
    inLanguage: site.language,
    publisher: { '@id': ORG_ID },
  };
}

export interface Crumb {
  name: string;
  path: string;
}

export function breadcrumbJsonLd(items: Crumb[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path),
    })),
  };
}

export function serviceJsonLd(input: {
  name: string;
  description: string;
  path: string;
  serviceType: string;
}) {
  const url = absoluteUrl(input.path);
  return {
    '@type': 'Service',
    '@id': `${url}#service`,
    name: input.name,
    serviceType: input.serviceType,
    description: input.description,
    url,
    areaServed: INDIA,
    provider: { '@id': ORG_ID },
  };
}

export function articleJsonLd(a: Article, path: string) {
  return {
    '@type': 'Article',
    headline: a.title,
    description: a.description,
    datePublished: a.published,
    dateModified: a.updated ?? a.published,
    mainEntityOfPage: absoluteUrl(path),
    author: { '@id': ORG_ID },
    publisher: { '@id': ORG_ID },
    image: absoluteUrl(OG_IMAGE.url),
  };
}

/** In-depth guide as an Article, with its sources as citations. */
export function guideJsonLd(g: LongGuide, path: string) {
  return {
    '@type': 'Article',
    headline: g.title,
    description: g.description,
    datePublished: g.published ?? g.updated,
    dateModified: g.updated,
    mainEntityOfPage: absoluteUrl(path),
    author: { '@id': ORG_ID },
    publisher: { '@id': ORG_ID },
    image: absoluteUrl(OG_IMAGE.url),
    inLanguage: site.language,
    citation: g.sources.map((src) => ({ '@type': 'CreativeWork', name: src.title, url: src.url })),
  };
}

export function definedTermJsonLd(t: GlossaryTerm, path: string) {
  return {
    '@type': 'DefinedTerm',
    name: t.term,
    description: t.short,
    url: absoluteUrl(path),
    inDefinedTermSet: absoluteUrl('/knowledge/glossary/'),
  };
}

/** A list of things (e.g. live projects) as schema.org ItemList. */
export function itemListJsonLd(name: string, items: { name: string; url: string }[]) {
  return {
    '@type': 'ItemList',
    name,
    itemListElement: items.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: { '@type': 'WebSite', name: it.name, url: it.url, creator: { '@id': ORG_ID } },
    })),
  };
}

export function graph(...nodes: object[]) {
  return { '@context': 'https://schema.org', '@graph': nodes };
}

/** Serialise JSON-LD safely for inline <script> (prevents `</script>` injection). */
export function serializeJsonLd(data: object): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

/** A priced service: a Service with an OfferCatalog of the prices shown on the page (INR, no GST). */
export function pricedServiceJsonLd(input: {
  name: string;
  description: string;
  path: string;
  serviceType: string;
  offers: { name: string; price: number; from?: boolean }[];
}) {
  const url = absoluteUrl(input.path);
  return {
    ...serviceJsonLd(input),
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: input.name,
      itemListElement: input.offers.map((o) => ({
        '@type': 'Offer',
        name: o.name,
        url,
        priceCurrency: 'INR',
        ...(o.from
          ? {
              priceSpecification: {
                '@type': 'PriceSpecification',
                minPrice: o.price,
                priceCurrency: 'INR',
              },
            }
          : { price: o.price }),
        seller: { '@id': ORG_ID },
      })),
    },
  };
}
