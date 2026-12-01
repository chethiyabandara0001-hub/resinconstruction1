'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Wifi,
  Car,
  Trees,
  Sun,
  Bell,
  Users,
  ArrowRight,
  Calendar,
  MessageCircle,
} from 'lucide-react';
import { buildWhatsAppUrl } from '@/lib/booking';
import { useVilla } from '@/components/VillaProvider';
import { useGsapReveal } from '@/lib/gsap';

const FACILITY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'free-wifi': Wifi,
  'private-parking': Car,
  garden: Trees,
  'outdoor-terrace': Sun,
  'room-service': Bell,
  'family-accommodation': Users,
};

export function AmenitiesAndAbout() {
  const { siteContent, openInquiryModal } = useVilla();
  const PROPERTY_BRAND = siteContent.brand;
  const PROPERTY_CONTACT = siteContent.contact;
  const FACILITIES = siteContent.facilities;
  const rootRef = useRef<HTMLDivElement | null>(null);

  useGsapReveal(rootRef, FACILITIES.length);

  const whatsappHref = buildWhatsAppUrl(
    PROPERTY_CONTACT,
    `Hello ${PROPERTY_BRAND.name}, I would like to enquire about availability for an upcoming stay.`
  );

  return (
    <div ref={rootRef} className="w-full">
      {/* Structured Balanced Coastal Highlights: Our Story, Stay With Us, Explore The South */}
      <section
        style={{ perspective: '1600px' }}
        className="w-full bg-[#FFFEFA] py-20 md:py-28 px-6 overflow-hidden"
      >
        <div
          data-gsap="flyover-stage"
          style={{ perspective: '1600px', transformStyle: 'preserve-3d' }}
          className="max-w-[1220px] mx-auto space-y-20 md:space-y-28"
        >
          {/* Row 1: Our Story */}
          <div
            id="story"
            data-gsap="flyover-row"
            style={{ perspective: '1600px', transformStyle: 'preserve-3d' }}
            className="grid grid-cols-1 lg:grid-cols-2 items-center gap-10 lg:gap-16"
          >
            <div
              data-gsap="flyover-left"
              className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#EDF6F2] border border-[#D5EAE0] shadow-[0_14px_36px_rgba(20,51,42,0.09)] will-change-transform"
            >
              <div data-gsap="parallax-img" className="relative w-full h-full will-change-transform">
                <Image
                  src="/images/property/exterior-01.jpg"
                  alt="Talalla Beliatte Villa exterior and tropical garden surroundings"
                  fill
                  referrerPolicy="no-referrer"
                  sizes="(max-width: 1024px) 100vw, 580px"
                  className="object-cover brightness-[1.1] saturate-[1.24] contrast-[1.04]"
                />
              </div>
            </div>

            <div
              data-gsap="flyover-right"
              className="flex flex-col items-start will-change-transform"
            >
              <p className="text-[13px] font-semibold text-[#178563] tracking-[0.05em] mb-2">
                {PROPERTY_BRAND.about.label}
              </p>
              <h2 className="font-display font-semibold text-[30px] sm:text-[36px] leading-[1.18] tracking-[-0.02em] text-[#14332A] text-balance">
                {PROPERTY_BRAND.about.heading}
              </h2>
              <div
                aria-hidden="true"
                data-gsap="hairline"
                className="origin-left w-14 h-[2.5px] rounded-full bg-[#E8A838] mt-5 mb-5"
              />
              <div className="space-y-3.5 text-[15px] sm:text-[16px] text-[#415F55] leading-[1.7] max-w-[520px]">
                <p>{PROPERTY_BRAND.about.paragraphs[0]}</p>
                <p>{PROPERTY_BRAND.about.paragraphs[1]}</p>
              </div>
              <Link
                href="/about"
                className="mt-6 inline-flex items-center gap-2 text-[14px] font-semibold text-[#178563] hover:text-[#116B4F] transition-colors"
              >
                Read Our Story
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Row 2: Stay With Us */}
          <div
            data-gsap="flyover-row"
            style={{ perspective: '1600px', transformStyle: 'preserve-3d' }}
            className="grid grid-cols-1 lg:grid-cols-2 items-center gap-10 lg:gap-16"
          >
            <div
              data-gsap="flyover-left"
              className="order-2 lg:order-1 flex flex-col items-start will-change-transform"
            >
              <p className="text-[13px] font-semibold text-[#178563] tracking-[0.05em] mb-2">
                {PROPERTY_BRAND.accommodationSection.label}
              </p>
              <h2 className="font-display font-semibold text-[30px] sm:text-[36px] leading-[1.18] tracking-[-0.02em] text-[#14332A] text-balance">
                {PROPERTY_BRAND.accommodationSection.heading}
              </h2>
              <div
                aria-hidden="true"
                data-gsap="hairline"
                className="origin-left w-14 h-[2.5px] rounded-full bg-[#E8A838] mt-5 mb-5"
              />
              <p className="text-[15px] sm:text-[16px] text-[#415F55] leading-[1.7] max-w-[520px]">
                {PROPERTY_BRAND.accommodationSection.description}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/accommodation"
                  data-gsap="magnetic"
                  className="inline-flex items-center justify-center px-6 py-2.5 rounded-lg bg-[#178563] hover:bg-[#116B4F] text-white text-[14px] font-medium transition-colors shadow-[0_4px_14px_rgba(23,133,99,0.24)]"
                >
                  Explore Accommodation
                </Link>
                <button
                  type="button"
                  data-gsap="magnetic"
                  onClick={() => openInquiryModal(null)}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-white border border-[#D5EAE0] hover:border-[#178563] text-[#14332A] text-[14px] font-medium transition-colors cursor-pointer"
                >
                  Check Availability
                </button>
              </div>
            </div>

            <div
              data-gsap="flyover-right"
              className="order-1 lg:order-2 relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#EDF6F2] border border-[#D5EAE0] shadow-[0_14px_36px_rgba(20,51,42,0.09)] will-change-transform"
            >
              <div data-gsap="parallax-img" className="relative w-full h-full will-change-transform">
                <Image
                  src="/images/property/room-01.jpg"
                  alt="Guest accommodation interior at Talalla Beliatte Villa"
                  fill
                  referrerPolicy="no-referrer"
                  sizes="(max-width: 1024px) 100vw, 580px"
                  className="object-cover brightness-[1.1] saturate-[1.24] contrast-[1.04]"
                />
              </div>
            </div>
          </div>

          {/* Row 3: Explore The South */}
          <div
            data-gsap="flyover-row"
            style={{ perspective: '1600px', transformStyle: 'preserve-3d' }}
            className="grid grid-cols-1 lg:grid-cols-2 items-center gap-10 lg:gap-16"
          >
            <div
              data-gsap="flyover-left"
              className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#EDF6F2] border border-[#D5EAE0] shadow-[0_14px_36px_rgba(20,51,42,0.09)] will-change-transform"
            >
              <div data-gsap="parallax-img" className="relative w-full h-full will-change-transform">
                <Image
                  src="/images/srilanka/hiriketiya-beach.jpg"
                  alt="Picturesque palm-fringed bay at Hiriketiya Beach along Sri Lanka's southern coast"
                  fill
                  sizes="(max-width: 1024px) 100vw, 580px"
                  className="object-cover brightness-[1.1] saturate-[1.24] contrast-[1.04]"
                />
              </div>
            </div>

            <div
              data-gsap="flyover-right"
              className="flex flex-col items-start will-change-transform"
            >
              <p className="text-[13px] font-semibold text-[#178563] tracking-[0.05em] mb-2">
                {PROPERTY_BRAND.experiencesSection.label}
              </p>
              <h2 className="font-display font-semibold text-[30px] sm:text-[36px] leading-[1.18] tracking-[-0.02em] text-[#14332A] text-balance">
                {PROPERTY_BRAND.experiencesSection.heading}
              </h2>
              <div
                aria-hidden="true"
                data-gsap="hairline"
                className="origin-left w-14 h-[2.5px] rounded-full bg-[#E8A838] mt-5 mb-5"
              />
              <p className="text-[15px] sm:text-[16px] text-[#415F55] leading-[1.7] max-w-[520px]">
                {PROPERTY_BRAND.experiencesSection.description}
              </p>
              <Link
                href="/experiences"
                className="mt-6 inline-flex items-center gap-2 text-[14px] font-semibold text-[#178563] hover:text-[#116B4F] transition-colors"
              >
                Explore Nearby Attractions
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Facilities & Amenities Section on Fresh Coastal Sea-Mist Surface (#EDF6F2) */}
      <section className="w-full bg-[#EDF6F2] border-y border-[#D5EAE0] py-20 md:py-24 px-6">
        <div className="max-w-[1220px] mx-auto">
          <div data-gsap="fade-up" className="max-w-[640px] mb-12">
            <p className="text-[13px] font-semibold text-[#178563] tracking-[0.05em] mb-2">
              Facilities &amp; Amenities
            </p>
            <h2 className="font-display font-semibold text-[30px] sm:text-[36px] leading-[1.18] tracking-[-0.02em] text-[#14332A] text-balance">
              {PROPERTY_BRAND.facilitiesSection.heading}
            </h2>
            <p className="text-[15px] sm:text-[16px] text-[#415F55] leading-[1.7] mt-3">
              {PROPERTY_BRAND.facilitiesSection.description}
            </p>
          </div>

          <div
            data-gsap="stagger-group"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {FACILITIES.map((facility) => {
              const Icon = FACILITY_ICONS[facility.id] ?? Sun;
              return (
                <div
                  key={facility.id}
                  data-gsap="stagger-item"
                  className="bg-white border border-[#D5EAE0] rounded-xl p-6 sm:p-7 flex flex-col gap-3 shadow-[0_2px_8px_rgba(20,51,42,0.04)] hover:border-[#178563]/45 transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-[#E0F4EC] text-[#178563] flex items-center justify-center mb-1">
                    <Icon className="w-5 h-5 stroke-[1.8]" />
                  </div>
                  <h3 className="font-display font-semibold text-[18px] text-[#14332A] leading-snug">
                    {facility.name}
                  </h3>
                  <p className="text-[14px] text-[#415F55] leading-[1.7]">
                    {facility.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Reservations CTA + Let's Plan Your Stay Section on Luminous Sunlit Canvas (#FFFEFA) */}
      <section className="w-full bg-[#FFFEFA] py-20 md:py-28 px-6">
        <div className="max-w-[1220px] mx-auto space-y-20 md:space-y-24">
          {/* Reservations & Booking CTA */}
          <div
            data-gsap="fade-up"
            className="bg-white border border-[#D5EAE0] rounded-2xl px-7 sm:px-12 py-12 sm:py-14 text-center flex flex-col items-center shadow-[0_6px_22px_rgba(20,51,42,0.05)]"
          >
            <p className="text-[13px] font-semibold text-[#178563] mb-2">
              {PROPERTY_BRAND.tagline}
            </p>
            <h2 className="font-display font-semibold text-[30px] sm:text-[38px] leading-[1.16] tracking-[-0.02em] text-[#14332A] max-w-[22ch] text-balance">
              {PROPERTY_BRAND.reservationsSection.heading}
            </h2>
            <p className="text-[15px] sm:text-[16px] text-[#415F55] leading-[1.7] max-w-[580px] mt-4">
              {PROPERTY_BRAND.reservationsSection.description}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-3.5">
              <button
                type="button"
                onClick={() => openInquiryModal(null)}
                className="inline-flex items-center justify-center gap-2 bg-[#178563] hover:bg-[#116B4F] text-white text-[14px] font-medium px-6 py-3 rounded-lg transition-colors cursor-pointer shadow-[0_4px_14px_rgba(23,133,99,0.24)]"
              >
                <Calendar className="w-4 h-4" />
                Check Availability
              </button>
              <Link
                href="/contact#enquiry"
                className="inline-flex items-center justify-center gap-2 bg-white border border-[#D5EAE0] hover:border-[#178563] text-[#14332A] text-[14px] font-medium px-6 py-3 rounded-lg transition-colors"
              >
                Reserve Your Stay
              </Link>
              {whatsappHref ? (
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-[#E0F4EC] border border-[#C6E8DA] hover:border-[#178563] text-[#14332A] text-[14px] font-medium px-6 py-3 rounded-lg transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#178563]" />
                  Contact on WhatsApp
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() => openInquiryModal(null)}
                  className="inline-flex items-center justify-center gap-2 bg-[#E0F4EC] border border-[#C6E8DA] hover:border-[#178563] text-[#14332A] text-[14px] font-medium px-6 py-3 rounded-lg transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4 text-[#178563]" />
                  Contact on WhatsApp
                </button>
              )}
            </div>
          </div>

          {/* Contact Preview Split */}
          <div
            id="contact-preview"
            className="grid grid-cols-1 lg:grid-cols-2 items-center gap-10 lg:gap-16"
          >
            <div data-gsap="fade-up" className="flex flex-col items-start">
              <p className="text-[13px] font-semibold text-[#178563] mb-2">
                Contact &amp; Reservations
              </p>
              <h2 className="font-display font-semibold text-[30px] sm:text-[36px] leading-[1.18] tracking-[-0.02em] text-[#14332A]">
                {PROPERTY_BRAND.contactSection.heading}
              </h2>
              <div
                aria-hidden="true"
                data-gsap="hairline"
                className="origin-left w-14 h-[2.5px] rounded-full bg-[#E8A838] mt-5 mb-5"
              />
              <p className="text-[15px] sm:text-[16px] text-[#415F55] leading-[1.7] max-w-[480px]">
                {PROPERTY_BRAND.contactSection.description}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#178563] hover:bg-[#116B4F] text-white text-[14px] font-medium transition-colors shadow-[0_4px_14px_rgba(23,133,99,0.24)]"
                >
                  Go to Contact &amp; Reservations
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/gallery"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white border border-[#D5EAE0] hover:border-[#178563] text-[#14332A] text-[14px] font-medium transition-colors"
                >
                  View Gallery
                </Link>
              </div>
            </div>

            <div
              data-gsap="media-curtain"
              className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#EDF6F2] border border-[#D5EAE0] shadow-[0_14px_36px_rgba(20,51,42,0.09)]"
            >
              <div data-gsap="parallax-img" className="relative w-full h-full will-change-transform">
                <Image
                  src="/images/srilanka/dondra-lighthouse.jpg"
                  alt="Historic Dondra Lighthouse surrounded by palms near Talalla in southern Sri Lanka"
                  fill
                  sizes="(max-width: 1024px) 100vw, 580px"
                  className="object-cover brightness-[1.1] saturate-[1.24] contrast-[1.04]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
