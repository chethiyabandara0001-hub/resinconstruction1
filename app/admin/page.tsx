import React from 'react';
import type { Metadata } from 'next';
import { AdminPanelView } from '@/components/AdminPanelView';
import { buildPageMetadata } from '@/lib/seo';

export const metadata: Metadata = buildPageMetadata({
  title: 'Admin CMS Panel | Talalla Beliatte Villa',
  description:
    'Manage live accommodations, gallery photos, experiences, facilities, and site content for Talalla Beliatte Villa via Firebase Firestore.',
  path: '/admin',
});

export default function AdminPage() {
  return <AdminPanelView />;
}
