'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, Calendar } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { useVilla } from '@/components/VillaProvider';
import { useGsapReveal } from '@/lib/gsap';

export function AboutPageView() {
  const { siteContent, openInquiryModal } = useVilla();
  const PROPERTY_BRAND = siteContent.brand;
  const pageRef = useRef<HTMLDivElement | null>(null);
  useGsapReveal(pageRef);

  return (
    <div ref={pageRef} className="min-h-screen bg-[#FAFAF7] text-[#26352E] flex flex-col">
      <Navbar variant="solid" />

      <main className="flex-1">
        {/* Page Header */}
        <section className="max-w-[1220px] mx-auto px-6 pt-14 pb-12 md:pt-20 md:pb-16">
          <div className="max-w-[740px]">
            <p
              data-gsap="hero-item"
              className="text-[13px] font-medium text-[#52745C] tracking-[0.04em] mb-2"
            >
              {PROPERTY_BRAND.about.label}
            </p>
            <h1
              data-gsap="hero-item"
              className="font-display font-semibold text-[34px] sm:text-[42px] md:text-[46px] leading-[1.14] tracking-[-0.02em] text-[#26352E] text-balance"
            >
              {PROPERTY_BRAND.about.heading}
            </h1>
            <p data-gsap="hero-item" className="text-[16px] font-medium text-[#52745C] mt-3.5">
              {PROPERTY_BRAND.tagline}
            </p>
          </div>
        </section>

        {/* Story Split Section */}
        <section className="w-full bg-[#F1F3EE] border-y border-[#E6E9E2] py-16 md:py-24 px-6">
          <div className="max-w-[1220px] mx-auto space-y-20">
            <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-10 lg:gap-16">
              <div
                data-gsap="media-curtain"
                className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-white border border-[#E6E9E2]"
              >
                <div data-gsap="parallax-img" className="relative w-full h-full will-change-transform">
                  <Image
                    src="/images/property/exterior-01.jpg"
                    alt="Talalla Beliatte Villa exterior and tropical garden grounds"
                    fill
                    referrerPolicy="no-referrer"
                    sizes="(max-width: 1024px) 100vw, 580px"
                    className="object-cover"
                  />
                </div>
              </div>

              <div className="space-y-5">
                <p className="text-[13px] font-medium text-[#52745C]">
                  {PROPERTY_BRAND.name} · Southern Province, Sri Lanka
                </p>
                {PROPERTY_BRAND.about.paragraphs.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="text-[15px] md:text-[16px] text-[#5A655E] leading-[1.75]"
                  >
                    {paragraph}
                  </p>
                ))}

                <div className="pt-3 flex flex-wrap items-center gap-3.5">
                  <Link
                    href="/accommodation"
                    className="inline-flex items-center justify-center gap-2 bg-[#52745C] hover:bg-[#43614C] text-white text-[14px] font-medium px-6 py-3 rounded-lg transition-colors"
                  >
                    Explore Accommodation
                  </Link>
                  <button
                    type="button"
                    onClick={() => openInquiryModal(null)}
                    className="inline-flex items-center justify-center gap-2 bg-white border border-[#E6E9E2] hover:border-[#52745C] text-[#26352E] text-[14px] font-medium px-6 py-3 rounded-lg transition-colors cursor-pointer"
                  >
                    <Calendar className="w-4 h-4 text-[#52745C]" />
                    Check Availability
                  </button>
                </div>
              </div>
            </div>

            {/* Coastal Living Values */}
            <div
              data-gsap="stagger-group"
              className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12 border-t border-[#E6E9E2]"
            >
              {PROPERTY_BRAND.alternativeMessaging.map((headline, idx) => {
                const descriptions = [
                  'Set within the tranquil Talalla and Beliatte region, away from crowded tourist strips, allowing you to travel at your own unhurried pace.',
                  'A warm, welcoming base close to Sri Lanka’s sandy southern shoreline, scenic bays, and coastal landmarks.',
                  'Thoughtful, grounded hospitality shaped for peaceful getaways, couples’ holidays, and memorable journeys along the south coast.',
                ];
                return (
                  <div
                    key={headline}
                    data-gsap="stagger-item"
                    className="bg-white border border-[#E6E9E2] rounded-xl p-7 flex flex-col gap-2.5 shadow-[0_1px_3px_rgba(38,53,46,0.04)]"
                  >
                    <span className="text-[12px] font-semibold text-[#52745C] tabular-nums">
                      0{idx + 1}
                    </span>
                    <h2 className="font-display font-semibold text-[19px] leading-snug text-[#26352E]">
                      {headline}
                    </h2>
                    <p className="text-[14px] text-[#5A655E] leading-[1.7]">
                      {descriptions[idx]}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Southern Coast Setting */}
        <section className="w-full bg-[#FAFAF7] py-16 md:py-24 px-6">
          <div className="max-w-[1220px] mx-auto grid grid-cols-1 lg:grid-cols-2 items-center gap-10 lg:gap-16">
            <div className="space-y-4">
              <p className="text-[13px] font-medium text-[#52745C]">
                The Southern Coastline
              </p>
              <h2 className="font-display font-semibold text-[28px] sm:text-[34px] leading-[1.18] tracking-[-0.02em] text-[#26352E]">
                {PROPERTY_BRAND.intro.heading}
              </h2>
              <p className="text-[15px] sm:text-[16px] text-[#5A655E] leading-[1.75]">
                {PROPERTY_BRAND.intro.description}
              </p>
              <div className="pt-2">
                <Link
                  href="/experiences"
                  className="inline-flex items-center gap-2 text-[14px] font-medium text-[#52745C] hover:text-[#26352E] transition-colors"
                >
                  Explore Nearby Beaches &amp; Landmarks
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div
              data-gsap="media-curtain"
              className="relative w-full aspect-[16/10] rounded-xl overflow-hidden bg-[#F1F3EE] border border-[#E6E9E2]"
            >
              <div data-gsap="parallax-img" className="relative w-full h-full will-change-transform">
                <Image
                  src="/images/srilanka/talalla-beach.jpg"
                  alt="Peaceful sandy shoreline at Talalla Beach, Sri Lanka"
                  fill
                  sizes="(max-width: 1024px) 100vw, 600px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
