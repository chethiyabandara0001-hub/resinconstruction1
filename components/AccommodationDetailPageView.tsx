'use client';

import React, { Suspense } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  Heart,
  Mail,
  Users,
  BedDouble,
  Maximize2,
  Bath,
  Check,
  Calendar,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { PropertyPhotoPlaceholder } from '@/components/PropertyPhotoPlaceholder';
import { useVilla } from '@/components/VillaProvider';
import { isValidCmsImageSrc } from '@/lib/imageUpload';

interface AccommodationDetailPageViewProps {
  slug?: string;
}

function AccommodationDetailContent({
  slug,
}: AccommodationDetailPageViewProps) {
  const searchParams = useSearchParams();
  const { siteContent, isSaved, toggleSaved, openInquiryModal } = useVilla();
  const PROPERTY_BRAND = siteContent.brand;
  const queryRoom = searchParams.get('room');
  const rawIdentifier =
    queryRoom || (slug && slug !== 'details' ? slug : '') || '';
  const decodedSlug = decodeURIComponent(rawIdentifier);

  const room =
    siteContent.accommodations.find(
      (item) =>
        item.slug === decodedSlug ||
        item.id === decodedSlug ||
        item.name === decodedSlug
    ) ?? siteContent.accommodations[0];

  const saved = room ? isSaved(room.id) : false;

  return (
    <div className="min-h-screen bg-[#FFFEFA] text-[#14332A] flex flex-col">
      <Navbar variant="solid" />

      <main className="flex-1">
        <section className="max-w-[1220px] mx-auto px-6 pt-12 pb-16 md:pt-16 md:pb-24">
          <Link
            href="/accommodation"
            className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#178563] hover:text-[#116B4F] transition-colors mb-6"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to All Accommodation
          </Link>

          {!room ? (
            <div className="bg-white border border-[#D5EAE0] rounded-2xl p-10 text-center space-y-4">
              <h1 className="font-display font-semibold text-[26px] text-[#14332A]">
                Accommodation Option Not Found
              </h1>
              <p className="text-[15px] text-[#415F55]">
                Explore our available accommodation options or send us a direct availability enquiry.
              </p>
              <div className="pt-2">
                <Link
                  href="/accommodation"
                  className="inline-flex items-center justify-center bg-[#178563] hover:bg-[#116B4F] text-white text-[14px] font-medium px-6 py-2.5 rounded-lg transition-colors"
                >
                  View All Accommodation
                </Link>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-[#D5EAE0] rounded-2xl overflow-hidden shadow-[0_8px_30px_rgba(20,51,42,0.06)]">
              <div className="grid grid-cols-1 lg:grid-cols-2">
                {/* Room Photograph Synced from Firestore */}
                <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[480px] bg-[#EDF6F2] border-b lg:border-b-0 lg:border-r border-[#D5EAE0] resort-photo-frame">
                  {isValidCmsImageSrc(room.photoUrl) ? (
                    <Image
                      src={room.photoUrl}
                      alt={room.name}
                      fill
                      priority
                      referrerPolicy="no-referrer"
                      sizes="(max-width: 1024px) 100vw, 600px"
                      className="object-cover resort-photo-vivid"
                    />
                  ) : (
                    <PropertyPhotoPlaceholder
                      label={room.photoSlotLabel}
                      replaceHint={room.photoReplaceHint}
                    />
                  )}
                </div>

                {/* Room Specifications & Actions */}
                <div className="p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
                  <div>
                    <p className="text-[12px] font-semibold text-[#178563] uppercase tracking-[0.06em]">
                      {PROPERTY_BRAND.name} · Guest Accommodation
                    </p>
                    <h1 className="font-display font-semibold text-[30px] sm:text-[36px] leading-tight text-[#14332A] mt-1.5">
                      {room.name}
                    </h1>
                    <p className="text-[18px] font-semibold text-[#178563] mt-1.5">
                      {room.nightlyPrice}
                    </p>

                    <div className="mt-6 py-5 border-y border-[#D5EAE0] grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-[14px] text-[#415F55]">
                      <span className="inline-flex items-center gap-2.5">
                        <Users className="w-4 h-4 text-[#178563] shrink-0" />
                        <span>Max Guests: {room.maxGuests}</span>
                      </span>
                      <span className="inline-flex items-center gap-2.5">
                        <BedDouble className="w-4 h-4 text-[#178563] shrink-0" />
                        <span>Beds: {room.bedConfiguration}</span>
                      </span>
                      <span className="inline-flex items-center gap-2.5">
                        <Maximize2 className="w-4 h-4 text-[#178563] shrink-0" />
                        <span>Room Size: {room.roomSize}</span>
                      </span>
                      <span className="inline-flex items-center gap-2.5">
                        <Bath className="w-4 h-4 text-[#178563] shrink-0" />
                        <span>Bathroom: {room.bathroomDetails}</span>
                      </span>
                    </div>

                    <p className="text-[15px] text-[#415F55] leading-[1.75] mt-6">
                      {room.shortDescription}
                    </p>

                    <div className="mt-6">
                      <h2 className="text-[13px] font-semibold text-[#14332A] uppercase tracking-[0.04em] mb-3">
                        Available Amenities
                      </h2>
                      <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {room.amenities.map((amenity) => (
                          <li
                            key={amenity}
                            className="flex items-center gap-2.5 text-[14px] text-[#415F55]"
                          >
                            <Check className="w-4 h-4 text-[#178563] shrink-0" />
                            <span>{amenity}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3.5 pt-2">
                    <button
                      type="button"
                      onClick={() => openInquiryModal(room.name)}
                      className="flex-1 inline-flex items-center justify-center gap-2 bg-[#178563] hover:bg-[#116B4F] text-white text-[15px] font-medium px-6 py-3 rounded-xl transition-colors whitespace-nowrap cursor-pointer shadow-[0_4px_14px_rgba(23,133,99,0.24)]"
                    >
                      <Mail className="w-4 h-4" />
                      Booking Enquiry for This Room
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleSaved(room.id)}
                      aria-pressed={saved}
                      className={`inline-flex items-center justify-center gap-2 text-[14px] font-medium px-5 py-3 rounded-xl border transition-colors whitespace-nowrap cursor-pointer ${
                        saved
                          ? 'border-[#178563] bg-[#E0F4EC] text-[#14332A]'
                          : 'border-[#D5EAE0] bg-white text-[#14332A] hover:border-[#178563]'
                      }`}
                    >
                      <Heart
                        className={`w-4 h-4 ${saved ? 'fill-[#178563] text-[#178563]' : ''}`}
                      />
                      {saved ? 'Saved to Shortlist' : 'Save to Shortlist'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Direct Booking Banner */}
          <div className="mt-12 bg-[#EDF6F2] border border-[#D5EAE0] rounded-2xl p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <p className="text-[13px] font-semibold text-[#178563] mb-1">
                Plan Your Stay
              </p>
              <h2 className="font-display font-semibold text-[22px] sm:text-[26px] text-[#14332A]">
                {PROPERTY_BRAND.reservationsSection.heading}
              </h2>
              <p className="text-[14px] text-[#415F55] mt-1 max-w-[560px]">
                {PROPERTY_BRAND.reservationsSection.description}
              </p>
            </div>
            <Link
              href={room ? `/booking?room=${encodeURIComponent(room.name)}` : '/booking'}
              className="inline-flex items-center gap-2 bg-[#178563] hover:bg-[#116B4F] text-white text-[14px] font-medium px-6 py-3 rounded-xl transition-colors whitespace-nowrap shrink-0 shadow-[0_4px_14px_rgba(23,133,99,0.24)]"
            >
              <Calendar className="w-4 h-4" />
              Check Availability
            </Link>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

export function AccommodationDetailPageView(
  props: AccommodationDetailPageViewProps
) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FFFEFA]" />}>
      <AccommodationDetailContent {...props} />
    </Suspense>
  );
}

