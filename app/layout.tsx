import type { Metadata } from 'next';
import { Cormorant_Garamond, Plus_Jakarta_Sans, DM_Sans } from 'next/font/google';
import './globals.css';
import { VillaProvider } from '@/components/VillaProvider';
import { buildLodgingBusinessJsonLd, buildPageMetadata } from '@/lib/seo';

const cormorantGaramond = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-jakarta',
  display: 'swap',
});

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-dm-sans',
  display: 'swap',
});

export const metadata: Metadata = buildPageMetadata({
  title: 'Talalla Beliwatta Resort | Boutique Coastal Stay in Sri Lanka',
  description:
    "Discover Talalla Beliwatta Resort in Sri Lanka's southern coastal region. Explore our boutique accommodation, nearby beaches and enjoy a tranquil tropical getaway.",
  path: '/',
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = buildLodgingBusinessJsonLd();

  return (
    <html
      lang="en"
      className={`${cormorantGaramond.variable} ${plusJakartaSans.variable} ${dmSans.variable} scroll-smooth`}
    >
      <body
        className="bg-[#F7F3EA] text-[#30312C] antialiased selection:bg-[#D0A878]/30 selection:text-[#183D35]"
        suppressHydrationWarning
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <VillaProvider>{children}</VillaProvider>
      </body>
    </html>
  );
}
