import type { Metadata } from 'next';
import { ContactPageView } from '@/components/ContactPageView';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Contact & Reservations | Talalla Beliwatta Resort',
  description:
    'Enquire about room availability, preferred dates, and reservations at Talalla Beliwatta Resort in Talalla / Beliwatta, Southern Province, Sri Lanka.',
  path: '/contact',
});

export default function ContactPage() {
  return <ContactPageView />;
}
