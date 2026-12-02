import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, DM_Sans } from 'next/font/google';
import './globals.css';
import { VillaProvider } from '@/components/VillaProvider';
import { buildLodgingBusinessJsonLd, buildPageMetadata } from '@/lib/seo';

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
  title: 'Talalla Beliwatta Resort | Coastal Stay in Sri Lanka',
  description:
    "Discover Talalla Beliwatta Resort in Sri Lanka's southern coastal region. Explore our accommodation, nearby beaches and enjoy a relaxing getaway.",
  path: '/',
});

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = buildLodgingBusinessJsonLd();

  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${dmSans.variable}`}
    >
      <body
        className="bg-[#FAFAF7] text-[#26352E] antialiased selection:bg-[#A9B99E]/35 selection:text-[#26352E]"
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
