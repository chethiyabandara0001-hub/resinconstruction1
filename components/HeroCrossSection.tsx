'use client';

import React, { useRef } from 'react';
import { ArrowRight, MapPin, Compass, Calendar } from 'lucide-react';
import { useVilla } from '@/components/VillaProvider';
import { useGsapReveal } from '@/lib/gsap';

const SUBSECTION_ICONS = [MapPin, Compass, Calendar];

export function HeroCrossSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { siteContent, openInquiryModal } = useVilla();
  const CROSS_SECTION_ITEMS = siteContent.crossSectionItems;
  useGsapReveal(sectionRef, CROSS_SECTION_ITEMS.length);

  return (
    <section
      ref={sectionRef}
      aria-label="Coastal villa highlights"
      data-testid="hero-cross-section"
      className="relative z-20 w-full bg-[#EDF6F2] pb-4 md:pb-8"
    >
      <div className="max-w-[1220px] mx-auto px-6">
        {/* Unified 3-Column White Card Overlapping the Hero Bottom Edge by ~10% of its height */}
        <div className="relative -top-6 sm:-top-7 bg-white rounded-2xl border-t border-x border-[#D5EAE0] border-b border-b-[#D5EAE0]/50 shadow-[0_14px_38px_rgba(20,51,42,0.08)] overflow-hidden">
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
                  {/* Vertical divider between inline columns fading toward the bottom */}
                  {idx < CROSS_SECTION_ITEMS.length - 1 && (
                    <div
                      aria-hidden="true"
                      data-gsap="border-draw-v"
                      className="hidden md:block pointer-events-none absolute top-0 bottom-0 right-0 w-px bg-gradient-to-b from-[#D5EAE0] via-[#D5EAE0]/80 to-transparent"
                    />
                  )}

                  {/* Mobile horizontal divider between stacked subsections */}
                  {idx < CROSS_SECTION_ITEMS.length - 1 && (
                    <div
                      aria-hidden="true"
                      className="md:hidden pointer-events-none absolute bottom-0 left-6 right-6 h-px bg-[#D5EAE0]"
                    />
                  )}

                  {/* Left Icon Box */}
                  <span className="w-11 h-11 rounded-xl bg-[#E0F4EC] border border-[#C6E8DA] text-[#178563] inline-flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5 stroke-[1.8]" />
                  </span>

                  {/* Right Text Content */}
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] sm:text-[12px] font-semibold tracking-[0.09em] text-[#178563] uppercase">
                      {item.eyebrow}
                    </p>

                    <h2 className="font-display font-semibold text-[20px] sm:text-[22px] leading-[1.28] tracking-[-0.015em] text-[#14332A] mt-1.5 text-balance">
                      {item.title}
                    </h2>

                    <p className="text-[14px] sm:text-[15px] text-[#415F55] leading-[1.68] mt-2.5">
                      {item.description}
                    </p>

                    {item.linkLabel && (
                      <button
                        type="button"
                        onClick={() => openInquiryModal(null)}
                        className="mt-3.5 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#178563] hover:text-[#116B4F] transition-colors cursor-pointer"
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
      </div>
    </section>
  );
}
