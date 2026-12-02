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

  const exteriorPhotoSrc =
    PROPERTY_BRAND.sectionImages?.aboutStoryImage ||
    siteContent.galleryItems.find(
      (g) => g.category === 'Property' && Boolean(g.image)
    )?.image ||
    siteContent.galleryItems.find((g) => Boolean(g.image))?.image ||
    '/images/property/exterior-01.jpg';

  const coastlinePhotoSrc =
    PROPERTY_BRAND.sectionImages?.aboutCoastlineImage ||
    siteContent.experiences.find((e) => e.slug === 'talalla-beach' && Boolean(e.image))
      ?.image ||
    siteContent.galleryItems.find(
      (g) => g.category === 'Nearby Beaches' && Boolean(g.image)
    )?.image ||
    siteContent.experiences.find((e) => Boolean(e.image))?.image ||
    '/images/srilanka/talalla-beach.jpg';

  return (
    <div ref={pageRef} className="min-h-screen bg-[#FFFEFA] text-[#14332A] flex flex-col">
      <Navbar variant="solid" />

      <main className="flex-1">
        {/* Page Header */}
        <section className="max-w-[1220px] mx-auto px-6 pt-14 pb-12 md:pt-20 md:pb-16">
          <div className="max-w-[740px]">
            <p
              data-gsap="hero-item"
              className="text-[13px] font-semibold text-[#178563] tracking-[0.05em] mb-2"
            >
              {PROPERTY_BRAND.about.label}
            </p>
            <h1
              data-gsap="hero-item"
              className="font-display font-semibold text-[34px] sm:text-[42px] md:text-[46px] leading-[1.14] tracking-[-0.02em] text-[#14332A] text-balance"
            >
              {PROPERTY_BRAND.about.heading}
            </h1>
            <p data-gsap="hero-item" className="text-[16px] font-medium text-[#178563] mt-3.5">
              {PROPERTY_BRAND.tagline}
            </p>
          </div>
        </section>

        {/* Story Split Section */}
        <section className="w-full bg-[#EDF6F2] border-y border-[#D5EAE0] py-16 md:py-24 px-6">
          <div className="max-w-[1220px] mx-auto space-y-20">
            <div className="grid grid-cols-1 lg:grid-cols-2 items-center gap-10 lg:gap-16">
              <div
                data-gsap="media-curtain"
                className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-white border border-[#D5EAE0] shadow-[0_12px_32px_rgba(20,51,42,0.08)]"
              >
                <Image
                  src={exteriorPhotoSrc}
                  alt="Talalla Beliwatta Resort exterior and tropical garden grounds"
                  fill
                  referrerPolicy="no-referrer"
                  sizes="(max-width: 1024px) 100vw, 580px"
                  className="object-cover"
                />
              </div>

              <div className="space-y-5">
                <p className="text-[13px] font-semibold text-[#178563]">
                  {PROPERTY_BRAND.name} · Southern Province, Sri Lanka
                </p>
                {PROPERTY_BRAND.about.paragraphs.map((paragraph, idx) => (
                  <p
                    key={idx}
                    className="text-[15px] md:text-[16px] text-[#415F55] leading-[1.75]"
                  >
                    {paragraph}
                  </p>
                ))}

                <div className="pt-3 flex flex-wrap items-center gap-3.5">
                  <Link
                    href="/accommodation"
                    className="inline-flex items-center justify-center gap-2 bg-[#178563] hover:bg-[#116B4F] text-white text-[14px] font-medium px-6 py-3 rounded-lg transition-colors shadow-[0_4px_14px_rgba(23,133,99,0.24)]"
                  >
                    Explore Accommodation
                  </Link>
                  <button
                    type="button"
                    onClick={() => openInquiryModal(null)}
                    className="inline-flex items-center justify-center gap-2 bg-white border border-[#D5EAE0] hover:border-[#178563] text-[#14332A] text-[14px] font-medium px-6 py-3 rounded-lg transition-colors cursor-pointer"
                  >
                    <Calendar className="w-4 h-4 text-[#178563]" />
                    Check Availability
                  </button>
                </div>
              </div>
            </div>

            {/* Coastal Living Values */}
            <div
              data-gsap="stagger-group"
              className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-12 border-t border-[#D5EAE0]"
            >
              {PROPERTY_BRAND.alternativeMessaging.map((headline, idx) => {
                const descriptions = [
                  'Set within the tranquil Talalla and Beliwatta region, away from crowded tourist strips, allowing you to travel at your own unhurried pace.',
                  'A warm, welcoming base close to Sri Lanka’s sandy southern shoreline, scenic bays, and coastal landmarks.',
                  'Thoughtful, grounded hospitality shaped for peaceful getaways, couples’ holidays, and memorable journeys along the south coast.',
                ];
                return (
                  <div
                    key={headline}
                    data-gsap="stagger-item"
                    className="bg-white border border-[#D5EAE0] rounded-xl p-7 flex flex-col gap-2.5 shadow-[0_2px_8px_rgba(20,51,42,0.04)]"
                  >
                    <span className="text-[12px] font-semibold text-[#E8A838] tabular-nums">
                      0{idx + 1}
                    </span>
                    <h2 className="font-display font-semibold text-[19px] leading-snug text-[#14332A]">
                      {headline}
                    </h2>
                    <p className="text-[14px] text-[#415F55] leading-[1.7]">
                      {descriptions[idx]}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Southern Coast Setting */}
        <section className="w-full bg-[#FFFEFA] py-16 md:py-24 px-6">
          <div className="max-w-[1220px] mx-auto grid grid-cols-1 lg:grid-cols-2 items-center gap-10 lg:gap-16">
            <div className="space-y-4">
              <p className="text-[13px] font-semibold text-[#178563]">
                The Southern Coastline
              </p>
              <h2 className="font-display font-semibold text-[28px] sm:text-[34px] leading-[1.18] tracking-[-0.02em] text-[#14332A]">
                {PROPERTY_BRAND.intro.heading}
              </h2>
              <p className="text-[15px] sm:text-[16px] text-[#415F55] leading-[1.75]">
                {PROPERTY_BRAND.intro.description}
              </p>
              <div className="pt-2">
                <Link
                  href="/experiences"
                  className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#178563] hover:text-[#116B4F] transition-colors"
                >
                  Explore Nearby Beaches &amp; Landmarks
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div
              data-gsap="media-curtain"
              className="relative w-full aspect-[16/10] rounded-xl overflow-hidden bg-[#EDF6F2] border border-[#D5EAE0] shadow-[0_12px_32px_rgba(20,51,42,0.08)]"
            >
                <Image
                  src={coastlinePhotoSrc}
                  alt="Peaceful sandy shoreline at Talalla Beach, Sri Lanka"
                  fill
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  sizes="(max-width: 1024px) 100vw, 600px"
                  className="object-cover"
                />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
