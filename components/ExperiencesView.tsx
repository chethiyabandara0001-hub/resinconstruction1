'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, ExternalLink, MapPin, Calendar } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { useVilla } from '@/components/VillaProvider';
import { useGsapReveal } from '@/lib/gsap';

export function ExperiencesView() {
  const { siteContent, isSaved, toggleSaved, openInquiryModal } = useVilla();
  const EXPERIENCES = siteContent.experiences;
  const PROPERTY_BRAND = siteContent.brand;
  const pageRef = useRef<HTMLDivElement | null>(null);
  useGsapReveal(pageRef, EXPERIENCES.length);

  return (
    <div ref={pageRef} className="min-h-screen bg-[#FAFAF7] text-[#26352E] flex flex-col">
      <Navbar variant="solid" />

      <main className="flex-1">
        {/* Header */}
        <section className="max-w-[1220px] mx-auto px-6 pt-14 pb-12 md:pt-20 md:pb-14">
          <div className="max-w-[740px]">
            <p
              data-gsap="hero-item"
              className="text-[13px] font-medium text-[#52745C] tracking-[0.04em] mb-2"
            >
              {PROPERTY_BRAND.experiencesSection.label}
            </p>
            <h1
              data-gsap="hero-item"
              className="font-display font-semibold text-[34px] sm:text-[42px] md:text-[46px] leading-[1.14] tracking-[-0.02em] text-[#26352E] text-balance"
            >
              {PROPERTY_BRAND.experiencesSection.heading}
            </h1>
            <p
              data-gsap="hero-item"
              className="text-[15px] md:text-[16px] text-[#5A655E] leading-[1.75] mt-4 max-w-[640px]"
            >
              {PROPERTY_BRAND.experiencesSection.description}
            </p>
          </div>
        </section>

        {/* Destination Cards Grid */}
        <section className="w-full bg-[#F1F3EE] border-y border-[#E6E9E2] py-16 md:py-24 px-6">
          <div className="max-w-[1220px] mx-auto space-y-16">
            <div data-gsap="stagger-group" className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {EXPERIENCES.map((dest, idx) => {
                const saved = isSaved(dest.id);
                return (
                  <article
                    key={dest.id}
                    id={dest.slug}
                    data-gsap="stagger-item"
                    className="group bg-white border border-[#E6E9E2] rounded-xl overflow-hidden flex flex-col scroll-mt-24 shadow-[0_2px_8px_rgba(38,53,46,0.04)] hover:border-[#A9B99E] transition-colors"
                  >
                    <div className="relative aspect-[3/2] w-full overflow-hidden bg-[#F1F3EE]">
                      <Image
                        src={dest.image}
                        alt={dest.alt}
                        fill
                        priority={idx < 2}
                        sizes="(max-width: 768px) 100vw, 50vw"
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />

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
                        className="absolute top-3.5 right-3.5 z-10 w-10 h-10 rounded-full bg-white border border-[#E6E9E2] text-[#26352E] shadow-sm flex items-center justify-center hover:border-[#52745C] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#52745C]"
                      >
                        <Heart
                          className={`w-5 h-5 stroke-[1.6] transition-colors ${
                            saved ? 'fill-[#52745C] text-[#52745C]' : 'text-[#5A655E]'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="p-6 flex flex-col gap-2.5">
                      <p className="text-[12px] font-medium text-[#52745C] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" />
                        {dest.regionLabel}
                      </p>
                      <h2 className="font-display font-semibold text-[22px] leading-snug text-[#26352E]">
                        {dest.name}
                      </h2>
                      <p className="text-[14px] text-[#5A655E] leading-[1.7]">
                        {dest.description}
                      </p>
                      <div className="pt-2">
                        <a
                          href={dest.mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#52745C] hover:text-[#26352E] transition-colors"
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
            <div className="bg-white border border-[#E6E9E2] rounded-2xl px-7 sm:px-12 py-12 text-center flex flex-col items-center shadow-[0_2px_10px_rgba(38,53,46,0.04)]">
              <p className="text-[13px] font-medium text-[#52745C] mb-1.5">
                {PROPERTY_BRAND.name}
              </p>
              <h2 className="font-display font-semibold text-[28px] sm:text-[34px] leading-tight text-[#26352E]">
                {PROPERTY_BRAND.reservationsSection.heading}
              </h2>
              <p className="text-[15px] text-[#5A655E] leading-[1.75] max-w-[560px] mt-3.5">
                {PROPERTY_BRAND.reservationsSection.description}
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
                <button
                  type="button"
                  onClick={() => openInquiryModal(null)}
                  className="inline-flex items-center justify-center gap-2 bg-[#52745C] hover:bg-[#43614C] text-white text-[14px] font-medium px-6 py-3 rounded-lg transition-colors cursor-pointer"
                >
                  <Calendar className="w-4 h-4" />
                  Check Availability
                </button>
                <Link
                  href="/accommodation"
                  className="inline-flex items-center justify-center gap-2 bg-white border border-[#E6E9E2] hover:border-[#52745C] text-[#26352E] text-[14px] font-medium px-6 py-3 rounded-lg transition-colors"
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
