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
    <div ref={pageRef} className="min-h-screen bg-[#FFFEFA] text-[#14332A] flex flex-col">
      <Navbar variant="solid" />

      <main className="flex-1">
        {/* Header */}
        <section className="max-w-[1220px] mx-auto px-6 pt-14 pb-12 md:pt-20 md:pb-14">
          <div className="max-w-[740px]">
            <p
              data-gsap="hero-item"
              className="text-[13px] font-semibold text-[#178563] tracking-[0.05em] mb-2"
            >
              {PROPERTY_BRAND.experiencesSection.label}
            </p>
            <h1
              data-gsap="hero-item"
              className="font-display font-semibold text-[34px] sm:text-[42px] md:text-[46px] leading-[1.14] tracking-[-0.02em] text-[#14332A] text-balance"
            >
              {PROPERTY_BRAND.experiencesSection.heading}
            </h1>
            <p
              data-gsap="hero-item"
              className="text-[15px] md:text-[16px] text-[#415F55] leading-[1.75] mt-4 max-w-[640px]"
            >
              {PROPERTY_BRAND.experiencesSection.description}
            </p>
          </div>
        </section>

        {/* Destination Cards Grid */}
        <section className="w-full bg-[#EDF6F2] border-y border-[#D5EAE0] py-16 md:py-24 px-6">
          <div className="max-w-[1220px] mx-auto space-y-16">
            <div data-gsap="stagger-group" className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {EXPERIENCES.map((dest, idx) => {
                const saved = isSaved(dest.id);
                return (
                  <article
                    key={dest.id}
                    id={dest.slug}
                    data-gsap="stagger-item"
                    className="group bg-white border border-[#D5EAE0] rounded-xl overflow-hidden flex flex-col scroll-mt-24 shadow-[0_2px_10px_rgba(20,51,42,0.05)] hover:border-[#178563]/50 transition-colors"
                  >
                    <div className="relative aspect-[3/2] w-full overflow-hidden bg-[#EDF6F2] resort-photo-frame">
                      {isValidCmsImageSrc(dest.image) ? (
                        <Image
                          src={dest.image}
                          alt={dest.alt}
                          fill
                          priority={idx < 2}
                          referrerPolicy="no-referrer"
                          sizes="(max-width: 768px) 100vw, 50vw"
                          className="object-cover resort-photo-vivid transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                      ) : (
                        <PropertyPhotoPlaceholder
                          label={dest.name}
                          replaceHint="Synced from Firestore"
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
                        className="absolute top-3.5 right-3.5 z-10 w-10 h-10 rounded-full bg-white border border-[#D5EAE0] text-[#14332A] shadow-sm flex items-center justify-center hover:border-[#178563] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#178563]"
                      >
                        <Heart
                          className={`w-5 h-5 stroke-[1.6] transition-colors ${
                            saved ? 'fill-[#178563] text-[#178563]' : 'text-[#415F55]'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="p-6 flex flex-col gap-2.5">
                      <p className="text-[12px] font-semibold text-[#178563] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" />
                        {dest.regionLabel}
                      </p>
                      <h2 className="font-display font-semibold text-[22px] leading-snug text-[#14332A]">
                        {dest.name}
                      </h2>
                      <p className="text-[14px] text-[#415F55] leading-[1.7]">
                        {dest.description}
                      </p>
                      <div className="pt-2">
                        <a
                          href={dest.mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#178563] hover:text-[#116B4F] transition-colors"
                        >
                          <ExternalLink className="w-4 h-4" />
                          View on Google Maps
                        </a>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>

            {/* Stay CTA */}
            <div className="bg-white border border-[#D5EAE0] rounded-2xl px-7 sm:px-12 py-12 text-center flex flex-col items-center shadow-[0_6px_22px_rgba(20,51,42,0.05)]">
              <p className="text-[13px] font-semibold text-[#178563] mb-1.5">
                {PROPERTY_BRAND.name}
              </p>
              <h2 className="font-display font-semibold text-[28px] sm:text-[34px] leading-tight text-[#14332A]">
                {PROPERTY_BRAND.reservationsSection.heading}
              </h2>
              <p className="text-[15px] text-[#415F55] leading-[1.75] max-w-[560px] mt-3.5">
                {PROPERTY_BRAND.reservationsSection.description}
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
                <button
                  type="button"
                  onClick={() => openInquiryModal(null)}
                  className="inline-flex items-center justify-center gap-2 bg-[#178563] hover:bg-[#116B4F] text-white text-[14px] font-medium px-6 py-3 rounded-lg transition-colors cursor-pointer shadow-[0_4px_14px_rgba(23,133,99,0.24)]"
                >
                  <Calendar className="w-4 h-4" />
                  Check Availability
                </button>
                <Link
                  href="/accommodation"
                  className="inline-flex items-center justify-center gap-2 bg-white border border-[#D5EAE0] hover:border-[#178563] text-[#14332A] text-[14px] font-medium px-6 py-3 rounded-lg transition-colors"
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
