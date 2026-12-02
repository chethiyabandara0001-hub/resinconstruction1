import type { Metadata } from 'next';
import { GalleryView } from '@/components/GalleryView';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Resort Gallery | Talalla Beliwatta Resort',
  description:
    'Explore southern Sri Lanka beaches and the atmosphere of Talalla Beliwatta Resort across our curated photo gallery.',
  path: '/gallery',
});

export default function GalleryPage() {
  return <GalleryView />;
}
