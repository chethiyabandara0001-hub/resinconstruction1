import React from 'react';
import type { Metadata } from 'next';
import { LegalPageView } from '@/components/LegalPageView';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Terms & Conditions | Talalla Beliwatta Resort',
  description: 'Terms and Conditions for availability enquiries and stays at Talalla Beliwatta Resort in southern Sri Lanka.',
  path: '/terms',
});

export default function TermsPage() {
  return <LegalPageView doc="terms" />;
}
