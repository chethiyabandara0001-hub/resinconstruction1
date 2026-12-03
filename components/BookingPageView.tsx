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
  Compass,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { BookingInquiryForm } from '@/components/BookingInquiryForm';
import { PropertyPhotoPlaceholder } from '@/components/PropertyPhotoPlaceholder';
import { useVilla } from '@/components/VillaProvider';
import { buildWhatsAppUrl } from '@/lib/booking';
import { isValidCmsImageSrc } from '@/lib/imageUpload';
import { useGsapReveal } from '@/lib/gsap';
import {
  formatPublicSpec,
  isVerifiedPublicText,
  isVerifiedRoomRate,
} from '@/lib/propertyConfig';

function BookingPageInner() {
  const { siteContent, inquiryAccommodation } = useVilla();
  const searchParams = useSearchParams();
  const roomParam = searchParams.get('room') || inquiryAccommodation || null;
  const checkInParam = searchParams.get('checkIn');
  const checkOutParam = searchParams.get('checkOut');
  const guestsParam = searchParams.get('guests');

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

  const hasVerifiedTelephone =
    PROPERTY_CONTACT.telephoneVerified && isVerifiedPublicText(PROPERTY_CONTACT.telephone);
  const hasVerifiedEmail =
    PROPERTY_CONTACT.emailVerified && isVerifiedPublicText(PROPERTY_CONTACT.email);

  return (
    <div ref={pageRef} className="min-h-screen bg-[#F7F3EA] text-[#30312C] flex flex-col">
      <Navbar variant="solid" />

      <main className="flex-1">
        {/* Header */}
        <section className="max-w-[1320px] mx-auto px-6 pt-12 pb-10 md:pt-16 md:pb-12">
          <Link
            href="/accommodation"
            className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.14em] text-[#183D35] hover:text-[#235347] transition-colors mb-5"
          >
            <ArrowLeft className="w-4 h-4 text-[#D0A878]" />
            Back to Accommodation
          </Link>

          <div className="max-w-[780px]">
            <p
              data-gsap="hero-item"
              className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#183D35] mb-2.5 flex items-center gap-2.5"
            >
              <span className="inline-block w-7 h-[1px] bg-[#D0A878]" />
              {PROPERTY_BRAND.name} · Direct Reservations
            </p>
            <h1
              data-gsap="hero-item"
              className="font-display font-medium text-[36px] sm:text-[46px] md:text-[52px] leading-[1.1] tracking-[-0.015em] text-[#183D35] text-balance"
            >
              Booking &amp; Availability Enquiry
            </h1>
            <p
              data-gsap="hero-item"
              className="text-[15px] md:text-[16px] text-[#30312C]/80 leading-[1.8] mt-4 max-w-[660px]"
            >
              Select your preferred accommodation and travel dates below to enquire directly with{' '}
              {PROPERTY_BRAND.name}.
            </p>
          </div>
        </section>

        {/* Live Firestore Accommodation Options Selector Grid */}
        {ACCOMMODATIONS.length > 0 && (
          <section
            aria-label="Choose an accommodation option"
            className="max-w-[1320px] mx-auto px-6 pb-12"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
              <div>
                <p className="text-[11px] font-semibold text-[#183D35] uppercase tracking-[0.18em]">
                  Step 1 · Choose Your Sanctuary
                </p>
                <h2 className="font-display font-medium text-[26px] sm:text-[30px] text-[#183D35]">
                  Select Accommodation Option ({ACCOMMODATIONS.length})
                </h2>
              </div>
              <p className="text-[13px] text-[#30312C]/75">
                Click any room card below to select it for your stay enquiry
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {ACCOMMODATIONS.map((room) => {
                const isSelected = activeRoom?.id === room.id;
                const verifiedRate = isVerifiedRoomRate(room.nightlyPrice);
                return (
                  <button
                    key={room.id}
                    type="button"
                    onClick={() => setSelectedRoomOverride(room.name)}
                    aria-pressed={isSelected}
                    className={`group text-left rounded-xl overflow-hidden border transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'bg-white border-[#183D35] ring-2 ring-[#D0A878]/50 shadow-[0_12px_32px_rgba(24,61,53,0.14)]'
                        : 'bg-white border-[#E2D9C8] hover:border-[#D0A878] shadow-[0_4px_16px_rgba(24,61,53,0.05)]'
                    }`}
                  >
                    <div>
                      <div className="relative aspect-[16/10] w-full bg-[#183D35] border-b border-[#E2D9C8] overflow-hidden resort-photo-frame">
                        {isValidCmsImageSrc(room.photoUrl) ? (
                          <Image
                            src={room.photoUrl}
                            alt={room.name}
                            fill
                            referrerPolicy="no-referrer"
                            sizes="(max-width: 768px) 100vw, 33vw"
                            className="object-cover resort-photo-vivid transition-transform duration-700 group-hover:scale-[1.04]"
                          />
                        ) : (
                          <PropertyPhotoPlaceholder
                            label={room.name}
                            compact
                          />
                        )}
                        {isSelected && (
                          <span className="absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#183D35] border border-[#D0A878]/60 text-[#F7F3EA] text-[11px] font-semibold uppercase tracking-[0.08em] shadow-sm">
                            <Check className="w-3.5 h-3.5 text-[#D0A878]" />
                            Selected
                          </span>
                        )}
                      </div>

                      <div className="p-5">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="font-display font-medium text-[20px] text-[#183D35] leading-snug">
                            {room.name}
                          </h3>
                          <span className="text-[12px] font-semibold text-[#183D35] whitespace-nowrap tabular-nums">
                            {verifiedRate ? room.nightlyPrice : 'Rate on enquiry'}
                          </span>
                        </div>
                        <p className="text-[13px] text-[#30312C]/75 line-clamp-2 mt-1.5 leading-relaxed">
                          {room.shortDescription}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-4 pt-3 border-t border-[#E2D9C8]/80 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-[#30312C]/80">
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-[#D0A878]" />
                        {formatPublicSpec(room.maxGuests, 'Flexible occupancy')}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <BedDouble className="w-3.5 h-3.5 text-[#D0A878]" />
                        {formatPublicSpec(room.bedConfiguration, 'King / Twin bedding')}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Maximize2 className="w-3.5 h-3.5 text-[#D0A878]" />
                        {formatPublicSpec(room.roomSize, 'Spacious layout')}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Booking Form + Direct Assistance Split */}
        <section className="w-full bg-[#EFE9DC] border-y border-[#E2D9C8] py-14 md:py-20 px-6">
          <div className="max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-[1.2fr_0.8fr] gap-10 lg:gap-14 items-start">
            <div
              data-gsap="fade-up"
              className="bg-white border border-[#E2D9C8] rounded-2xl p-7 sm:p-10 shadow-[0_8px_28px_rgba(24,61,53,0.06)]"
            >
              <div className="mb-7 pb-5 border-b border-[#E2D9C8] flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-xl bg-[#183D35] text-[#D0A878] flex items-center justify-center shrink-0">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-display font-medium text-[24px] sm:text-[26px] text-[#183D35] leading-tight">
                    Step 2 · Guest &amp; Stay Details
                  </h2>
                  <p className="text-[13px] text-[#30312C]/75 mt-0.5">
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
                defaultCheckIn={checkInParam}
                defaultCheckOut={checkOutParam}
                defaultGuests={guestsParam}
                variant="modal"
              />
            </div>

            <div data-gsap="stagger-group" className="space-y-6">
              <div
                data-gsap="stagger-item"
                className="bg-white border border-[#E2D9C8] rounded-2xl p-7 sm:p-9 space-y-5 shadow-[0_8px_28px_rgba(24,61,53,0.06)]"
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#183D35]">
                  Direct Sanctuary Privileges
                </p>
                <h2 className="font-display font-medium text-[24px] text-[#183D35] leading-tight">
                  Personal Southern Coast Hospitality
                </h2>
                <ul className="space-y-3.5 text-[14px] text-[#30312C]/80">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#D0A878] shrink-0 mt-1" />
                    <span>
                      Direct communication with our property team for accurate availability and
                      tailored room arrangements.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#D0A878] shrink-0 mt-1" />
                    <span>
                      Assistance with arrival directions, private coastal transfers, and extended
                      stays in Talalla &amp; Beliwatta.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#D0A878] shrink-0 mt-1" />
                    <span>
                      Every submitted reservation enquiry is logged directly with our reservations
                      desk for prompt personal follow-up.
                    </span>
                  </li>
                </ul>
              </div>

              <div
                data-gsap="stagger-item"
                className="bg-[#183D35] text-[#F7F3EA] border border-[#D0A878]/35 rounded-2xl p-7 sm:p-9 space-y-4 shadow-[0_12px_32px_rgba(24,61,53,0.14)]"
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D0A878]">
                  Direct Contact Channels
                </p>
                <h3 className="font-display font-medium text-[22px] text-[#F7F3EA]">
                  {PROPERTY_CONTACT.officialName}
                </h3>
                <p className="text-[14px] text-[#F7F3EA]/80 leading-relaxed">
                  {PROPERTY_CONTACT.locationRegion}
                </p>

                <div className="space-y-3 pt-3 border-t border-white/15 text-[14px] text-[#F7F3EA]">
                  {whatsappHref && (
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 text-[#D0A878] font-semibold hover:text-[#F7F3EA] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" />
                      <span>Chat on WhatsApp ({PROPERTY_CONTACT.whatsappNumber})</span>
                    </a>
                  )}
                  {hasVerifiedTelephone && (
                    <a
                      href={`tel:${PROPERTY_CONTACT.telephone}`}
                      className="flex items-center gap-2.5 text-[#F7F3EA]/85 hover:text-[#D0A878] transition-colors"
                    >
                      <Phone className="w-4 h-4 text-[#D0A878] shrink-0" />
                      <span>{PROPERTY_CONTACT.telephone}</span>
                    </a>
                  )}
                  {hasVerifiedEmail && (
                    <a
                      href={`mailto:${PROPERTY_CONTACT.email}`}
                      className="flex items-center gap-2.5 text-[#F7F3EA]/85 hover:text-[#D0A878] transition-colors"
                    >
                      <Mail className="w-4 h-4 text-[#D0A878] shrink-0" />
                      <span>{PROPERTY_CONTACT.email}</span>
                    </a>
                  )}
                  {!whatsappHref && !hasVerifiedTelephone && !hasVerifiedEmail && (
                    <div className="flex items-start gap-2.5 text-[#F7F3EA]/80 text-[13px] leading-relaxed">
                      <Compass className="w-4 h-4 text-[#D0A878] shrink-0 mt-0.5" />
                      <span>
                        Our reservations team responds directly to all submitted booking enquiries
                        via your preferred email or telephone number.
                      </span>
                    </div>
                  )}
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
    <Suspense fallback={<div className="min-h-screen bg-[#F7F3EA]" />}>
      <BookingPageInner />
    </Suspense>
  );
}
