'use client';

import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Wifi,
  Car,
  Trees,
  Sun,
  Bell,
  Users,
  ArrowRight,
  X,
} from 'lucide-react';
import { GALLERY_ITEMS, GalleryItem } from '@/lib/propertyConfig';
import { useVilla } from '@/components/VillaProvider';
import { useGsapReveal } from '@/lib/gsap';
import { ResortMapSection } from '@/components/ResortMapSection';
import { PropertyPhotoPlaceholder } from '@/components/PropertyPhotoPlaceholder';
import { isValidCmsImageSrc } from '@/lib/imageUpload';

const FACILITY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'free-wifi': Wifi,
  'private-parking': Car,
  garden: Trees,
  'outdoor-terrace': Sun,
  'room-service': Bell,
  'family-accommodation': Users,
};

export function AmenitiesAndAbout() {
  const { siteContent, openInquiryModal } = useVilla();
  const PROPERTY_BRAND = siteContent.brand;
  const FACILITIES = siteContent.facilities;
  const rawGalleryWithImages = siteContent.galleryItems.filter(
    (item): item is GalleryItem & { image: string } => isValidCmsImageSrc(item.image)
  );
  const galleryPreviewItems = (
    rawGalleryWithImages.length > 0
      ? rawGalleryWithImages
      : GALLERY_ITEMS.filter(
          (item): item is GalleryItem & { image: string } => isValidCmsImageSrc(item.image)
        )
  ).slice(0, 6);

  const storyImageSrc = [
    PROPERTY_BRAND.sectionImages?.homeStoryImage,
    siteContent.galleryItems.find(
      (g) => g.category === 'Property' && isValidCmsImageSrc(g.image)
    )?.image,
    galleryPreviewItems[0]?.image,
  ].find(isValidCmsImageSrc) ?? '';

  const accommodationHighlightSrc = [
    PROPERTY_BRAND.sectionImages?.homeAccommodationImage,
    siteContent.accommodations.find((room) => isValidCmsImageSrc(room.photoUrl))?.photoUrl,
    siteContent.galleryItems.find(
      (g) => g.category === 'Accommodation' && isValidCmsImageSrc(g.image)
    )?.image,
  ].find(isValidCmsImageSrc) ?? '';

  const experiencesHighlightSrc = [
    PROPERTY_BRAND.sectionImages?.homeExperiencesImage,
    siteContent.experiences.find((e) => e.slug === 'hiriketiya-beach' && isValidCmsImageSrc(e.image))
      ?.image,
    siteContent.experiences.find((e) => isValidCmsImageSrc(e.image))?.image,
  ].find(isValidCmsImageSrc) ?? '';

  const contactHighlightSrc = [
    PROPERTY_BRAND.sectionImages?.homeContactImage,
    siteContent.experiences.find((e) => e.slug === 'dondra-lighthouse' && isValidCmsImageSrc(e.image))
      ?.image,
    siteContent.experiences[siteContent.experiences.length - 1]?.image,
  ].find(isValidCmsImageSrc) ?? '';

  const [lightboxItem, setLightboxItem] = useState<
    (GalleryItem & { image: string }) | null
  >(null);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useGsapReveal(rootRef, `${FACILITIES.length}-${galleryPreviewItems.length}`);

  useEffect(() => {
    if (!lightboxItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxItem(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxItem]);

  return (
    <div ref={rootRef} className="w-full">
      {/* Structured Balanced Coastal Highlights: Our Story, Stay With Us, Explore The South */}
      <section className="w-full bg-[#FFFEFA] py-20 md:py-28 px-6 overflow-x-hidden">
        <div className="max-w-[1220px] mx-auto space-y-20 md:space-y-28">
          {/* Row 1: Our Story — slides in horizontally from the left */}
          <div
            id="story"
            data-gsap="slide-from-left"
            className="grid grid-cols-1 lg:grid-cols-2 items-center gap-10 lg:gap-16 will-change-transform"
          >
            <div className="group relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#EDF6F2] border border-[#D5EAE0] shadow-[0_14px_36px_rgba(20,51,42,0.09)] resort-photo-frame">
              {isValidCmsImageSrc(storyImageSrc) ? (
                <Image
                  src={storyImageSrc}
                  alt="Talalla Beliwatta Resort exterior and tropical garden surroundings"
                  fill
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  sizes="(max-width: 1024px) 100vw, 580px"
                  className="object-cover resort-photo-vivid"
                />
              ) : (
                <PropertyPhotoPlaceholder
                  label="Our Story Photograph"
                  replaceHint="Synced from Firestore"
                />
              )}
            </div>

            <div className="flex flex-col items-start">
              <p className="text-[13px] font-semibold text-[#178563] tracking-[0.05em] mb-2">
                {PROPERTY_BRAND.about.label}
              </p>
              <h2 className="font-display font-semibold text-[30px] sm:text-[36px] leading-[1.18] tracking-[-0.02em] text-[#14332A] text-balance">
                {PROPERTY_BRAND.about.heading}
              </h2>
              <div
                aria-hidden="true"
                data-gsap="hairline"
                className="origin-left w-14 h-[2.5px] rounded-full bg-[#E8A838] mt-5 mb-5"
              />
              <div className="space-y-3.5 text-[15px] sm:text-[16px] text-[#415F55] leading-[1.7] max-w-[520px]">
                <p>{PROPERTY_BRAND.about.paragraphs[0]}</p>
                <p>{PROPERTY_BRAND.about.paragraphs[1]}</p>
              </div>
            </div>
          </div>

          {/* Row 2: Stay With Us — slides in horizontally from the right */}
          <div
            data-gsap="slide-from-right"
            className="grid grid-cols-1 lg:grid-cols-2 items-center gap-10 lg:gap-16 will-change-transform"
          >
            <div className="order-2 lg:order-1 flex flex-col items-start">
              <p className="text-[13px] font-semibold text-[#178563] tracking-[0.05em] mb-2">
                {PROPERTY_BRAND.accommodationSection.label}
              </p>
              <h2 className="font-display font-semibold text-[30px] sm:text-[36px] leading-[1.18] tracking-[-0.02em] text-[#14332A] text-balance">
                {PROPERTY_BRAND.accommodationSection.heading}
              </h2>
              <div
                aria-hidden="true"
                data-gsap="hairline"
                className="origin-left w-14 h-[2.5px] rounded-full bg-[#E8A838] mt-5 mb-5"
              />
              <p className="text-[15px] sm:text-[16px] text-[#415F55] leading-[1.7] max-w-[520px]">
                {PROPERTY_BRAND.accommodationSection.description}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/accommodation"
                  data-gsap="magnetic"
                  className="inline-flex items-center justify-center px-6 py-2.5 rounded-lg bg-[#178563] hover:bg-[#116B4F] text-white text-[14px] font-medium transition-colors shadow-[0_4px_14px_rgba(23,133,99,0.24)]"
                >
                  Explore Accommodation
                </Link>
                <button
                  type="button"
                  data-gsap="magnetic"
                  onClick={() => openInquiryModal(null)}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-lg bg-white border border-[#D5EAE0] hover:border-[#178563] text-[#14332A] text-[14px] font-medium transition-colors cursor-pointer"
                >
                  Check Availability
                </button>
              </div>
            </div>

            <div className="group order-1 lg:order-2 relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#EDF6F2] border border-[#D5EAE0] shadow-[0_14px_36px_rgba(20,51,42,0.09)] resort-photo-frame">
              {isValidCmsImageSrc(accommodationHighlightSrc) ? (
                <Image
                  src={accommodationHighlightSrc}
                  alt="Guest accommodation interior at Talalla Beliwatta Resort"
                  fill
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  sizes="(max-width: 1024px) 100vw, 580px"
                  className="object-cover resort-photo-vivid"
                />
              ) : (
                <PropertyPhotoPlaceholder
                  label="Stay With Us Photograph"
                  replaceHint="Synced from Firestore"
                />
              )}
            </div>
          </div>

          {/* Row 3: Explore The South — slides in horizontally from the left */}
          <div
            data-gsap="slide-from-left"
            className="grid grid-cols-1 lg:grid-cols-2 items-center gap-10 lg:gap-16"
          >
            <div className="group relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#EDF6F2] border border-[#D5EAE0] shadow-[0_14px_36px_rgba(20,51,42,0.09)] resort-photo-frame">
              {isValidCmsImageSrc(experiencesHighlightSrc) ? (
                <Image
                  src={experiencesHighlightSrc}
                  alt="Picturesque palm-fringed bay at Hiriketiya Beach along Sri Lanka's southern coast"
                  fill
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  sizes="(max-width: 1024px) 100vw, 580px"
                  className="object-cover resort-photo-vivid"
                />
              ) : (
                <PropertyPhotoPlaceholder
                  label="Explore The South Photograph"
                  replaceHint="Synced from Firestore"
                />
              )}
            </div>

            <div className="flex flex-col items-start">
              <p className="text-[13px] font-semibold text-[#178563] tracking-[0.05em] mb-2">
                {PROPERTY_BRAND.experiencesSection.label}
              </p>
              <h2 className="font-display font-semibold text-[30px] sm:text-[36px] leading-[1.18] tracking-[-0.02em] text-[#14332A] text-balance">
                {PROPERTY_BRAND.experiencesSection.heading}
              </h2>
              <div
                aria-hidden="true"
                data-gsap="hairline"
                className="origin-left w-14 h-[2.5px] rounded-full bg-[#E8A838] mt-5 mb-5"
              />
              <p className="text-[15px] sm:text-[16px] text-[#415F55] leading-[1.7] max-w-[520px]">
                {PROPERTY_BRAND.experiencesSection.description}
              </p>
              <Link
                href="/experiences"
                className="mt-6 inline-flex items-center gap-2 text-[14px] font-semibold text-[#178563] hover:text-[#116B4F] transition-colors"
              >
                Explore Nearby Attractions
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Facilities & Amenities Section on Coastal Blue Surface (#155E95) with White Text */}
      <section className="w-full bg-[#155E95] border-y border-[#1E6FAE] py-20 md:py-24 px-6 text-white">
        <div className="max-w-[1220px] mx-auto">
          <div data-gsap="fade-up" className="max-w-[640px] mb-12">
            <p className="text-[13px] font-semibold text-white/90 tracking-[0.05em] mb-2">
              Facilities &amp; Amenities
            </p>
            <h2 className="font-display font-semibold text-[30px] sm:text-[36px] leading-[1.18] tracking-[-0.02em] text-white text-balance">
              {PROPERTY_BRAND.facilitiesSection.heading}
            </h2>
            <p className="text-[15px] sm:text-[16px] text-white/90 leading-[1.7] mt-3">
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
                  className="bg-white/10 border border-white/25 rounded-xl p-6 sm:p-7 flex flex-col gap-3 shadow-[0_4px_16px_rgba(7,35,62,0.18)] hover:bg-white/15 hover:border-white/45 transition-colors"
                >
                  <div className="w-10 h-10 rounded-lg bg-white/15 text-white flex items-center justify-center mb-1">
                    <Icon className="w-5 h-5 stroke-[1.8]" />
                  </div>
                  <h3 className="font-display font-semibold text-[18px] text-white leading-snug">
                    {facility.name}
                  </h3>
                  <p className="text-[14px] text-white/90 leading-[1.7]">
                    {facility.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Reservations CTA + Let's Plan Your Stay Section on Luminous Sunlit Canvas (#FFFEFA) */}
      <section className="w-full bg-[#FFFEFA] py-20 md:py-28 px-6">
        <div className="max-w-[1220px] mx-auto space-y-20 md:space-y-24">
          {/* Clean 3x2 Rounded Photo Gallery Grid */}
          <div className="w-full">
            <div
              data-gsap="stagger-group"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6"
            >
              {galleryPreviewItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  data-gsap="stagger-item"
                  onClick={() => setLightboxItem(item)}
                  aria-label={`View ${item.title} full size`}
                  className="group relative w-full aspect-square rounded-2xl overflow-hidden bg-[#EDF6F2] shadow-[0_8px_24px_rgba(20,51,42,0.08)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#178563] resort-photo-frame"
                >
                  <Image
                    src={item.image}
                    alt={item.alt}
                    fill
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 390px"
                    className="object-cover resort-photo-vivid transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                  />
                </button>
              ))}
            </div>

            <div className="mt-8 flex justify-center">
              <Link
                href="/gallery"
                className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#178563] hover:text-[#116B4F] transition-colors"
              >
                View Full Gallery
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Contact Preview Split */}
          <div
            id="contact-preview"
            className="grid grid-cols-1 lg:grid-cols-2 items-center gap-10 lg:gap-16"
          >
            <div data-gsap="fade-up" className="flex flex-col items-start">
              <p className="text-[13px] font-semibold text-[#178563] mb-2">
                Contact &amp; Reservations
              </p>
              <h2 className="font-display font-semibold text-[30px] sm:text-[36px] leading-[1.18] tracking-[-0.02em] text-[#14332A]">
                {PROPERTY_BRAND.contactSection.heading}
              </h2>
              <div
                aria-hidden="true"
                data-gsap="hairline"
                className="origin-left w-14 h-[2.5px] rounded-full bg-[#E8A838] mt-5 mb-5"
              />
              <p className="text-[15px] sm:text-[16px] text-[#415F55] leading-[1.7] max-w-[480px]">
                {PROPERTY_BRAND.contactSection.description}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#178563] hover:bg-[#116B4F] text-white text-[14px] font-medium transition-colors shadow-[0_4px_14px_rgba(23,133,99,0.24)]"
                >
                  Go to Contact &amp; Reservations
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  href="/gallery"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white border border-[#D5EAE0] hover:border-[#178563] text-[#14332A] text-[14px] font-medium transition-colors"
                >
                  View Gallery
                </Link>
              </div>
            </div>

            <div
              data-gsap="media-curtain"
              className="group relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#EDF6F2] border border-[#D5EAE0] shadow-[0_14px_36px_rgba(20,51,42,0.09)] resort-photo-frame"
            >
              {isValidCmsImageSrc(contactHighlightSrc) ? (
                <Image
                  src={contactHighlightSrc}
                  alt="Historic Dondra Lighthouse surrounded by palms near Talalla in southern Sri Lanka"
                  fill
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  sizes="(max-width: 1024px) 100vw, 580px"
                  className="object-cover resort-photo-vivid"
                />
              ) : (
                <PropertyPhotoPlaceholder
                  label="Contact & Reservations Photograph"
                  replaceHint="Synced from Firestore"
                />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Full-width Map Section next to the Contact & Gallery section (no added text) */}
      <ResortMapSection />

      {/* Photo Lightbox Modal */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
          onClick={() => setLightboxItem(null)}
          className="fixed inset-0 z-50 bg-[#0E2E26]/70 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[900px] bg-white border border-[#D5EAE0] rounded-2xl overflow-hidden shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="Close photograph lightbox"
              className="absolute top-4 right-4 z-20 w-10 h-10 rounded-lg bg-white/95 border border-[#D5EAE0] text-[#14332A] hover:bg-[#EDF6F2] inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="relative w-full aspect-[16/10] bg-[#EDF6F2] resort-photo-frame">
              <Image
                src={lightboxItem.image}
                alt={lightboxItem.alt}
                fill
                referrerPolicy="no-referrer"
                sizes="900px"
                className="object-cover resort-photo-vivid"
              />
            </div>
            <div className="px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <p className="text-[12px] font-semibold text-[#178563]">
                  {lightboxItem.category}
                </p>
                <p className="font-display font-semibold text-[20px] text-[#14332A] mt-0.5">
                  {lightboxItem.title}
                </p>
              </div>
              <p className="text-[13px] text-[#415F55] max-w-[420px]">
                {lightboxItem.caption}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
