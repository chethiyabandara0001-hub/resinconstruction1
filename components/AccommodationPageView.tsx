'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { Wifi, Car, Trees, Sun, Bell, Users, Calendar, MessageCircle, ArrowRight } from 'lucide-react';
import { buildWhatsAppUrl } from '@/lib/booking';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { AccommodationCard } from '@/components/AccommodationCard';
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
  const pageRef = useRef<HTMLDivElement | null>(null);
  useGsapReveal(pageRef, ACCOMMODATIONS.length + FACILITIES.length);

  const whatsappHref = buildWhatsAppUrl(
    PROPERTY_CONTACT,
    `Hello ${PROPERTY_BRAND.name}, I would like to enquire about accommodation availability.`
  );

  return (
    <div ref={pageRef} className="min-h-screen bg-[#F7F3EA] text-[#30312C] flex flex-col">
      <Navbar variant="solid" />

      <main className="flex-1">
        {/* Editorial Page Header */}
        <section className="max-w-[1260px] mx-auto px-6 pt-14 pb-12 md:pt-20 md:pb-16">
          <div className="max-w-[760px]">
            <p
              data-gsap="hero-item"
              className="text-[11px] font-semibold text-[#D0A878] tracking-[0.22em] uppercase mb-2.5"
            >
              {PROPERTY_BRAND.accommodationSection.label}
            </p>
            <h1
              data-gsap="hero-item"
              className="font-display font-semibold text-[40px] sm:text-[50px] md:text-[56px] leading-[1.08] tracking-[-0.015em] text-[#183D35] text-balance"
            >
              {PROPERTY_BRAND.accommodationSection.heading}
            </h1>
            <p
              data-gsap="hero-item"
              className="text-[15px] md:text-[17px] text-[#30312C]/80 leading-[1.78] mt-4 max-w-[640px]"
            >
              {PROPERTY_BRAND.accommodationSection.description}
            </p>
          </div>
        </section>

        {/* 3-Column Accommodation Grid */}
        <section className="w-full bg-white border-t border-[#D0A878]/25 py-16 md:py-24 px-6">
          <div className="max-w-[1260px] mx-auto">
            <div className="mb-12 pb-6 border-b border-[#D0A878]/25 flex flex-col md:flex-row md:items-end justify-between gap-5">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#D0A878] mb-1">
                  Sanctuary Suites &amp; Guest Rooms
                </p>
                <h2 className="font-display font-semibold text-[30px] sm:text-[36px] leading-tight text-[#183D35]">
                  Coastal Accommodation Collection
                </h2>
                <p className="text-[14px] text-[#30312C]/75 mt-2 max-w-[620px]">
                  Explore our tranquil rooms and suites in Talalla &amp; Beliwatta, thoughtfully
                  appointed for restful nights and unhurried southern coast mornings.
                </p>
              </div>
              <button
                type="button"
                onClick={() => openInquiryModal(null)}
                className="inline-flex items-center justify-center gap-2 bg-[#183D35] hover:bg-[#102A24] text-[#F7F3EA] text-[12px] font-semibold tracking-[0.1em] uppercase px-6 py-3.5 rounded-lg transition-colors whitespace-nowrap w-fit cursor-pointer shadow-[0_6px_18px_rgba(24,61,53,0.2)]"
              >
                <Calendar className="w-4 h-4 text-[#D0A878]" />
                Enquire About Availability
              </button>
            </div>

            <div
              data-gsap="stagger-group"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {ACCOMMODATIONS.map((room, idx) => (
                <div key={room.id} data-gsap="stagger-item">
                  <AccommodationCard
                    room={room}
                    priority={idx === 0}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Facilities & Amenities on Deep Forest Green (#183D35) */}
        <section className="w-full bg-[#183D35] border-y border-[#D0A878]/25 py-20 md:py-24 px-6 text-[#F7F3EA]">
          <div className="max-w-[1260px] mx-auto">
            <div data-gsap="fade-up" className="max-w-[660px] mb-12">
              <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#D0A878] mb-2">
                Facilities &amp; Amenities
              </p>
              <h2 className="font-display font-semibold text-[34px] sm:text-[42px] leading-[1.12] tracking-[-0.015em] text-white">
                {PROPERTY_BRAND.facilitiesSection.heading}
              </h2>
              <p className="text-[15px] text-[#F7F3EA]/80 leading-[1.78] mt-3">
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
                    className="bg-white/[0.06] border border-[#D0A878]/30 rounded-2xl p-7 flex flex-col gap-3.5 shadow-[0_8px_24px_rgba(0,0,0,0.14)] hover:bg-white/[0.1] hover:border-[#D0A878]/55 transition-colors"
                  >
                    <div className="w-11 h-11 rounded-xl bg-[#D0A878]/15 border border-[#D0A878]/35 text-[#D0A878] flex items-center justify-center mb-1">
                      <Icon className="w-5 h-5 stroke-[1.7]" />
                    </div>
                    <h3 className="font-display font-semibold text-[22px] text-white">
                      {facility.name}
                    </h3>
                    <p className="text-[14px] text-[#F7F3EA]/80 leading-[1.75]">
                      {facility.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Reservations CTA */}
        <section className="w-full bg-[#F7F3EA] py-16 md:py-24 px-6">
          <div className="max-w-[1260px] mx-auto">
            <div className="bg-white border border-[#D0A878]/35 rounded-2xl px-7 sm:px-12 py-14 text-center flex flex-col items-center shadow-[0_12px_36px_rgba(24,61,53,0.06)]">
              <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#D0A878] mb-2">
                Direct Reservations
              </p>
              <h2 className="font-display font-semibold text-[32px] sm:text-[40px] leading-tight text-[#183D35]">
                {PROPERTY_BRAND.reservationsSection.heading}
              </h2>
              <p className="text-[15px] text-[#30312C]/80 leading-[1.78] max-w-[580px] mt-3.5">
                {PROPERTY_BRAND.reservationsSection.description}
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={() => openInquiryModal(null)}
                  className="inline-flex items-center justify-center gap-2 bg-[#183D35] hover:bg-[#102A24] text-[#F7F3EA] text-[12px] font-semibold tracking-[0.1em] uppercase px-7 py-3.5 rounded-lg transition-colors cursor-pointer shadow-[0_6px_18px_rgba(24,61,53,0.2)]"
                >
                  <span>Check Availability</span>
                  <ArrowRight className="w-4 h-4 text-[#D0A878]" />
                </button>
                <Link
                  href="/contact#enquiry"
                  className="inline-flex items-center justify-center gap-2 bg-[#F7F3EA] border border-[#D0A878]/45 hover:border-[#183D35] text-[#183D35] text-[12px] font-semibold tracking-[0.1em] uppercase px-7 py-3.5 rounded-lg transition-colors"
                >
                  Reserve Your Stay
                </Link>
                {whatsappHref ? (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 bg-white border border-[#D0A878]/45 hover:border-[#183D35] text-[#183D35] text-[12px] font-semibold tracking-[0.1em] uppercase px-6 py-3.5 rounded-lg transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#D0A878]" />
                    Contact on WhatsApp
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => openInquiryModal(null)}
                    className="inline-flex items-center justify-center gap-2 bg-white border border-[#D0A878]/45 hover:border-[#183D35] text-[#183D35] text-[12px] font-semibold tracking-[0.1em] uppercase px-6 py-3.5 rounded-lg transition-colors cursor-pointer"
                  >
                    <MessageCircle className="w-4 h-4 text-[#D0A878]" />
                    Contact on WhatsApp
                  </button>
                )}
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
