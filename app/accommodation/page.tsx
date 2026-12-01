import type { Metadata } from 'next';
import { AccommodationPageView } from '@/components/AccommodationPageView';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Accommodation | Talalla Beliatte Villa',
  description:
    'Explore accommodation options, thoughtfully provided facilities, and booking enquiries at Talalla Beliatte Villa in southern Sri Lanka.',
  path: '/accommodation',
});

export default function AccommodationPage() {
  return <AccommodationPageView />;
}
