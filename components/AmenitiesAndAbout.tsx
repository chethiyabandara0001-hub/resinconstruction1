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
  ZoomIn,
  ZoomOut,
  Quote,
  ExternalLink,
  Calendar,
  Camera,
} from 'lucide-react';
import { GalleryItem } from '@/lib/propertyConfig';
import { useVilla } from '@/components/VillaProvider';
import { useGsapReveal } from '@/lib/gsap';
import { ResortMapSection } from '@/components/ResortMapSection';
import { PropertyPhotoPlaceholder } from '@/components/PropertyPhotoPlaceholder';
import { AccommodationCard } from '@/components/AccommodationCard';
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
  const PROPERTY_CONTACT = siteContent.contact;
  const ACCOMMODATIONS = siteContent.accommodations;
  const FACILITIES = siteContent.facilities;

  // Use all gallery items from Firestore (with valid image or graceful architectural canvas)
  const galleryPreviewItems = siteContent.galleryItems.slice(0, 6);

  const storyImageSrc = [
    PROPERTY_BRAND.sectionImages?.aboutStoryImage,
    PROPERTY_BRAND.sectionImages?.homeStoryImage,
    siteContent.galleryItems.find(
      (g) => g.category === 'Property' && isValidCmsImageSrc(g.image)
    )?.image,
    siteContent.galleryItems.find((g) => isValidCmsImageSrc(g.image))?.image,
  ].find(isValidCmsImageSrc) ?? '';

  const contactHighlightSrc = [
    PROPERTY_BRAND.sectionImages?.homeContactImage,
    siteContent.experiences.find((e) => e.slug === 'dondra-lighthouse' && isValidCmsImageSrc(e.image))
      ?.image,
    siteContent.experiences.find((e) => isValidCmsImageSrc(e.image))?.image,
  ].find(isValidCmsImageSrc) ?? '';

  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  useGsapReveal(rootRef, `${ACCOMMODATIONS.length}-${FACILITIES.length}-${galleryPreviewItems.length}`);

  useEffect(() => {
    if (!lightboxItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxItem(null);
        setIsZoomed(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxItem]);

  const airbnbChannel = siteContent.floatingChannels.find((c) => c.id === 'airbnb');
  const bookingChannel = siteContent.floatingChannels.find((c) => c.id === 'booking');

  return (
    <div ref={rootRef} className="w-full">
      {/* 1. Accommodation Preview Cards Section (Synced live from Firestore) */}
      <section
        id="accommodation-preview"
        className="w-full bg-[#F7F3EA] py-20 md:py-28 px-6 border-b border-[#D0A878]/25"
      >
        <div className="max-w-[1260px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
            <div data-gsap="fade-up" className="max-w-[640px]">
              <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#D0A878] mb-2">
                {PROPERTY_BRAND.accommodationSection.label}
              </p>
              <h2 className="font-display font-semibold text-[36px] sm:text-[44px] leading-[1.12] tracking-[-0.015em] text-[#183D35] text-balance">
                {PROPERTY_BRAND.accommodationSection.heading}
              </h2>
              <p className="text-[15px] sm:text-[16px] text-[#30312C]/80 leading-[1.75] mt-3.5">
                {PROPERTY_BRAND.accommodationSection.description}
              </p>
            </div>

            <div data-gsap="fade-up" className="flex flex-wrap items-center gap-3.5 shrink-0">
              <Link
                href="/accommodation"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-white border border-[#D0A878]/45 hover:border-[#183D35] text-[#183D35] text-[12px] font-semibold tracking-[0.1em] uppercase transition-colors"
              >
                <span>View All Rooms</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => openInquiryModal(null)}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#183D35] hover:bg-[#102A24] text-[#F7F3EA] text-[12px] font-semibold tracking-[0.1em] uppercase transition-colors cursor-pointer shadow-[0_6px_18px_rgba(24,61,53,0.18)]"
              >
                <Calendar className="w-3.5 h-3.5 text-[#D0A878]" />
                <span>Check Availability</span>
              </button>
            </div>
          </div>

          <div
            data-gsap="stagger-group"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {ACCOMMODATIONS.map((room, idx) => (
              <div key={room.id} data-gsap="stagger-item">
                <AccommodationCard room={room} priority={idx === 0} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Premium Facilities & Amenities Grid on Deep Forest Green (#183D35) */}
      <section className="w-full bg-[#183D35] border-b border-[#D0A878]/25 py-20 md:py-28 px-6 text-[#F7F3EA]">
        <div className="max-w-[1260px] mx-auto">
          <div data-gsap="fade-up" className="max-w-[680px] mb-14">
            <p className="text-[11px] font-semibold text-[#D0A878] tracking-[0.22em] uppercase mb-2.5">
              Thoughtful Hospitality · Resort Comforts
            </p>
            <h2 className="font-display font-semibold text-[36px] sm:text-[44px] leading-[1.12] tracking-[-0.015em] text-white text-balance">
              {PROPERTY_BRAND.facilitiesSection.heading}
            </h2>
            <p className="text-[15px] sm:text-[16px] text-[#F7F3EA]/80 leading-[1.78] mt-3.5">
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
                  className="bg-white/[0.06] border border-[#D0A878]/30 rounded-2xl p-7 sm:p-8 flex flex-col gap-3.5 shadow-[0_8px_28px_rgba(0,0,0,0.16)] hover:bg-white/[0.1] hover:border-[#D0A878]/60 transition-all duration-300"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#D0A878]/15 border border-[#D0A878]/35 text-[#D0A878] flex items-center justify-center mb-1">
                    <Icon className="w-5 h-5 stroke-[1.7]" />
                  </div>
                  <h3 className="font-display font-semibold text-[23px] text-white leading-snug">
                    {facility.name}
                  </h3>
                  <p className="text-[14px] text-[#F7F3EA]/80 leading-[1.75]">
                    {facility.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Our Story & Guest Reflections Section (Zero Fabricated Reviews) */}
      <section
        id="story"
        className="w-full bg-white py-20 md:py-28 px-6 border-b border-[#D0A878]/25 overflow-x-hidden"
      >
        <div className="max-w-[1260px] mx-auto space-y-20 md:space-y-24">
          {/* Editorial Story Split */}
          <div
            data-gsap="slide-from-left"
            className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-16"
          >
            <div className="lg:col-span-6 group relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-[#183D35] border border-[#D0A878]/35 shadow-[0_16px_42px_rgba(24,61,53,0.12)] resort-photo-frame">
              {isValidCmsImageSrc(storyImageSrc) ? (
                <Image
                  src={storyImageSrc}
                  alt="Talalla Beliwatta Resort exterior and tropical garden surroundings"
                  fill
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  sizes="(max-width: 1024px) 100vw, 580px"
                  className="object-cover resort-photo-vivid transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                />
              ) : (
                <PropertyPhotoPlaceholder label="Talalla Coastal Sanctuary" />
              )}
            </div>

            <div className="lg:col-span-6 flex flex-col items-start">
              <p className="text-[11px] font-semibold text-[#D0A878] tracking-[0.22em] uppercase mb-2.5">
                {PROPERTY_BRAND.about.label}
              </p>
              <h2 className="font-display font-semibold text-[34px] sm:text-[42px] leading-[1.14] tracking-[-0.015em] text-[#183D35] text-balance">
                {PROPERTY_BRAND.about.heading}
              </h2>
              <div
                aria-hidden="true"
                data-gsap="hairline"
                className="origin-left w-14 h-[2px] bg-[#D0A878] my-6"
              />
              <div className="space-y-4 text-[15px] sm:text-[16px] text-[#30312C]/85 leading-[1.8] max-w-[540px]">
                {PROPERTY_BRAND.about.paragraphs.map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </div>
          </div>

          {/* Guest Impressions & Verified Partner Reflections */}
          <div
            data-gsap="fade-up"
            className="rounded-2xl bg-[#F7F3EA] border border-[#D0A878]/35 p-8 sm:p-12 lg:p-14 shadow-[0_12px_36px_rgba(24,61,53,0.06)]"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 text-[#D0A878]">
                  <Quote className="w-6 h-6 stroke-[1.5]" />
                  <span className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#183D35]">
                    Guest Reflections &amp; Coastal Hospitality
                  </span>
                </div>
                <h3 className="font-display italic font-medium text-[28px] sm:text-[34px] leading-[1.24] text-[#183D35]">
                  &ldquo;{PROPERTY_BRAND.alternativeMessaging[0] || 'Discover the Slower Side of Sri Lanka.'} {PROPERTY_BRAND.alternativeMessaging[1] || 'Your Peaceful Escape by the Southern Coast.'}&rdquo;
                </h3>
                <p className="text-[14px] sm:text-[15px] text-[#30312C]/80 leading-[1.75] max-w-[600px]">
                  We value authentic guest experiences and transparent hospitality. Explore our
                  official partner listings to read verified stay impressions or reach out directly
                  to our team in Talalla &amp; Beliwatta to plan a personalised southern coast itinerary.
                </p>
              </div>

              <div className="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col gap-3.5 justify-end">
                {bookingChannel && (
                  <a
                    href={bookingChannel.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-between gap-3 px-6 py-4 rounded-xl bg-white border border-[#D0A878]/40 hover:border-[#183D35] text-[#183D35] text-[13px] font-semibold tracking-[0.06em] uppercase transition-colors shadow-xs"
                  >
                    <span>View on Booking.com</span>
                    <ExternalLink className="w-4 h-4 text-[#D0A878]" />
                  </a>
                )}
                {airbnbChannel && (
                  <a
                    href={airbnbChannel.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-between gap-3 px-6 py-4 rounded-xl bg-white border border-[#D0A878]/40 hover:border-[#183D35] text-[#183D35] text-[13px] font-semibold tracking-[0.06em] uppercase transition-colors shadow-xs"
                  >
                    <span>View on Airbnb</span>
                    <ExternalLink className="w-4 h-4 text-[#D0A878]" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Visual Journal / Social & Resort Gallery Showcase + Contact Section */}
      <section className="w-full bg-[#F7F3EA] py-20 md:py-28 px-6">
        <div className="max-w-[1260px] mx-auto space-y-20 md:space-y-28">
          {/* Curated Gallery & Social Showcase */}
          <div className="w-full">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#D0A878] mb-2">
                  Visual Journal · @TalallaBeliwatta
                </p>
                <h2 className="font-display font-semibold text-[36px] sm:text-[44px] leading-[1.12] tracking-[-0.015em] text-[#183D35]">
                  {PROPERTY_BRAND.gallerySection.heading}
                </h2>
                <p className="text-[15px] text-[#30312C]/80 leading-[1.75] mt-2.5 max-w-[540px]">
                  {PROPERTY_BRAND.gallerySection.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                {PROPERTY_CONTACT.socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-white border border-[#D0A878]/40 hover:border-[#183D35] text-[12px] font-semibold tracking-[0.08em] uppercase text-[#183D35] transition-colors"
                  >
                    <Camera className="w-3.5 h-3.5 text-[#D0A878]" />
                    <span>{social.label}</span>
                  </a>
                ))}
                <Link
                  href="/gallery"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#183D35] hover:bg-[#102A24] text-[#F7F3EA] text-[12px] font-semibold tracking-[0.1em] uppercase transition-colors"
                >
                  <span>Explore Full Gallery</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#D0A878]" />
                </Link>
              </div>
            </div>

            <div
              data-gsap="stagger-group"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {galleryPreviewItems.map((item) => {
                const hasImg = isValidCmsImageSrc(item.image);
                return (
                  <div
                    key={item.id}
                    data-gsap="stagger-item"
                    className="group relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-[#183D35] border border-[#D0A878]/35 shadow-[0_10px_28px_rgba(24,61,53,0.08)] resort-photo-frame"
                  >
                    {hasImg ? (
                      <button
                        type="button"
                        onClick={() => {
                          setLightboxItem(item);
                          setIsZoomed(false);
                        }}
                        aria-label={`View ${item.title} full size`}
                        className="block w-full h-full relative text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D0A878]"
                      >
                        <Image
                          src={item.image!}
                          alt={item.alt}
                          fill
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
                          className="object-cover resort-photo-vivid transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                        />
                        <div className="absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-[#183D35]/90 via-[#183D35]/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                          <p className="text-[10px] font-semibold tracking-[0.18em] uppercase text-[#D0A878]">
                            {item.category}
                          </p>
                          <p className="font-display font-semibold text-[20px] text-white mt-0.5">
                            {item.title}
                          </p>
                        </div>
                      </button>
                    ) : (
                      <Link
                        href="/gallery"
                        aria-label={`${item.title} — View in Gallery`}
                        className="block w-full h-full relative"
                      >
                        <PropertyPhotoPlaceholder label={item.title} compact />
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Contact & Direct Booking Split */}
          <div
            id="contact-preview"
            className="grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-16 bg-white border border-[#D0A878]/35 rounded-2xl p-8 sm:p-12 shadow-[0_14px_40px_rgba(24,61,53,0.06)]"
          >
            <div data-gsap="fade-up" className="lg:col-span-6 flex flex-col items-start">
              <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#D0A878] mb-2">
                Direct Reservations &amp; Enquiries
              </p>
              <h2 className="font-display font-semibold text-[34px] sm:text-[42px] leading-[1.12] tracking-[-0.015em] text-[#183D35]">
                {PROPERTY_BRAND.contactSection.heading}
              </h2>
              <div
                aria-hidden="true"
                data-gsap="hairline"
                className="origin-left w-14 h-[2px] bg-[#D0A878] my-5"
              />
              <p className="text-[15px] sm:text-[16px] text-[#30312C]/80 leading-[1.78] max-w-[500px]">
                {PROPERTY_BRAND.contactSection.description}
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/booking"
                  className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-[#183D35] hover:bg-[#102A24] text-[#F7F3EA] text-[12px] font-semibold tracking-[0.1em] uppercase transition-colors shadow-[0_6px_18px_rgba(24,61,53,0.2)]"
                >
                  <span>Reserve Your Stay</span>
                  <ArrowRight className="w-4 h-4 text-[#D0A878]" />
                </Link>
                <Link
                  href="/contact"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-lg bg-[#F7F3EA] border border-[#D0A878]/45 hover:border-[#183D35] text-[#183D35] text-[12px] font-semibold tracking-[0.1em] uppercase transition-colors"
                >
                  Contact Our Team
                </Link>
              </div>
            </div>

            <div
              data-gsap="media-curtain"
              className="lg:col-span-6 group relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-[#183D35] border border-[#D0A878]/35 shadow-[0_12px_32px_rgba(24,61,53,0.1)] resort-photo-frame"
            >
              {isValidCmsImageSrc(contactHighlightSrc) ? (
                <Image
                  src={contactHighlightSrc}
                  alt="Southern coastline and palm horizon near Talalla Beliwatta Resort"
                  fill
                  loading="lazy"
                  referrerPolicy="no-referrer"
                  sizes="(max-width: 1024px) 100vw, 540px"
                  className="object-cover resort-photo-vivid"
                />
              ) : (
                <PropertyPhotoPlaceholder label="Southern Coast Sanctuary" />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Full-width Satellite Map Section */}
      <ResortMapSection />

      {/* Full-Screen Zoomable Photo Lightbox Modal */}
      {lightboxItem && isValidCmsImageSrc(lightboxItem.image) && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
          onClick={() => {
            setLightboxItem(null);
            setIsZoomed(false);
          }}
          className="fixed inset-0 z-50 bg-[#183D35]/90 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-[960px] bg-[#F7F3EA] border border-[#D0A878]/45 rounded-2xl overflow-hidden shadow-2xl"
          >
            <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsZoomed((z) => !z)}
                aria-label={isZoomed ? 'Zoom out photograph' : 'Zoom in photograph'}
                className="w-10 h-10 rounded-lg bg-[#183D35]/85 border border-[#D0A878]/45 text-[#F7F3EA] hover:bg-[#183D35] inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                {isZoomed ? <ZoomOut className="w-5 h-5" /> : <ZoomIn className="w-5 h-5" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  setLightboxItem(null);
                  setIsZoomed(false);
                }}
                aria-label="Close photograph lightbox"
                className="w-10 h-10 rounded-lg bg-[#183D35]/85 border border-[#D0A878]/45 text-[#F7F3EA] hover:bg-[#183D35] inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="relative w-full aspect-[16/10] bg-[#183D35] overflow-hidden resort-photo-frame">
              <Image
                src={lightboxItem.image}
                alt={lightboxItem.alt}
                fill
                referrerPolicy="no-referrer"
                sizes="960px"
                className={`object-cover resort-photo-vivid transition-transform duration-500 ${
                  isZoomed ? 'scale-150 cursor-zoom-out' : 'scale-100 cursor-zoom-in'
                }`}
                onClick={() => setIsZoomed((z) => !z)}
              />
            </div>
            <div className="px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#F7F3EA]">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#D0A878]">
                  {lightboxItem.category}
                </p>
                <p className="font-display font-semibold text-[22px] text-[#183D35] mt-0.5">
                  {lightboxItem.title}
                </p>
              </div>
              <p className="text-[13px] text-[#30312C]/80 max-w-[440px]">
                {lightboxItem.caption}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
