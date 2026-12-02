import React from 'react';
import type { Metadata } from 'next';
import { BookingPageView } from '@/components/BookingPageView';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Booking & Availability Enquiry | Talalla Beliwatta Resort',
  description:
    'Check availability and send a direct booking enquiry for your stay at Talalla Beliwatta Resort on the southern coast of Sri Lanka.',
  path: '/booking',
});

export default function BookingPage() {
  return <BookingPageView />;
}
