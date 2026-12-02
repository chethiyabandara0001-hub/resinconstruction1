'use client';

import React, { useEffect } from 'react';
import Image from 'next/image';
import {
  X,
  Heart,
  Mail,
  Users,
  BedDouble,
  Maximize2,
  Bath,
  Check,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { AccommodationSlot, PROPERTY_BRAND } from '@/lib/propertyConfig';
import { PropertyPhotoPlaceholder } from '@/components/PropertyPhotoPlaceholder';
import { useVilla } from '@/components/VillaProvider';
import { isValidCmsImageSrc } from '@/lib/imageUpload';

interface AccommodationDetailModalProps {
  room: AccommodationSlot | null;
  onClose: () => void;
}

export function AccommodationDetailModal({
  room,
  onClose,
}: AccommodationDetailModalProps) {
  const { isSaved, toggleSaved, openInquiryModal } = useVilla();

  useEffect(() => {
    if (!room) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [room, onClose]);

  const saved = room ? isSaved(room.id) : false;

  return (
    <AnimatePresence>
      {room && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-labelledby="room-detail-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-[#0E2E26]/45 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[900px] bg-white border border-[#D5EAE0] rounded-2xl text-[#14332A] overflow-hidden shadow-2xl my-8"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close accommodation details"
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-lg bg-white/95 border border-[#D5EAE0] text-[#415F55] hover:text-[#14332A] hover:bg-[#EDF6F2] inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2">
              {/* Photo or Replaceable Slot */}
              <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[440px] bg-[#EDF6F2] border-b md:border-b-0 md:border-r border-[#D5EAE0] resort-photo-frame">
                {isValidCmsImageSrc(room.photoUrl) ? (
                  <Image
                    src={room.photoUrl}
                    alt={room.name}
                    fill
                    referrerPolicy="no-referrer"
                    sizes="(max-width: 768px) 100vw, 450px"
                    className="object-cover resort-photo-vivid"
                  />
                ) : (
                  <PropertyPhotoPlaceholder
                    label={room.photoSlotLabel}
                    replaceHint={room.photoReplaceHint}
                  />
                )}
              </div>

              {/* Room Specifications */}
              <div className="p-7 sm:p-9 flex flex-col justify-between gap-6">
                <div>
                  <p className="text-[12px] font-semibold text-[#178563]">
                    {PROPERTY_BRAND.name}
                  </p>
                  <h2
                    id="room-detail-title"
                    className="font-display font-semibold text-[26px] sm:text-[30px] leading-tight text-[#14332A] mt-1"
                  >
                    {room.name}
                  </h2>
                  <p className="text-[16px] font-semibold text-[#178563] mt-1">
                    {room.nightlyPrice}
                  </p>

                  <div className="mt-5 py-4 border-y border-[#D5EAE0] grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px] text-[#415F55]">
                    <span className="inline-flex items-center gap-2">
                      <Users className="w-4 h-4 text-[#178563] shrink-0" />
                      <span>Max Guests: {room.maxGuests}</span>
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <BedDouble className="w-4 h-4 text-[#178563] shrink-0" />
                      <span>Beds: {room.bedConfiguration}</span>
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <Maximize2 className="w-4 h-4 text-[#178563] shrink-0" />
                      <span>Room Size: {room.roomSize}</span>
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <Bath className="w-4 h-4 text-[#178563] shrink-0" />
                      <span>Bathroom: {room.bathroomDetails}</span>
                    </span>
                  </div>

                  <p className="text-[14px] text-[#415F55] leading-relaxed mt-5">
                    {room.shortDescription}
                  </p>

                  <div className="mt-5">
                    <p className="text-[12px] font-semibold text-[#14332A] mb-2">
                      Available Amenities
                    </p>
                    <ul className="space-y-1.5">
                      {room.amenities.map((amenity) => (
                        <li
                          key={amenity}
                          className="flex items-center gap-2.5 text-[13px] text-[#415F55]"
                        >
                          <Check className="w-3.5 h-3.5 text-[#178563] shrink-0" />
                          <span>{amenity}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      openInquiryModal(room.name);
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-2 bg-[#178563] hover:bg-[#116B4F] text-white text-[14px] font-medium px-6 py-2.5 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <Mail className="w-4 h-4" />
                    Booking Enquiry
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleSaved(room.id)}
                    aria-pressed={saved}
                    className={`inline-flex items-center justify-center gap-2 text-[14px] font-medium px-5 py-2.5 rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                      saved
                        ? 'border-[#178563] bg-[#E0F4EC] text-[#14332A]'
                        : 'border-[#D5EAE0] bg-white text-[#14332A] hover:border-[#178563]'
                    }`}
                  >
                    <Heart
                      className={`w-4 h-4 ${saved ? 'fill-[#178563] text-[#178563]' : ''}`}
                    />
                    {saved ? 'Saved' : 'Save'}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
