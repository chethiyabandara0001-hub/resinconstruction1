import React from 'react';
import type { Metadata } from 'next';
import { LegalPageView } from '@/components/LegalPageView';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Privacy Policy | Talalla Beliwatta Resort',
  description: 'Privacy Policy for guests and visitors of Talalla Beliwatta Resort in southern Sri Lanka.',
  path: '/privacy',
});

export default function PrivacyPage() {
  return <LegalPageView doc="privacy" />;
}
