'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, ExternalLink, MapPin, Calendar } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { useVilla } from '@/components/VillaProvider';
import { useGsapReveal } from '@/lib/gsap';
import { isValidCmsImageSrc } from '@/lib/imageUpload';
import { PropertyPhotoPlaceholder } from '@/components/PropertyPhotoPlaceholder';

export function ExperiencesView() {
  const { siteContent, isSaved, toggleSaved, openInquiryModal } = useVilla();
  const EXPERIENCES = siteContent.experiences;
  const PROPERTY_BRAND = siteContent.brand;
  const pageRef = useRef<HTMLDivElement | null>(null);
  useGsapReveal(pageRef, EXPERIENCES.length);

  return (
    <div ref={pageRef} className="min-h-screen bg-[#F7F3EA] text-[#30312C] flex flex-col">
      <Navbar variant="solid" />

      <main className="flex-1">
        {/* Header */}
        <section className="max-w-[1320px] mx-auto px-6 pt-16 pb-14 md:pt-22 md:pb-16">
          <div className="max-w-[780px]">
            <p
              data-gsap="hero-item"
              className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#183D35] mb-3 flex items-center gap-2.5"
            >
              <span className="inline-block w-7 h-[1px] bg-[#D0A878]" />
              {PROPERTY_BRAND.experiencesSection.label}
            </p>
            <h1
              data-gsap="hero-item"
              className="font-display font-medium text-[36px] sm:text-[46px] md:text-[52px] leading-[1.1] tracking-[-0.015em] text-[#183D35] text-balance"
            >
              {PROPERTY_BRAND.experiencesSection.heading}
            </h1>
            <p
              data-gsap="hero-item"
              className="text-[15px] md:text-[16px] text-[#30312C]/80 leading-[1.8] mt-4 max-w-[660px]"
            >
              {PROPERTY_BRAND.experiencesSection.description}
            </p>
          </div>
        </section>

        {/* Destination Cards Grid */}
        <section className="w-full bg-[#EFE9DC] border-y border-[#E2D9C8] py-16 md:py-24 px-6">
          <div className="max-w-[1320px] mx-auto space-y-16">
            <div data-gsap="stagger-group" className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {EXPERIENCES.map((dest, idx) => {
                const saved = isSaved(dest.id);
                return (
                  <article
                    key={dest.id}
                    id={dest.slug}
                    data-gsap="stagger-item"
                    className="group bg-white border border-[#E2D9C8] rounded-xl overflow-hidden flex flex-col scroll-mt-24 shadow-[0_8px_28px_rgba(24,61,53,0.06)] hover:border-[#D0A878] transition-all duration-300"
                  >
                    <div className="relative aspect-[3/2] w-full overflow-hidden bg-[#183D35] resort-photo-frame">
                      {isValidCmsImageSrc(dest.image) ? (
                        <Image
                          src={dest.image}
                          alt={dest.alt}
                          fill
                          priority={idx < 2}
                          referrerPolicy="no-referrer"
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="object-cover resort-photo-vivid transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        />
                      ) : (
                        <PropertyPhotoPlaceholder
                          label={dest.name}
                          replaceHint={dest.regionLabel}
                          compact
                        />
                      )}

                      {/* Circular White Save Button */}
                      <button
                        type="button"
                        onClick={() => toggleSaved(dest.id)}
                        aria-pressed={saved}
                        aria-label={
                          saved
                            ? `Remove ${dest.name} from shortlist`
                            : `Save ${dest.name} to shortlist`
                        }
                        className="absolute top-3.5 right-3.5 z-10 w-10 h-10 rounded-full bg-white/95 border border-[#E2D9C8] text-[#183D35] shadow-sm flex items-center justify-center hover:border-[#D0A878] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#183D35]"
                      >
                        <Heart
                          className={`w-5 h-5 stroke-[1.6] transition-colors ${
                            saved ? 'fill-[#D0A878] text-[#D0A878]' : 'text-[#183D35]'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="p-7 flex flex-col gap-3">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#183D35] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#D0A878]" />
                        {dest.regionLabel}
                      </p>
                      <h2 className="font-display font-medium text-[24px] leading-snug text-[#183D35]">
                        {dest.name}
                      </h2>
                      <p className="text-[14px] text-[#30312C]/80 leading-[1.75]">
                        {dest.description}
                      </p>
                      <div className="pt-2">
                        <a
                          href={dest.mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#183D35] hover:text-[#235347] transition-colors"
                        >
                          <ExternalLink className="w-4 h-4 text-[#D0A878]" />
                          View on Google Maps
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Stay CTA */}
            <div className="bg-[#183D35] text-[#F7F3EA] border border-[#D0A878]/35 rounded-2xl px-7 sm:px-12 py-14 text-center flex flex-col items-center shadow-[0_14px_40px_rgba(24,61,53,0.16)]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#D0A878] mb-2">
                {PROPERTY_BRAND.name}
              </p>
              <h2 className="font-display font-medium text-[30px] sm:text-[38px] leading-tight text-[#F7F3EA]">
                {PROPERTY_BRAND.reservationsSection.heading}
              </h2>
              <p className="text-[15px] text-[#F7F3EA]/80 leading-[1.8] max-w-[560px] mt-3.5">
                {PROPERTY_BRAND.reservationsSection.description}
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => openInquiryModal(null)}
                  className="inline-flex items-center justify-center gap-2 bg-[#D0A878] hover:bg-[#C29663] text-[#183D35] text-[13px] font-semibold uppercase tracking-[0.1em] px-7 py-3.5 rounded-lg transition-colors cursor-pointer shadow-sm"
                >
                  <Calendar className="w-4 h-4" />
                  Check Availability
                </button>
                <Link
                  href="/accommodation"
                  className="inline-flex items-center justify-center gap-2 bg-white/10 border border-white/25 hover:bg-white/15 text-[#F7F3EA] text-[13px] font-semibold uppercase tracking-[0.1em] px-7 py-3.5 rounded-lg transition-colors"
                >
                  Explore Accommodation
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
