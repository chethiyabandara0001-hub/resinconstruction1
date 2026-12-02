import React from 'react';
import type { Metadata } from 'next';
import { AccommodationDetailPageView } from '@/components/AccommodationDetailPageView';
import { ACCOMMODATIONS } from '@/lib/propertyConfig';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Accommodation Details | Talalla Beliwatta Resort',
  description:
    'Explore guest room specifications, amenities, and booking enquiry options at Talalla Beliwatta Resort in southern Sri Lanka.',
  path: '/accommodation',
});

export function generateStaticParams() {
  const slugs = new Set<string>(['details']);
  for (const room of ACCOMMODATIONS) {
    if (room.slug) slugs.add(room.slug);
    if (room.id) slugs.add(room.id);
  }
  return Array.from(slugs).map((slug) => ({ slug }));
}

export default async function AccommodationDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <AccommodationDetailPageView slug={slug} />;
}
