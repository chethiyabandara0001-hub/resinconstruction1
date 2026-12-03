'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Heart,
  Mail,
  Users,
  BedDouble,
  Maximize2,
  Bath,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  Sparkles,
  Wifi,
  Sun,
} from 'lucide-react';
import {
  AccommodationSlot,
  formatPublicSpec,
  isVerifiedPublicText,
  isVerifiedRoomRate,
} from '@/lib/propertyConfig';
import { PropertyPhotoPlaceholder } from '@/components/PropertyPhotoPlaceholder';
import { useVilla } from '@/components/VillaProvider';
import { isValidCmsImageSrc } from '@/lib/imageUpload';

interface AccommodationCardProps {
  room: AccommodationSlot;
  onSelectRoom?: (room: AccommodationSlot) => void;
  priority?: boolean;
}

export function AccommodationCard({
  room,
  priority = false,
}: AccommodationCardProps) {
  const { siteContent, isSaved, toggleSaved, openInquiryModal } = useVilla();
  const saved = isSaved(room.id);
  const detailHref = `/accommodation/details?room=${encodeURIComponent(room.slug || room.id)}`;

  // Build room carousel image list from room.photoUrl + room.photos + any valid Accommodation/Interiors gallery images in Firestore
  const roomImages = useMemo(() => {
    const list: string[] = [];
    if (isValidCmsImageSrc(room.photoUrl)) {
      list.push(room.photoUrl.trim());
    }
    if (Array.isArray(room.photos)) {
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
  }, [room.photoUrl, room.photos, siteContent.galleryItems]);

  const [slideIndex, setSlideIndex] = useState(0);
  const imageCount = roomImages.length;
  const activeSlide = imageCount > 0 ? slideIndex % imageCount : 0;

  const handlePrevImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (imageCount <= 1) return;
    setSlideIndex((prev) => (prev - 1 + imageCount) % imageCount);
  };

  const handleNextImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (imageCount <= 1) return;
    setSlideIndex((prev) => (prev + 1) % imageCount);
  };

  const verifiedRate = isVerifiedRoomRate(room.nightlyPrice);
  const verifiedAmenities = (room.amenities || []).filter(isVerifiedPublicText);

  return (
    <article className="group bg-white border border-[#D0A878]/35 rounded-2xl overflow-hidden flex flex-col justify-between shadow-[0_8px_28px_rgba(24,61,53,0.06)] hover:border-[#183D35]/60 hover:shadow-[0_14px_38px_rgba(24,61,53,0.11)] transition-all duration-300 h-full">
      <div>
        {/* Large Photographic Frame with Carousel & Save Button */}
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#183D35] border-b border-[#D0A878]/25 resort-photo-frame">
          <Link
            href={detailHref}
            aria-label={`View details for ${room.name}`}
            className="block w-full h-full relative text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D0A878]"
          >
            {imageCount > 0 ? (
              <Image
                src={roomImages[activeSlide]}
                alt={`${room.name}${imageCount > 1 ? ` — Photo ${activeSlide + 1}` : ''}`}
                fill
                priority={priority}
                referrerPolicy="no-referrer"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover resort-photo-vivid transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
            ) : (
              <PropertyPhotoPlaceholder
                label={room.name}
                compact
              />
            )}
            <div
              aria-hidden="true"
              className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/45 to-transparent pointer-events-none"
            />
          </Link>

          {/* Carousel Prev / Next Controls when multiple room images exist */}
          {imageCount > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrevImage}
                aria-label={`Previous photo of ${room.name}`}
                className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-[#183D35]/75 hover:bg-[#183D35] border border-[#D0A878]/40 text-[#F7F3EA] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNextImage}
                aria-label={`Next photo of ${room.name}`}
                className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-full bg-[#183D35]/75 hover:bg-[#183D35] border border-[#D0A878]/40 text-[#F7F3EA] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 flex items-center gap-1.5">
                {roomImages.map((src, idx) => (
                  <button
                    key={`${src}-${idx}`}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setSlideIndex(idx);
                    }}
                    aria-label={`View photo ${idx + 1} of ${room.name}`}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      idx === activeSlide
                        ? 'w-5 bg-[#D0A878]'
                        : 'w-1.5 bg-white/60 hover:bg-white'
                    }`}
                  />
                ))}
              </div>
            </>
          )}

          {/* Verified Rate or Rates on Enquiry Badge */}
          <div className="absolute bottom-3.5 left-4 z-10">
            <span className="inline-flex items-center px-3 py-1 rounded-md bg-[#183D35]/85 backdrop-blur-md border border-[#D0A878]/40 text-[12px] font-semibold tracking-[0.04em] text-[#F7F3EA] tabular-nums">
              {verifiedRate ? room.nightlyPrice : 'Rates upon enquiry'}
            </span>
          </div>

          {/* Circular Save Button */}
          <button
            type="button"
            onClick={() => toggleSaved(room.id)}
            aria-pressed={saved}
            aria-label={saved ? `Remove ${room.name} from shortlist` : `Save ${room.name} to shortlist`}
            className="absolute top-3.5 right-3.5 z-10 w-10 h-10 rounded-full bg-[#F7F3EA]/95 border border-[#D0A878]/45 text-[#183D35] shadow-sm flex items-center justify-center hover:bg-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D0A878]"
          >
            <Heart
              className={`w-5 h-5 stroke-[1.6] transition-colors ${
                saved ? 'fill-[#D0A878] text-[#D0A878]' : 'text-[#183D35]'
              }`}
            />
          </button>
        </div>

        {/* Room Heading, Description, Specifications & Facility Icons */}
        <div className="p-6 sm:p-7 flex flex-col gap-3.5">
          <div>
            <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#D0A878] mb-1">
              Coastal Sanctuary
            </p>
            <Link
              href={detailHref}
              className="font-display font-semibold text-[24px] sm:text-[26px] text-[#183D35] hover:text-[#D0A878] transition-colors leading-tight block"
            >
              {room.name}
            </Link>
          </div>

          <p className="text-[14px] text-[#30312C]/80 leading-[1.7] line-clamp-3">
            {room.shortDescription}
          </p>

          {/* Guest Capacity & Bed Information */}
          <dl className="w-full grid grid-cols-2 gap-x-4 gap-y-2.5 pt-3.5 mt-1 border-t border-[#D0A878]/25 text-[12px] text-[#30312C]/85">
            <div className="flex items-center gap-2">
              <Users className="w-3.5 h-3.5 text-[#183D35] shrink-0" />
              <span className="truncate">
                Guests: {formatPublicSpec(room.maxGuests, 'Couple / Family')}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <BedDouble className="w-3.5 h-3.5 text-[#183D35] shrink-0" />
              <span className="truncate">
                Beds: {formatPublicSpec(room.bedConfiguration, 'Coastal Bedding')}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Maximize2 className="w-3.5 h-3.5 text-[#183D35] shrink-0" />
              <span className="truncate">
                Layout: {formatPublicSpec(room.roomSize, 'Spacious Suite')}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Bath className="w-3.5 h-3.5 text-[#183D35] shrink-0" />
              <span className="truncate">
                Bath: {formatPublicSpec(room.bathroomDetails, 'Private Ensuite')}
              </span>
            </div>
          </dl>

          {/* Facility Icons Strip */}
          <div className="pt-2.5 flex flex-wrap items-center gap-2">
            {verifiedAmenities.length > 0 ? (
              verifiedAmenities.slice(0, 3).map((amenity) => (
                <span
                  key={amenity}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F7F3EA] border border-[#D0A878]/30 text-[11px] font-medium text-[#183D35]"
                >
                  <Sparkles className="w-3 h-3 text-[#D0A878]" />
                  {amenity}
                </span>
              ))
            ) : (
              <>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F7F3EA] border border-[#D0A878]/30 text-[11px] font-medium text-[#183D35]">
                  <Wifi className="w-3 h-3 text-[#D0A878]" />
                  Free Wi-Fi
                </span>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#F7F3EA] border border-[#D0A878]/30 text-[11px] font-medium text-[#183D35]">
                  <Sun className="w-3 h-3 text-[#D0A878]" />
                  Garden &amp; Terrace
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Actions Footer */}
      <div className="px-6 sm:px-7 pb-6 pt-2 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => openInquiryModal(room.name)}
          aria-label={`Send booking enquiry for ${room.name}`}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#183D35] hover:bg-[#102A24] text-[#F7F3EA] text-[12px] font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer whitespace-nowrap shadow-[0_4px_14px_rgba(24,61,53,0.18)]"
        >
          <Mail className="w-3.5 h-3.5 text-[#D0A878] stroke-[1.8]" />
          Booking Enquiry
        </button>

        <Link
          href={detailHref}
          className="inline-flex items-center gap-1 text-[12px] font-semibold tracking-[0.08em] uppercase text-[#183D35] hover:text-[#D0A878] transition-colors cursor-pointer whitespace-nowrap"
        >
          <span>Room Details</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </article>
  );
}
