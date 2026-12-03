'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, MapPin, Compass, Calendar } from 'lucide-react';
import { useVilla } from '@/components/VillaProvider';
import { useGsapReveal } from '@/lib/gsap';
import { isValidCmsImageSrc } from '@/lib/imageUpload';
import { PropertyPhotoPlaceholder } from '@/components/PropertyPhotoPlaceholder';

const SUBSECTION_ICONS = [MapPin, Compass, Calendar];

export function HeroCrossSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { siteContent, openInquiryModal } = useVilla();
  const CROSS_SECTION_ITEMS = siteContent.crossSectionItems;
  const PROPERTY_BRAND = siteContent.brand;
  useGsapReveal(sectionRef, CROSS_SECTION_ITEMS.length);

  // Pull live Firestore images for the asymmetric resort photography collage
  const collagePrimary = [
    PROPERTY_BRAND.sectionImages?.homeStoryImage,
    siteContent.galleryItems.find(
      (g) => g.category === 'Property' && isValidCmsImageSrc(g.image)
    )?.image,
    siteContent.brand.hero.heroImages?.[0],
  ].find(isValidCmsImageSrc) ?? '';

  const collageTopRight = [
    PROPERTY_BRAND.sectionImages?.homeAccommodationImage,
    siteContent.accommodations.find((r) => isValidCmsImageSrc(r.photoUrl))?.photoUrl,
    siteContent.galleryItems.find(
      (g) => g.category === 'Accommodation' && isValidCmsImageSrc(g.image)
    )?.image,
  ].find(isValidCmsImageSrc) ?? '';

  const collageBottomRight = [
    PROPERTY_BRAND.sectionImages?.aboutCoastlineImage,
    PROPERTY_BRAND.sectionImages?.homeExperiencesImage,
    siteContent.galleryItems.find(
      (g) => g.category === 'Gardens & Outdoors' && isValidCmsImageSrc(g.image)
    )?.image,
    siteContent.experiences.find((e) => isValidCmsImageSrc(e.image))?.image,
  ].find(isValidCmsImageSrc) ?? '';

  return (
    <section
      ref={sectionRef}
      aria-label="Coastal villa highlights and resort introduction"
      data-testid="hero-cross-section"
      className="relative z-20 w-full bg-[#F7F3EA] pt-16 pb-20 md:pt-24 md:pb-28 border-b border-[#D0A878]/25"
    >
      <div className="max-w-[1260px] mx-auto px-6 space-y-16 md:space-y-24">
        {/* 3 Sanctuary Pillars */}
        <div className="bg-white rounded-2xl border border-[#D0A878]/35 shadow-[0_14px_40px_rgba(24,61,53,0.06)] overflow-hidden">
          <div
            data-gsap="stagger-group"
            className="grid grid-cols-1 md:grid-cols-3"
          >
            {CROSS_SECTION_ITEMS.map((item, idx) => {
              const Icon = SUBSECTION_ICONS[idx] ?? MapPin;
              return (
                <div
                  key={item.id}
                  data-gsap="stagger-item"
                  data-testid={`cross-subsection-${idx + 1}`}
                  className="relative p-7 sm:p-9 flex items-start gap-4"
                >
                  {idx < CROSS_SECTION_ITEMS.length - 1 && (
                    <div
                      aria-hidden="true"
                      data-gsap="border-draw-v"
                      className="hidden md:block pointer-events-none absolute top-0 bottom-0 right-0 w-px bg-gradient-to-b from-[#D0A878]/35 via-[#D0A878]/20 to-transparent"
                    />
                  )}

                  {idx < CROSS_SECTION_ITEMS.length - 1 && (
                    <div
                      aria-hidden="true"
                      className="md:hidden pointer-events-none absolute bottom-0 left-6 right-6 h-px bg-[#D0A878]/30"
                    />
                  )}

                  <span className="w-11 h-11 rounded-xl bg-[#F7F3EA] border border-[#D0A878]/45 text-[#183D35] inline-flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 stroke-[1.7]" />
                  </span>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-semibold tracking-[0.16em] text-[#D0A878]">
                        {item.indexLabel}
                      </span>
                      <p className="text-[11px] font-semibold tracking-[0.14em] text-[#183D35] uppercase">
                        {item.eyebrow}
                      </p>
                    </div>

                    <h2 className="font-display font-semibold text-[22px] sm:text-[25px] leading-[1.2] text-[#183D35] mt-1.5 text-balance">
                      {item.title}
                    </h2>

                    <p className="text-[14px] text-[#30312C]/85 leading-[1.7] mt-2">
                      {item.description}
                    </p>

                    {item.linkLabel && (
                      <button
                        type="button"
                        onClick={() => openInquiryModal(null)}
                        className="mt-3.5 inline-flex items-center gap-1.5 text-[13px] font-semibold tracking-[0.08em] uppercase text-[#183D35] hover:text-[#D0A878] transition-colors cursor-pointer"
                      >
                        <span>{item.linkLabel}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Resort Introduction + Asymmetric Resort Photography Collage */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Editorial Introduction Column (5 cols) */}
          <div data-gsap="fade-up" className="lg:col-span-5 flex flex-col items-start">
            <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#D0A878] mb-2.5">
              {PROPERTY_BRAND.intro.eyebrow}
            </p>
            <h2 className="font-display font-semibold text-[36px] sm:text-[44px] leading-[1.12] tracking-[-0.015em] text-[#183D35] text-balance">
              {PROPERTY_BRAND.intro.heading}
            </h2>
            <div className="w-14 h-[2px] bg-[#D0A878] my-6" />
            <p className="text-[15px] sm:text-[16px] text-[#30312C]/85 leading-[1.8]">
              {PROPERTY_BRAND.intro.description}
            </p>
            <p className="text-[15px] text-[#30312C]/80 leading-[1.8] mt-4">
              {PROPERTY_BRAND.about.paragraphs[0]}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                href="/accommodation"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-[#183D35] hover:bg-[#112B25] text-[#F7F3EA] text-[13px] font-semibold tracking-[0.1em] uppercase transition-colors shadow-[0_6px_18px_rgba(24,61,53,0.18)]"
              >
                <span>Explore Suites</span>
                <ArrowRight className="w-4 h-4 text-[#D0A878]" />
              </Link>
              <Link
                href="/gallery"
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-white border border-[#D0A878]/45 hover:border-[#183D35] text-[#183D35] text-[13px] font-semibold tracking-[0.1em] uppercase transition-colors"
              >
                View Gallery
              </Link>
            </div>
          </div>

          {/* Asymmetric Resort Photography Collage (7 cols) */}
          <div
            data-gsap="fade-up"
            className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-12 gap-5 items-stretch"
          >
            {/* Primary Tall Architectural Frame (7 of 12) */}
            <div className="sm:col-span-7 relative min-h-[340px] sm:min-h-[440px] rounded-2xl overflow-hidden bg-[#183D35] border border-[#D0A878]/35 shadow-[0_16px_40px_rgba(24,61,53,0.12)] resort-photo-frame group">
              {isValidCmsImageSrc(collagePrimary) ? (
                <Image
                  src={collagePrimary}
                  alt="Talalla Beliwatta Resort coastal architecture and tropical grounds"
                  fill
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  sizes="(max-width: 768px) 100vw, 460px"
                  className="object-cover resort-photo-vivid transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              ) : (
                <PropertyPhotoPlaceholder
                  label="Tropical Grounds & Architecture"
                />
              )}
            </div>

            {/* Secondary Stacked Frames (5 of 12) */}
            <div className="sm:col-span-5 flex flex-col gap-5">
              <div className="relative flex-1 min-h-[205px] rounded-2xl overflow-hidden bg-[#183D35] border border-[#D0A878]/35 shadow-[0_12px_32px_rgba(24,61,53,0.1)] resort-photo-frame group">
                {isValidCmsImageSrc(collageTopRight) ? (
                  <Image
                    src={collageTopRight}
                    alt="Guest room sanctuary at Talalla Beliwatta Resort"
                    fill
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    sizes="(max-width: 768px) 100vw, 320px"
                    className="object-cover resort-photo-vivid transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                ) : (
                  <PropertyPhotoPlaceholder
                    label="Coastal Suite Interiors"
                    compact
                  />
                )}
              </div>

              <div className="relative flex-1 min-h-[205px] rounded-2xl overflow-hidden bg-[#183D35] border border-[#D0A878]/35 shadow-[0_12px_32px_rgba(24,61,53,0.1)] resort-photo-frame group">
                {isValidCmsImageSrc(collageBottomRight) ? (
                  <Image
                    src={collageBottomRight}
                    alt="Southern coast palm gardens and beach horizon near Talalla"
                    fill
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    sizes="(max-width: 768px) 100vw, 320px"
                    className="object-cover resort-photo-vivid transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                ) : (
                  <PropertyPhotoPlaceholder
                    label="Garden & Southern Shoreline"
                    compact
                  />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
