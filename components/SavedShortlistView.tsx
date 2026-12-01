'use client';

import React, { useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, MapPin, ExternalLink } from 'lucide-react';
import { AccommodationSlot } from '@/lib/propertyConfig';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { AccommodationCard } from '@/components/AccommodationCard';
import { AccommodationDetailModal } from '@/components/AccommodationDetailModal';
import { useVilla } from '@/components/VillaProvider';
import { useGsapReveal } from '@/lib/gsap';

export function SavedShortlistView() {
  const { siteContent, savedIds, toggleSaved } = useVilla();
  const ACCOMMODATIONS = siteContent.accommodations;
  const EXPERIENCES = siteContent.experiences;
  const PROPERTY_BRAND = siteContent.brand;
  const [selectedRoom, setSelectedRoom] = useState<AccommodationSlot | null>(null);
  const pageRef = useRef<HTMLDivElement | null>(null);
  useGsapReveal(pageRef, savedIds.length);

  const savedRooms = ACCOMMODATIONS.filter((room) => savedIds.includes(room.id));
  const savedDestinations = EXPERIENCES.filter((dest) => savedIds.includes(dest.id));
  const hasItems = savedRooms.length > 0 || savedDestinations.length > 0;

  return (
    <div ref={pageRef} className="min-h-screen bg-[#FAFAF7] text-[#26352E] flex flex-col">
      <Navbar variant="solid" />

      <main className="flex-1">
        <section className="max-w-[1220px] mx-auto px-6 pt-14 pb-12 md:pt-20 md:pb-14">
          <p
            data-gsap="hero-item"
            className="text-[13px] font-medium text-[#52745C] tracking-[0.04em] mb-2"
          >
            Your Trip Shortlist
          </p>
          <h1
            data-gsap="hero-item"
            className="font-display font-semibold text-[34px] sm:text-[42px] leading-[1.14] tracking-[-0.02em] text-[#26352E]"
          >
            Saved for Your Stay
          </h1>
          <p
            data-gsap="hero-item"
            className="text-[15px] text-[#5A655E] leading-[1.75] mt-3.5 max-w-[580px]"
          >
            Keep track of preferred accommodation options and Southern Coast places to visit while
            planning your stay at {PROPERTY_BRAND.name}.
          </p>
        </section>

        <section className="w-full bg-[#F1F3EE] border-y border-[#E6E9E2] py-16 md:py-24 px-6 min-h-[420px]">
          <div className="max-w-[1220px] mx-auto space-y-16">
            {!hasItems ? (
              <div className="py-16 text-center flex flex-col items-center gap-4 bg-white border border-[#E6E9E2] rounded-2xl px-6 shadow-[0_2px_10px_rgba(38,53,46,0.04)]">
                <div className="w-12 h-12 rounded-full bg-[#F1F3EE] text-[#52745C] flex items-center justify-center">
                  <Heart className="w-6 h-6 stroke-[1.6]" />
                </div>
                <h2 className="font-display font-semibold text-[24px] text-[#26352E]">
                  Your shortlist is currently empty
                </h2>
                <p className="text-[15px] text-[#5A655E] max-w-[460px] leading-relaxed">
                  Tap the heart button on any accommodation option or nearby southern coast
                  destination to save it here for quick reference.
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-3.5">
                  <Link
                    href="/accommodation"
                    className="bg-[#52745C] hover:bg-[#43614C] text-white text-[14px] font-medium px-6 py-2.5 rounded-lg transition-colors"
                  >
                    Explore Accommodation
                  </Link>
                  <Link
                    href="/experiences"
                    className="bg-white border border-[#E6E9E2] hover:border-[#52745C] text-[#26352E] text-[14px] font-medium px-6 py-2.5 rounded-lg transition-colors"
                  >
                    Explore Nearby Beaches
                  </Link>
                </div>
              </div>
            ) : (
              <>
                {savedRooms.length > 0 && (
                  <div>
                    <h2 className="font-display font-semibold text-[24px] text-[#26352E] mb-6">
                      Saved Accommodation ({savedRooms.length})
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                      {savedRooms.map((room) => (
                        <AccommodationCard
                          key={room.id}
                          room={room}
                          onSelectRoom={setSelectedRoom}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {savedDestinations.length > 0 && (
                  <div>
                    <h2 className="font-display font-semibold text-[24px] text-[#26352E] mb-6">
                      Saved Coastal Destinations ({savedDestinations.length})
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {savedDestinations.map((dest) => (
                        <article
                          key={dest.id}
                          className="group bg-white border border-[#E6E9E2] rounded-xl overflow-hidden flex flex-col shadow-[0_2px_8px_rgba(38,53,46,0.04)]"
                        >
                          <div className="relative aspect-[3/2] w-full overflow-hidden bg-[#F1F3EE]">
                            <Image
                              src={dest.image}
                              alt={dest.alt}
                              fill
                              sizes="(max-width: 768px) 100vw, 50vw"
                              className="object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => toggleSaved(dest.id)}
                              aria-label={`Remove ${dest.name} from shortlist`}
                              className="absolute top-3.5 right-3.5 z-10 w-10 h-10 rounded-full bg-white border border-[#E6E9E2] text-[#26352E] shadow-sm flex items-center justify-center hover:border-[#52745C] transition-colors cursor-pointer"
                            >
                              <Heart className="w-5 h-5 stroke-[1.6] fill-[#52745C] text-[#52745C]" />
                            </button>
                          </div>
                          <div className="p-6 flex flex-col gap-2">
                            <p className="text-[12px] font-medium text-[#52745C] flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5" />
                              {dest.regionLabel}
                            </p>
                            <h3 className="font-display font-semibold text-[21px] text-[#26352E]">
                              {dest.name}
                            </h3>
                            <p className="text-[14px] text-[#5A655E] leading-relaxed">
                              {dest.description}
                            </p>
                            <a
                              href={dest.mapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#52745C] hover:text-[#26352E] transition-colors w-fit pt-1"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                              View on Google Maps
                            </a>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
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
