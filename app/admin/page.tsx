import React from 'react';
import type { Metadata } from 'next';
import { AdminPanelView } from '@/components/AdminPanelView';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Admin CMS Panel | Talalla Beliwatta Resort',
  description:
    'Manage live accommodations, gallery photos, experiences, facilities, and site content for Talalla Beliwatta Resort via Firebase Firestore.',
  path: '/admin',
});

export default function AdminPage() {
  return <AdminPanelView />;
}
