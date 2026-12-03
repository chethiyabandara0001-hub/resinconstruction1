'use client';

import React, { Suspense, useMemo, useState } from 'react';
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
  ChevronLeft,
  ChevronRight,
  Wifi,
  Car,
  Trees,
  Sun,
  Bell,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { PropertyPhotoPlaceholder } from '@/components/PropertyPhotoPlaceholder';
import { AccommodationCard } from '@/components/AccommodationCard';
import { useVilla } from '@/components/VillaProvider';
import { isValidCmsImageSrc } from '@/lib/imageUpload';
import {
  formatPublicSpec,
  isVerifiedPublicText,
  isVerifiedRoomRate,
} from '@/lib/propertyConfig';

const FACILITY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'free-wifi': Wifi,
  'private-parking': Car,
  garden: Trees,
  'outdoor-terrace': Sun,
  'room-service': Bell,
  'family-accommodation': Users,
};

interface AccommodationDetailPageViewProps {
  slug?: string;
}

function AccommodationDetailContent({
  slug,
}: AccommodationDetailPageViewProps) {
  const searchParams = useSearchParams();
  const { siteContent, isSaved, toggleSaved, openInquiryModal } = useVilla();
  const PROPERTY_BRAND = siteContent.brand;
  const FACILITIES = siteContent.facilities;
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

  // Build room carousel images from room.photoUrl + room.photos + valid Accommodation/Interiors gallery images
  const roomImages = useMemo(() => {
    const list: string[] = [];
    if (room && isValidCmsImageSrc(room.photoUrl)) {
      list.push(room.photoUrl.trim());
    }
    if (room && Array.isArray(room.photos)) {
      for (const photo of room.photos) {
        if (isValidCmsImageSrc(photo)) {
          const trimmed = photo.trim();
          if (!list.includes(trimmed)) {
            list.push(trimmed);
          }
        }
      }
    }
    for (const item of siteContent.galleryItems) {
      if (
        (item.category === 'Accommodation' || item.category === 'Interiors') &&
        isValidCmsImageSrc(item.image)
      ) {
        const trimmed = item.image.trim();
        if (!list.includes(trimmed)) {
          list.push(trimmed);
        }
      }
    }
    return list;
  }, [room, siteContent.galleryItems]);

  const [activeSlide, setActiveSlide] = useState(0);
  const imageCount = roomImages.length;
  const safeSlide = imageCount > 0 ? activeSlide % imageCount : 0;

  const verifiedRate = room ? isVerifiedRoomRate(room.nightlyPrice) : false;
  const verifiedAmenities = room
    ? (room.amenities || []).filter(isVerifiedPublicText)
    : [];
  const otherRooms = siteContent.accommodations.filter(
    (item) => item.id !== room?.id
  );

  return (
    <div className="min-h-screen bg-[#F7F3EA] text-[#30312C] flex flex-col">
      <Navbar variant="solid" />

      <main className="flex-1">
        <section className="max-w-[1260px] mx-auto px-6 pt-12 pb-16 md:pt-16 md:pb-24">
          <Link
            href="/accommodation"
            className="inline-flex items-center gap-2 text-[12px] font-semibold tracking-[0.12em] uppercase text-[#183D35] hover:text-[#D0A878] transition-colors mb-7"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to All Accommodation
          </Link>

          {!room ? (
            <div className="bg-white border border-[#D0A878]/35 rounded-2xl p-10 text-center space-y-4">
              <h1 className="font-display font-semibold text-[30px] text-[#183D35]">
                Accommodation Option Not Found
              </h1>
              <p className="text-[15px] text-[#30312C]/80">
                Explore our available accommodation options or send us a direct availability enquiry.
              </p>
              <div className="pt-2">
                <Link
                  href="/accommodation"
                  className="inline-flex items-center justify-center bg-[#183D35] hover:bg-[#102A24] text-[#F7F3EA] text-[12px] font-semibold tracking-[0.1em] uppercase px-6 py-3 rounded-lg transition-colors"
                >
                  View All Accommodation
                </Link>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-[#D0A878]/35 rounded-2xl overflow-hidden shadow-[0_14px_42px_rgba(24,61,53,0.08)]">
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Room Photograph Carousel Synced from Firestore (7 cols) */}
                <div className="lg:col-span-7 flex flex-col bg-[#183D35] border-b lg:border-b-0 lg:border-r border-[#D0A878]/30">
                  <div className="relative aspect-[4/3] lg:aspect-auto lg:flex-1 lg:min-h-[480px] overflow-hidden resort-photo-frame">
                    {imageCount > 0 ? (
                      <Image
                        src={roomImages[safeSlide]}
                        alt={`${room.name}${imageCount > 1 ? ` — Photo ${safeSlide + 1}` : ''}`}
                        fill
                        priority
                        referrerPolicy="no-referrer"
                        sizes="(max-width: 1024px) 100vw, 720px"
                        className="object-cover resort-photo-vivid"
                      />
                    ) : (
                      <PropertyPhotoPlaceholder label={room.name} />
                    )}

                    {imageCount > 1 && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveSlide((prev) => (prev - 1 + imageCount) % imageCount)
                          }
                          aria-label="Previous room photograph"
                          className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-[#183D35]/80 hover:bg-[#183D35] border border-[#D0A878]/45 text-[#F7F3EA] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setActiveSlide((prev) => (prev + 1) % imageCount)
                          }
                          aria-label="Next room photograph"
                          className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-[#183D35]/80 hover:bg-[#183D35] border border-[#D0A878]/45 text-[#F7F3EA] flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </>
                    )}
                  </div>

                  {/* Thumbnail Strip when multiple images exist */}
                  {imageCount > 1 && (
                    <div className="p-3.5 bg-[#122E28] border-t border-[#D0A878]/25 flex items-center gap-2.5 overflow-x-auto">
                      {roomImages.map((src, idx) => (
                        <button
                          key={`${src}-${idx}`}
                          type="button"
                          onClick={() => setActiveSlide(idx)}
                          aria-label={`Select room photograph ${idx + 1}`}
                          className={`relative w-20 h-14 rounded-lg overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                            idx === safeSlide
                              ? 'border-[#D0A878] opacity-100'
                              : 'border-transparent opacity-60 hover:opacity-90'
                          }`}
                        >
                          <Image
                            src={src}
                            alt={`${room.name} thumbnail ${idx + 1}`}
                            fill
                            referrerPolicy="no-referrer"
                            sizes="80px"
                            className="object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Room Specifications & Actions (5 cols) */}
                <div className="lg:col-span-5 p-7 sm:p-10 lg:p-11 flex flex-col justify-between gap-8">
                  <div>
                    <p className="text-[11px] font-semibold text-[#D0A878] uppercase tracking-[0.2em]">
                      {PROPERTY_BRAND.name} · Coastal Sanctuary
                    </p>
                    <h1 className="font-display font-semibold text-[34px] sm:text-[42px] leading-[1.1] text-[#183D35] mt-2">
                      {room.name}
                    </h1>
                    <div className="mt-3">
                      <span className="inline-flex items-center px-3.5 py-1.5 rounded-md bg-[#F7F3EA] border border-[#D0A878]/40 text-[13px] font-semibold text-[#183D35] tabular-nums">
                        {verifiedRate ? room.nightlyPrice : 'Rates confirmed upon enquiry'}
                      </span>
                    </div>

                    <div className="mt-6 py-5 border-y border-[#D0A878]/30 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-[13px] text-[#30312C]/85">
                      <span className="inline-flex items-center gap-2.5">
                        <Users className="w-4 h-4 text-[#183D35] shrink-0" />
                        <span>
                          Guests: {formatPublicSpec(room.maxGuests, 'Couple / Family')}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-2.5">
                        <BedDouble className="w-4 h-4 text-[#183D35] shrink-0" />
                        <span>
                          Beds: {formatPublicSpec(room.bedConfiguration, 'Coastal Bedding')}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-2.5">
                        <Maximize2 className="w-4 h-4 text-[#183D35] shrink-0" />
                        <span>
                          Layout: {formatPublicSpec(room.roomSize, 'Spacious Suite')}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-2.5">
                        <Bath className="w-4 h-4 text-[#183D35] shrink-0" />
                        <span>
                          Bathroom: {formatPublicSpec(room.bathroomDetails, 'Private Ensuite')}
                        </span>
                      </span>
                    </div>

                    <p className="text-[15px] text-[#30312C]/85 leading-[1.8] mt-6">
                      {room.shortDescription}
                    </p>

                    <div className="mt-7">
                      <h2 className="text-[11px] font-semibold text-[#183D35] uppercase tracking-[0.18em] mb-3.5">
                        Suite &amp; Resort Facilities
                      </h2>
                      {verifiedAmenities.length > 0 ? (
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {verifiedAmenities.map((amenity) => (
                            <li
                              key={amenity}
                              className="flex items-center gap-2.5 text-[13px] text-[#30312C]/85"
                            >
                              <Check className="w-4 h-4 text-[#D0A878] shrink-0" />
                              <span>{amenity}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {FACILITIES.slice(0, 6).map((facility) => {
                            const Icon = FACILITY_ICONS[facility.id] ?? Sun;
                            return (
                              <li
                                key={facility.id}
                                className="flex items-center gap-2.5 text-[13px] text-[#30312C]/85"
                              >
                                <Icon className="w-4 h-4 text-[#D0A878] shrink-0" />
                                <span>{facility.name}</span>
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3.5 pt-2">
                    <button
                      type="button"
                      onClick={() => openInquiryModal(room.name)}
                      className="flex-1 inline-flex items-center justify-center gap-2 bg-[#183D35] hover:bg-[#102A24] text-[#F7F3EA] text-[12px] font-semibold tracking-[0.1em] uppercase px-6 py-3.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer shadow-[0_6px_18px_rgba(24,61,53,0.2)]"
                    >
                      <Mail className="w-4 h-4 text-[#D0A878]" />
                      Booking Enquiry
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleSaved(room.id)}
                      aria-pressed={saved}
                      className={`inline-flex items-center justify-center gap-2 text-[12px] font-semibold tracking-[0.08em] uppercase px-5 py-3.5 rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                        saved
                          ? 'border-[#183D35] bg-[#F7F3EA] text-[#183D35]'
                          : 'border-[#D0A878]/45 bg-white text-[#183D35] hover:border-[#183D35]'
                      }`}
                    >
                      <Heart
                        className={`w-4 h-4 ${saved ? 'fill-[#D0A878] text-[#D0A878]' : ''}`}
                      />
                      {saved ? 'Saved' : 'Save Room'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Other Rooms Showcase */}
          {otherRooms.length > 0 && (
            <div className="mt-16 pt-14 border-t border-[#D0A878]/30">
              <div className="mb-8">
                <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#D0A878] mb-1">
                  More Coastal Suites
                </p>
                <h2 className="font-display font-semibold text-[30px] text-[#183D35]">
                  Explore Other Accommodation Options
                </h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {otherRooms.map((other) => (
                  <AccommodationCard key={other.id} room={other} />
                ))}
              </div>
            </div>
          )}

          {/* Direct Booking Banner */}
          <div className="mt-14 bg-[#183D35] text-[#F7F3EA] border border-[#D0A878]/35 rounded-2xl p-8 sm:p-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#D0A878] mb-1.5">
                Plan Your Stay
              </p>
              <h2 className="font-display font-semibold text-[28px] sm:text-[32px] text-white">
                {PROPERTY_BRAND.reservationsSection.heading}
              </h2>
              <p className="text-[14px] text-[#F7F3EA]/80 mt-1.5 max-w-[560px]">
                {PROPERTY_BRAND.reservationsSection.description}
              </p>
            </div>
            <Link
              href={room ? `/booking?room=${encodeURIComponent(room.name)}` : '/booking'}
              className="inline-flex items-center gap-2 bg-[#D0A878] hover:bg-[#C29660] text-[#183D35] text-[12px] font-semibold tracking-[0.1em] uppercase px-7 py-3.5 rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-[0_6px_18px_rgba(0,0,0,0.2)]"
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
    <Suspense fallback={<div className="min-h-screen bg-[#F7F3EA]" />}>
      <AccommodationDetailContent {...props} />
    </Suspense>
  );
}

