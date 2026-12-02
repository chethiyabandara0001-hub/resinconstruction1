import type { Metadata } from 'next';
import { AboutPageView } from '@/components/AboutPageView';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'About Talalla Beliwatta Resort | Our Story',
  description:
    "Learn more about Talalla Beliwatta Resort, a welcoming retreat along Sri Lanka's southern coastline designed for relaxed coastal stays.",
  path: '/about',
});

export default function AboutPage() {
  return <AboutPageView />;
}
