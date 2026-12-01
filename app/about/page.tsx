import type { Metadata } from 'next';
import { AboutPageView } from '@/components/AboutPageView';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'About Talalla Beliatte Villa | Our Story',
  description:
    "Learn more about Talalla Beliatte Villa, a welcoming retreat along Sri Lanka's southern coastline designed for relaxed coastal stays.",
  path: '/about',
});

export default function AboutPage() {
  return <AboutPageView />;
}
