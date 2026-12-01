'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import { Wifi, Car, Trees, Sun, Bell, Users, Calendar, MessageCircle } from 'lucide-react';
import { AccommodationSlot } from '@/lib/propertyConfig';
import { buildWhatsAppUrl } from '@/lib/booking';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { AccommodationCard } from '@/components/AccommodationCard';
import { AccommodationDetailModal } from '@/components/AccommodationDetailModal';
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

export function AccommodationPageView() {
  const { siteContent, openInquiryModal } = useVilla();
  const ACCOMMODATIONS = siteContent.accommodations;
  const FACILITIES = siteContent.facilities;
  const PROPERTY_BRAND = siteContent.brand;
  const PROPERTY_CONTACT = siteContent.contact;
  const [selectedRoom, setSelectedRoom] = useState<AccommodationSlot | null>(null);
  const pageRef = useRef<HTMLDivElement | null>(null);
  useGsapReveal(pageRef, ACCOMMODATIONS.length + FACILITIES.length);

  const whatsappHref = buildWhatsAppUrl(
    PROPERTY_CONTACT,
    `Hello ${PROPERTY_BRAND.name}, I would like to enquire about accommodation availability.`
  );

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
              {PROPERTY_BRAND.accommodationSection.label}
            </p>
            <h1
              data-gsap="hero-item"
              className="font-display font-semibold text-[34px] sm:text-[42px] md:text-[46px] leading-[1.14] tracking-[-0.02em] text-[#14332A] text-balance"
            >
              {PROPERTY_BRAND.accommodationSection.heading}
            </h1>
            <p
              data-gsap="hero-item"
              className="text-[15px] md:text-[16px] text-[#415F55] leading-[1.75] mt-4 max-w-[620px]"
            >
              {PROPERTY_BRAND.accommodationSection.description}
            </p>
          </div>
        </section>

        {/* 3-Column Accommodation Grid */}
        <section className="w-full bg-[#EDF6F2] border-y border-[#D5EAE0] py-16 md:py-24 px-6">
          <div className="max-w-[1220px] mx-auto space-y-20">
            <div>
              <div className="mb-10 pb-6 border-b border-[#D5EAE0] flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h2 className="font-display font-semibold text-[24px] sm:text-[28px] leading-tight text-[#14332A]">
                    Accommodation Showcase
                  </h2>
                  <p className="text-[13px] text-[#415F55] mt-2 max-w-[620px]">
                    Room names, photographs, guest capacities, bed configurations, room sizes,
                    bathroom details, and nightly rates below are editable owner slots awaiting
                    verified property details.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openInquiryModal(null)}
                  className="inline-flex items-center justify-center gap-2 bg-[#178563] hover:bg-[#116B4F] text-white text-[14px] font-medium px-6 py-2.5 rounded-lg transition-colors whitespace-nowrap w-fit cursor-pointer shadow-[0_4px_14px_rgba(23,133,99,0.24)]"
                >
                  <Calendar className="w-4 h-4" />
                  Enquire About Availability
                </button>
              </div>

              <div
                data-gsap="stagger-group"
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7"
              >
                {ACCOMMODATIONS.map((room, idx) => (
                  <div key={room.id} data-gsap="stagger-item">
                    <AccommodationCard
                      room={room}
                      onSelectRoom={setSelectedRoom}
                      priority={idx === 0}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Facilities & Amenities */}
            <div className="pt-14 border-t border-[#D5EAE0]">
              <div data-gsap="fade-up" className="max-w-[640px] mb-10">
                <p className="text-[13px] font-semibold text-[#178563] mb-2">
                  Facilities &amp; Amenities
                </p>
                <h2 className="font-display font-semibold text-[28px] sm:text-[34px] leading-[1.18] tracking-[-0.02em] text-[#14332A]">
                  {PROPERTY_BRAND.facilitiesSection.heading}
                </h2>
                <p className="text-[15px] text-[#415F55] leading-[1.7] mt-3">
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
                      <h3 className="font-display font-semibold text-[18px] text-[#14332A]">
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

            {/* Reservations CTA */}
            <div className="bg-white border border-[#D5EAE0] rounded-2xl px-7 sm:px-12 py-12 text-center flex flex-col items-center shadow-[0_6px_22px_rgba(20,51,42,0.05)]">
              <h2 className="font-display font-semibold text-[28px] sm:text-[34px] leading-tight text-[#14332A]">
                {PROPERTY_BRAND.reservationsSection.heading}
              </h2>
              <p className="text-[15px] text-[#415F55] leading-[1.75] max-w-[580px] mt-3.5">
                {PROPERTY_BRAND.reservationsSection.description}
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
                <button
                  type="button"
                  onClick={() => openInquiryModal(null)}
                  className="inline-flex items-center justify-center gap-2 bg-[#178563] hover:bg-[#116B4F] text-white text-[14px] font-medium px-6 py-3 rounded-lg transition-colors cursor-pointer shadow-[0_4px_14px_rgba(23,133,99,0.24)]"
                >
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
          </div>
        </section>
      </main>

      <Footer />

      <AccommodationDetailModal
        room={selectedRoom}
        onClose={() => setSelectedRoom(null)}
      />
    </div>
  );
}
