'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck, FileText } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { useVilla } from '@/components/VillaProvider';

interface LegalPageViewProps {
  doc: 'terms' | 'privacy';
}

export function LegalPageView({ doc }: LegalPageViewProps) {
  const { siteContent } = useVilla();
  const PROPERTY_BRAND = siteContent.brand;
  const isTerms = doc === 'terms';

  return (
    <div className="min-h-screen bg-[#F7F3EA] text-[#30312C] flex flex-col">
      <Navbar variant="solid" />

      <main className="flex-1">
        <section className="max-w-[920px] mx-auto px-6 pt-12 pb-16 md:pt-16 md:pb-24">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#183D35] hover:text-[#235347] transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4 text-[#D0A878]" />
            Back to Home
          </Link>

          <div className="bg-white border border-[#E2D9C8] rounded-2xl p-8 sm:p-12 shadow-[0_8px_28px_rgba(24,61,53,0.06)]">
            <div className="w-11 h-11 rounded-xl bg-[#183D35] text-[#D0A878] flex items-center justify-center mb-5">
              {isTerms ? <FileText className="w-5 h-5" /> : <ShieldCheck className="w-5 h-5" />}
            </div>

            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#183D35] mb-1.5">
              {PROPERTY_BRAND.name} · Guest Information
            </p>
            <h1 className="font-display font-medium text-[32px] sm:text-[42px] leading-tight text-[#183D35] mb-6">
              {isTerms ? 'Terms & Conditions' : 'Privacy Policy'}
            </h1>

            {isTerms ? (
              <div className="space-y-5 text-[15px] text-[#30312C]/80 leading-[1.8]">
                <p>
                  Enquiries submitted through the {PROPERTY_BRAND.name} website are requests for
                  room availability, rates, and travel information. Submitting an enquiry does not
                  constitute a confirmed booking until confirmed directly by {PROPERTY_BRAND.name}.
                </p>
                <p>
                  Accommodation details, nightly rates, check-in and check-out policies, and
                  cancellation terms are confirmed directly with guests prior to reservation
                  confirmation.
                </p>
                <p>
                  Saved shortlist selections remain stored locally in your browser to help you
                  compare options while planning your visit to Sri Lanka&apos;s southern coastline.
                </p>
                <p>
                  This website integrates Google Maps features and content; use of Google Maps
                  features is subject to the current{' '}
                  <a
                    href="https://maps.google.com/help/terms_maps/?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#183D35] font-semibold underline"
                  >
                    Google Maps/Google Earth Additional Terms of Service
                  </a>{' '}
                  and{' '}
                  <a
                    href="https://policies.google.com/privacy?utm_campaign=gmp_mcp_codeassist_v1_aistudio"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#183D35] font-semibold underline"
                  >
                    Google Privacy Policy
                  </a>
                  .
                </p>
              </div>
            ) : (
              <div className="space-y-5 text-[15px] text-[#30312C]/80 leading-[1.8]">
                <p>
                  {PROPERTY_BRAND.name} respects your privacy. Personal details entered into our
                  booking enquiry and contact forms—such as your name, email address, contact
                  number, travel dates, and special requests—are used solely to respond to your stay
                  enquiry.
                </p>
                <p>
                  We do not sell or share guest enquiry details with unrelated third parties.
                  Shortlist items saved on this website are stored locally on your own device.
                </p>
              </div>
            )}

            <div className="mt-8 pt-6 border-t border-[#E2D9C8] flex flex-wrap items-center gap-4">
              <Link
                href="/booking"
                className="inline-flex items-center justify-center bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[13px] font-semibold uppercase tracking-[0.1em] px-6 py-3 rounded-lg transition-colors"
              >
                Check Availability
              </Link>
              <Link
                href={isTerms ? '/privacy' : '/terms'}
                className="inline-flex items-center justify-center bg-white border border-[#E2D9C8] hover:border-[#D0A878] text-[#183D35] text-[13px] font-semibold uppercase tracking-[0.1em] px-6 py-3 rounded-lg transition-colors"
              >
                {isTerms ? 'View Privacy Policy' : 'View Terms & Conditions'}
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
