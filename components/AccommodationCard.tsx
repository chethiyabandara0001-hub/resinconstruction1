'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, Mail, Users, BedDouble, Maximize2, Bath } from 'lucide-react';
import { AccommodationSlot } from '@/lib/propertyConfig';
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
  const { isSaved, toggleSaved, openInquiryModal } = useVilla();
  const saved = isSaved(room.id);
  const detailHref = `/accommodation/details?room=${encodeURIComponent(room.slug || room.id)}`;

  return (
    <article className="group bg-white border border-[#D5EAE0] rounded-xl overflow-hidden flex flex-col justify-between shadow-[0_2px_10px_rgba(20,51,42,0.05)] hover:border-[#178563]/50 transition-colors h-full">
      <div>
        {/* Image Frame with Save Button */}
        <div className="relative aspect-[3/2] w-full overflow-hidden bg-[#EDF6F2] border-b border-[#D5EAE0] resort-photo-frame">
          <Link
            href={detailHref}
            aria-label={`View details for ${room.name}`}
            className="block w-full h-full relative text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#178563]"
          >
            {isValidCmsImageSrc(room.photoUrl) ? (
              <Image
                src={room.photoUrl}
                alt={room.name}
                fill
                priority={priority}
                referrerPolicy="no-referrer"
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover resort-photo-vivid transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            ) : (
              <PropertyPhotoPlaceholder
                label={room.photoSlotLabel}
                replaceHint={room.photoReplaceHint}
                compact
              />
            )}
          </Link>

          {/* Circular White Save Button */}
          <button
            type="button"
            onClick={() => toggleSaved(room.id)}
            aria-pressed={saved}
            aria-label={saved ? `Remove ${room.name} from shortlist` : `Save ${room.name} to shortlist`}
            className="absolute top-3.5 right-3.5 z-10 w-10 h-10 rounded-full bg-white border border-[#D5EAE0] text-[#14332A] shadow-sm flex items-center justify-center hover:border-[#178563] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#178563]"
          >
            <Heart
              className={`w-5 h-5 stroke-[1.6] transition-colors ${
                saved ? 'fill-[#178563] text-[#178563]' : 'text-[#415F55]'
              }`}
            />
          </button>
        </div>

        {/* Room Heading & Specs */}
        <div className="p-6 flex flex-col gap-3">
          <div className="flex items-baseline justify-between gap-2">
            <Link
              href={detailHref}
              className="font-display font-semibold text-[19px] text-[#14332A] hover:text-[#178563] transition-colors leading-snug"
            >
              {room.name}
            </Link>
            <span className="text-[13px] font-semibold text-[#178563] whitespace-nowrap shrink-0 tabular-nums">
              {room.nightlyPrice}
            </span>
          </div>

          <p className="text-[14px] text-[#415F55] leading-relaxed">
            {room.shortDescription}
          </p>

          <dl className="w-full grid grid-cols-2 gap-x-4 gap-y-2.5 pt-3 mt-1 border-t border-[#D5EAE0] text-[12px] text-[#415F55]">
            <div className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#178563] shrink-0" />
              <span className="truncate">Guests: {room.maxGuests}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <BedDouble className="w-3.5 h-3.5 text-[#178563] shrink-0" />
              <span className="truncate">Beds: {room.bedConfiguration}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Maximize2 className="w-3.5 h-3.5 text-[#178563] shrink-0" />
              <span className="truncate">Size: {room.roomSize}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Bath className="w-3.5 h-3.5 text-[#178563] shrink-0" />
              <span className="truncate">Bath: {room.bathroomDetails}</span>
            </div>
          </dl>
        </div>
      </div>

      {/* Actions Footer */}
      <div className="px-6 pb-6 pt-2 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => openInquiryModal(room.name)}
          aria-label={`Send booking enquiry for ${room.name}`}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#178563] hover:bg-[#116B4F] text-white text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap shadow-[0_3px_10px_rgba(23,133,99,0.2)]"
        >
          <Mail className="w-4 h-4 stroke-[1.7]" />
          Booking Enquiry
        </button>

        <Link
          href={detailHref}
          className="text-[13px] font-semibold text-[#178563] hover:text-[#116B4F] transition-colors cursor-pointer whitespace-nowrap"
        >
          View Details
        </Link>
      </div>
    </article>
  );
}
