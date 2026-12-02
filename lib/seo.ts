import type { Metadata } from 'next';
import { PROPERTY_BRAND, PROPERTY_CONTACT } from './propertyConfig';

export function getBaseUrl(): string {
  const envUrl = process.env.APP_URL?.trim();
  if (envUrl && envUrl.startsWith('http')) {
    return envUrl.replace(/\/+$/, '');
  }
  return 'https://talallabeliwattaresort.com';
}

export function buildPageMetadata(options: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  const baseUrl = getBaseUrl();
  const canonicalUrl = `${baseUrl}${options.path === '/' ? '' : options.path}`;

  return {
    title: options.title,
    description: options.description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      title: options.title,
      description: options.description,
      url: canonicalUrl,
      siteName: PROPERTY_BRAND.name,
      type: 'website',
      ...(PROPERTY_BRAND.hero.heroImage
        ? {
            images: [
              {
                url: `${baseUrl}${PROPERTY_BRAND.hero.heroImage}`,
                alt: PROPERTY_BRAND.hero.heroImageAlt,
              },
            ],
          }
        : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: options.title,
      description: options.description,
      ...(PROPERTY_BRAND.hero.heroImage
        ? { images: [`${baseUrl}${PROPERTY_BRAND.hero.heroImage}`] }
        : {}),
    },
  };
}

/**
 * Schema.org LodgingBusiness structured data.
 * Contains strictly verified regional and brand identity fields — zero fabricated
 * ratings, reviews, awards, prices, or unverified street coordinates.
 */
export function buildLodgingBusinessJsonLd() {
  const baseUrl = getBaseUrl();
  const data: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'LodgingBusiness',
    name: PROPERTY_BRAND.name,
    description:
      "Discover Talalla Beliwatta Resort in Sri Lanka's southern coastal region. Explore our accommodation, nearby beaches and enjoy a relaxing getaway.",
    url: baseUrl,
    ...(PROPERTY_BRAND.hero.heroImage
      ? { image: `${baseUrl}${PROPERTY_BRAND.hero.heroImage}` }
      : {}),
    address: {
      '@type': 'PostalAddress',
      addressLocality: 'Talalla / Beliwatta',
      addressRegion: 'Southern Province',
      addressCountry: 'LK',
      ...(PROPERTY_CONTACT.addressVerified
        ? { streetAddress: PROPERTY_CONTACT.address }
        : {}),
    },
  };

  if (PROPERTY_CONTACT.telephoneVerified) {
    data.telephone = PROPERTY_CONTACT.telephone;
  }
  if (PROPERTY_CONTACT.emailVerified) {
    data.email = PROPERTY_CONTACT.email;
  }

  return data;
}
