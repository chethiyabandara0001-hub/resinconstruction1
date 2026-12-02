import type { Metadata } from 'next';
import { SavedShortlistView } from '@/components/SavedShortlistView';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Saved Shortlist | Talalla Beliwatta Resort',
  description:
    'Review your saved accommodation options and southern Sri Lanka coastal attractions while planning your stay at Talalla Beliwatta Resort.',
  path: '/saved',
});

export default function SavedPage() {
  return <SavedShortlistView />;
}
