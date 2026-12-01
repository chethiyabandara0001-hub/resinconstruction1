import type { Metadata } from 'next';
import { ExperiencesView } from '@/components/ExperiencesView';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Explore Talalla | Nearby Attractions',
  description:
    "Discover Talalla Beach, Hiriketiya Beach, Dickwella, and Dondra Lighthouse along Sri Lanka's scenic southern coastline.",
  path: '/experiences',
});

export default function ExperiencesPage() {
  return <ExperiencesView />;
}
