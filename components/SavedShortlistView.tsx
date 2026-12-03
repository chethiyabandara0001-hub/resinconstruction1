'use client';

import React, { useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Heart, MapPin, ExternalLink } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { AccommodationCard } from '@/components/AccommodationCard';
import { useVilla } from '@/components/VillaProvider';
import { useGsapReveal } from '@/lib/gsap';
import { isValidCmsImageSrc } from '@/lib/imageUpload';
import { PropertyPhotoPlaceholder } from '@/components/PropertyPhotoPlaceholder';

export function SavedShortlistView() {
  const { siteContent, savedIds, toggleSaved } = useVilla();
  const ACCOMMODATIONS = siteContent.accommodations;
  const EXPERIENCES = siteContent.experiences;
  const PROPERTY_BRAND = siteContent.brand;
  const pageRef = useRef<HTMLDivElement | null>(null);
  useGsapReveal(pageRef, savedIds.length);

  const savedRooms = ACCOMMODATIONS.filter((room) => savedIds.includes(room.id));
  const savedDestinations = EXPERIENCES.filter((dest) => savedIds.includes(dest.id));
  const hasItems = savedRooms.length > 0 || savedDestinations.length > 0;

  return (
    <div ref={pageRef} className="min-h-screen bg-[#F7F3EA] text-[#30312C] flex flex-col">
      <Navbar variant="solid" />

      <main className="flex-1">
        <section className="max-w-[1320px] mx-auto px-6 pt-16 pb-14 md:pt-22 md:pb-16">
          <p
            data-gsap="hero-item"
            className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#183D35] mb-3 flex items-center gap-2.5"
          >
            <span className="inline-block w-7 h-[1px] bg-[#D0A878]" />
            Your Trip Shortlist
          </p>
          <h1
            data-gsap="hero-item"
            className="font-display font-medium text-[36px] sm:text-[46px] md:text-[52px] leading-[1.1] tracking-[-0.015em] text-[#183D35]"
          >
            Saved for Your Stay
          </h1>
          <p
            data-gsap="hero-item"
            className="text-[15px] text-[#30312C]/80 leading-[1.8] mt-3.5 max-w-[600px]"
          >
            Keep track of preferred accommodation options and Southern Coast places to visit while
            planning your stay at {PROPERTY_BRAND.name}.
          </p>
        </section>

        <section className="w-full bg-[#EFE9DC] border-y border-[#E2D9C8] py-16 md:py-24 px-6 min-h-[420px]">
          <div className="max-w-[1320px] mx-auto space-y-16">
            {!hasItems ? (
              <div className="py-16 text-center flex flex-col items-center gap-4 bg-white border border-[#E2D9C8] rounded-2xl px-6 shadow-[0_8px_28px_rgba(24,61,53,0.06)]">
                <div className="w-12 h-12 rounded-full bg-[#183D35] text-[#D0A878] flex items-center justify-center">
                  <Heart className="w-6 h-6 stroke-[1.7]" />
                </div>
                <h2 className="font-display font-medium text-[26px] text-[#183D35]">
                  Your shortlist is currently empty
                </h2>
                <p className="text-[15px] text-[#30312C]/75 max-w-[460px] leading-relaxed">
                  Tap the heart button on any accommodation option or nearby southern coast
                  destination to save it here for quick reference.
                </p>
                <div className="mt-3 flex flex-wrap items-center justify-center gap-3.5">
                  <Link
                    href="/accommodation"
                    className="bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[13px] font-semibold uppercase tracking-[0.1em] px-6 py-3 rounded-lg transition-colors"
                  >
                    Explore Accommodation
                  </Link>
                  <Link
                    href="/experiences"
                    className="bg-white border border-[#E2D9C8] hover:border-[#D0A878] text-[#183D35] text-[13px] font-semibold uppercase tracking-[0.1em] px-6 py-3 rounded-lg transition-colors"
                  >
                    Explore Nearby Beaches
                  </Link>
                </div>
              </div>
            ) : (
              <>
                {savedRooms.length > 0 && (
                  <div>
                    <h2 className="font-display font-medium text-[28px] text-[#183D35] mb-6">
                      Saved Accommodation ({savedRooms.length})
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                      {savedRooms.map((room) => (
                        <AccommodationCard key={room.id} room={room} />
                      ))}
                    </div>
                  </div>
                )}

                {savedDestinations.length > 0 && (
                  <div>
                    <h2 className="font-display font-medium text-[28px] text-[#183D35] mb-6">
                      Saved Coastal Destinations ({savedDestinations.length})
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      {savedDestinations.map((dest) => (
                        <article
                          key={dest.id}
                          className="group bg-white border border-[#E2D9C8] rounded-xl overflow-hidden flex flex-col shadow-[0_8px_28px_rgba(24,61,53,0.06)]"
                        >
                          <div className="relative aspect-[3/2] w-full overflow-hidden bg-[#183D35] resort-photo-frame">
                            {isValidCmsImageSrc(dest.image) ? (
                              <Image
                                src={dest.image}
                                alt={dest.alt}
                                fill
                                referrerPolicy="no-referrer"
                                sizes="(max-width: 768px) 100vw, 50vw"
                                className="object-cover resort-photo-vivid"
                              />
                            ) : (
                              <PropertyPhotoPlaceholder
                                label={dest.name}
                                replaceHint={dest.regionLabel}
                                compact
                              />
                            )}
                            <button
                              type="button"
                              onClick={() => toggleSaved(dest.id)}
                              aria-label={`Remove ${dest.name} from shortlist`}
                              className="absolute top-3.5 right-3.5 z-10 w-10 h-10 rounded-full bg-white/95 border border-[#E2D9C8] text-[#183D35] shadow-sm flex items-center justify-center hover:border-[#D0A878] transition-colors cursor-pointer"
                            >
                              <Heart className="w-5 h-5 stroke-[1.6] fill-[#D0A878] text-[#D0A878]" />
                            </button>
                          </div>
                          <div className="p-6 flex flex-col gap-2">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#183D35] flex items-center gap-1.5">
                              <MapPin className="w-3.5 h-3.5 text-[#D0A878]" />
                              {dest.regionLabel}
                            </p>
                            <h3 className="font-display font-medium text-[23px] text-[#183D35]">
                              {dest.name}
                            </h3>
                            <p className="text-[14px] text-[#30312C]/80 leading-relaxed">
                              {dest.description}
                            </p>
                            <a
                              href={dest.mapsUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#183D35] hover:text-[#235347] transition-colors w-fit pt-1"
                            >
                              <ExternalLink className="w-3.5 h-3.5 text-[#D0A878]" />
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
    </div>
  );
}
