import type { Metadata } from 'next';
import { GalleryView } from '@/components/GalleryView';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Villa Gallery | Talalla Beliatte Villa',
  description:
    "Explore southern Sri Lanka beaches and the atmosphere of Talalla Beliatte Villa across our curated photo gallery.",
  path: '/gallery',
});

export default function GalleryPage() {
  return <GalleryView />;
}
