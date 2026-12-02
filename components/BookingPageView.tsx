'use client';

import React, { Suspense, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  MessageCircle,
  Phone,
  Mail,
  BedDouble,
  Users,
  Maximize2,
  Check,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { BookingInquiryForm } from '@/components/BookingInquiryForm';
import { PropertyPhotoPlaceholder } from '@/components/PropertyPhotoPlaceholder';
import { useVilla } from '@/components/VillaProvider';
import { buildWhatsAppUrl } from '@/lib/booking';
import { isValidCmsImageSrc } from '@/lib/imageUpload';
import { useGsapReveal } from '@/lib/gsap';

function BookingPageInner() {
  const { siteContent, inquiryAccommodation } = useVilla();
  const searchParams = useSearchParams();
  const roomParam = searchParams.get('room') || inquiryAccommodation || null;

  const PROPERTY_BRAND = siteContent.brand;
  const PROPERTY_CONTACT = siteContent.contact;
  const ACCOMMODATIONS = siteContent.accommodations;

  const [selectedRoomOverride, setSelectedRoomOverride] = useState<string | null>(
    null
  );

  // Match the selected room against the live Firestore accommodations list
  const effectiveSelection =
    selectedRoomOverride !== null ? selectedRoomOverride : roomParam;

  const activeRoom =
    ACCOMMODATIONS.find(
      (room) =>
        room.name === effectiveSelection ||
        room.id === effectiveSelection ||
        room.slug === effectiveSelection
    ) ??
    (effectiveSelection === '' ? null : ACCOMMODATIONS[0] ?? null);

  const selectedRoomName = activeRoom ? activeRoom.name : '';

  const pageRef = useRef<HTMLDivElement | null>(null);
  useGsapReveal(pageRef);

  const whatsappHref = buildWhatsAppUrl(
    PROPERTY_CONTACT,
    `Hello ${PROPERTY_BRAND.name}, I would like to enquire about availability for an upcoming stay.`
  );

  return (
    <div ref={pageRef} className="min-h-screen bg-[#FFFEFA] text-[#14332A] flex flex-col">
      <Navbar variant="solid" />

      <main className="flex-1">
        {/* Header */}
        <section className="max-w-[1220px] mx-auto px-6 pt-12 pb-10 md:pt-16 md:pb-12">
          <Link
            href="/accommodation"
            className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#178563] hover:text-[#116B4F] transition-colors mb-5"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Accommodation
          </Link>

          <div className="max-w-[740px]">
            <p
              data-gsap="hero-item"
              className="text-[13px] font-semibold text-[#178563] tracking-[0.05em] mb-2"
            >
              {PROPERTY_BRAND.name} · Direct Reservations
            </p>
            <h1
              data-gsap="hero-item"
              className="font-display font-semibold text-[34px] sm:text-[42px] md:text-[46px] leading-[1.14] tracking-[-0.02em] text-[#14332A] text-balance"
            >
              Booking &amp; Availability Enquiry
            </h1>
            <p
              data-gsap="hero-item"
              className="text-[15px] md:text-[16px] text-[#415F55] leading-[1.75] mt-4 max-w-[640px]"
            >
              Choose from our live accommodation options below and share your preferred travel dates
              to reserve directly with {PROPERTY_BRAND.name}.
            </p>
          </div>
        </section>

        {/* Live Firestore Accommodation Options Selector Grid */}
        {ACCOMMODATIONS.length > 0 && (
          <section
            aria-label="Choose an accommodation option"
            className="max-w-[1220px] mx-auto px-6 pb-12"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
              <div>
                <p className="text-[12px] font-semibold text-[#178563] uppercase tracking-[0.06em]">
                  Step 1 · Choose Your Room
                </p>
                <h2 className="font-display font-semibold text-[22px] sm:text-[26px] text-[#14332A]">
                  Select Accommodation Option ({ACCOMMODATIONS.length})
                </h2>
              </div>
              <p className="text-[13px] text-[#415F55]">
                Synced live with Firestore · Click any room to select it for your reservation
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {ACCOMMODATIONS.map((room) => {
                const isSelected = activeRoom?.id === room.id;
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => setSelectedRoomOverride(room.name)}
                    aria-pressed={isSelected}
                    className={`group text-left rounded-xl overflow-hidden border transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'bg-[#EDF6F2] border-[#178563] ring-2 ring-[#178563]/25 shadow-[0_6px_20px_rgba(23,133,99,0.14)]'
                        : 'bg-white border-[#D5EAE0] hover:border-[#178563]/60 shadow-[0_2px_10px_rgba(20,51,42,0.04)]'
                    }`}
                  >
                    <div>
                      <div className="relative aspect-[16/10] w-full bg-[#EDF6F2] border-b border-[#D5EAE0] overflow-hidden resort-photo-frame">
                        {isValidCmsImageSrc(room.photoUrl) ? (
                          <Image
                            src={room.photoUrl}
                            alt={room.name}
                            fill
                            referrerPolicy="no-referrer"
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover resort-photo-vivid transition-transform duration-500 group-hover:scale-[1.03]"
                          />
                        ) : (
                          <PropertyPhotoPlaceholder
                            label={room.photoSlotLabel}
                            replaceHint={room.photoReplaceHint}
                            compact
                          />
                        )}
                        {isSelected && (
                          <span className="absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#178563] text-white text-[12px] font-semibold shadow-sm">
                            <Check className="w-3.5 h-3.5" />
                            Selected
                          </span>
                        )}
                      </div>

                      <div className="p-5">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-display font-semibold text-[18px] text-[#14332A] leading-snug">
                            {room.name}
                          </h3>
                          <span className="text-[13px] font-semibold text-[#178563] whitespace-nowrap tabular-nums">
                            {room.nightlyPrice}
                          </span>
                        </div>
                        <p className="text-[13px] text-[#415F55] line-clamp-2 mt-1.5 leading-relaxed">
                          {room.shortDescription}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-4 pt-3 border-t border-[#D5EAE0]/80 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-[#415F55]">
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-[#178563]" />
                        {room.maxGuests}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <BedDouble className="w-3.5 h-3.5 text-[#178563]" />
                        {room.bedConfiguration}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Maximize2 className="w-3.5 h-3.5 text-[#178563]" />
                        {room.roomSize}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Booking Form + Direct Assistance Split */}
        <section className="w-full bg-[#EDF6F2] border-y border-[#D5EAE0] py-14 md:py-20 px-6">
          <div className="max-w-[1220px] mx-auto grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-10 lg:gap-14 items-start">
            <div
              data-gsap="fade-up"
              className="bg-white border border-[#D5EAE0] rounded-2xl p-7 sm:p-10 shadow-[0_6px_24px_rgba(20,51,42,0.06)]"
            >
              <div className="mb-7 pb-5 border-b border-[#D5EAE0] flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#E0F4EC] text-[#178563] flex items-center justify-center shrink-0">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display font-semibold text-[22px] sm:text-[24px] text-[#14332A] leading-tight">
                    Step 2 · Guest &amp; Stay Details
                  </h2>
                  <p className="text-[13px] text-[#415F55] mt-0.5">
                    {selectedRoomName
                      ? `Reserving: ${selectedRoomName}`
                      : 'General Availability Enquiry'}
                  </p>
                </div>
              </div>

              <BookingInquiryForm
                defaultAccommodationName={roomParam}
                selectedAccommodationName={selectedRoomName}
                onSelectAccommodationName={(name) => setSelectedRoomOverride(name)}
                variant="modal"
              />
            </div>

            <div data-gsap="stagger-group" className="space-y-6">
              <div
                data-gsap="stagger-item"
                className="bg-white border border-[#D5EAE0] rounded-2xl p-7 sm:p-9 space-y-5 shadow-[0_4px_16px_rgba(20,51,42,0.05)]"
              >
                <p className="text-[13px] font-semibold text-[#178563]">
                  Why Book Directly With Us
                </p>
                <h2 className="font-display font-semibold text-[22px] text-[#14332A] leading-tight">
                  Personal Southern Coast Hospitality
                </h2>
                <ul className="space-y-3.5 text-[14px] text-[#415F55]">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#178563] shrink-0 mt-1" />
                    <span>Direct communication with our property team for accurate availability and tailored room arrangements.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#178563] shrink-0 mt-1" />
                    <span>Assistance with arrival directions, local transport, and longer coastal stays in Talalla &amp; Beliwatta.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#178563] shrink-0 mt-1" />
                    <span>Every submitted reservation is saved directly in our system for prompt confirmation by our team.</span>
                  </li>
                </ul>
              </div>

              <div
                data-gsap="stagger-item"
                className="bg-white border border-[#D5EAE0] rounded-2xl p-7 sm:p-9 space-y-4 shadow-[0_4px_16px_rgba(20,51,42,0.05)]"
              >
                <p className="text-[13px] font-semibold text-[#178563]">
                  Direct Contact Channels
                </p>
                <h3 className="font-display font-semibold text-[20px] text-[#14332A]">
                  {PROPERTY_CONTACT.officialName}
                </h3>
                <p className="text-[14px] text-[#415F55] leading-relaxed">
                  {PROPERTY_CONTACT.locationRegion}
                </p>

                <div className="space-y-3 pt-2 border-t border-[#D5EAE0] text-[14px] text-[#14332A]">
                  {whatsappHref && (
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 text-[#178563] font-semibold hover:text-[#116B4F] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" />
                      <span>Chat on WhatsApp ({PROPERTY_CONTACT.whatsappNumber})</span>
                    </a>
                  )}
                  <div className="flex items-center gap-2.5 text-[#415F55]">
                    <Phone className="w-4 h-4 text-[#178563] shrink-0" />
                    <span>{PROPERTY_CONTACT.telephone}</span>
                  </div>
                  <div className="flex items-center gap-2.5 text-[#415F55]">
                    <Mail className="w-4 h-4 text-[#178563] shrink-0" />
                    <span>{PROPERTY_CONTACT.email}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export function BookingPageView() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFFEFA]" />}>
      <BookingPageInner />
    </Suspense>
  );
}
