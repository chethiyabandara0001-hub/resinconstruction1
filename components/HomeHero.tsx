'use client';

import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Users,
  BedDouble,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { useVilla } from '@/components/VillaProvider';
import { getGsap, GSAP_EASE, smoothScrollTo } from '@/lib/gsap';
import { getTodayIsoDate } from '@/lib/booking';
import { isValidCmsImageSrc } from '@/lib/imageUpload';
import { AccommodationSlot } from '@/lib/propertyConfig';

interface HeroBookingBarFormProps {
  accommodations: AccommodationSlot[];
}

const HeroBookingBarForm = memo(function HeroBookingBarForm({
  accommodations,
}: HeroBookingBarFormProps) {
  const router = useRouter();
  const todayIso = useMemo(() => getTodayIsoDate(), []);

  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState('2');
  const [selectedRoom, setSelectedRoom] = useState('');
  const [isNavigating, setIsNavigating] = useState(false);

  useEffect(() => {
    router.prefetch('/booking');
  }, [router]);

  const handleFloatingBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isNavigating) return;
    setIsNavigating(true);

    const params = new URLSearchParams();
    const roomValue = selectedRoom || accommodations[0]?.name || '';
    if (roomValue) params.set('room', roomValue);
    if (checkIn) params.set('checkIn', checkIn);
    if (checkOut) params.set('checkOut', checkOut);
    if (guests) params.set('guests', guests);
    const query = params.toString();
    router.push(query ? `/booking?${query}` : '/booking');
  };

  return (
    <form
      onSubmit={handleFloatingBookingSubmit}
      aria-label="Quick booking enquiry bar"
      className="bg-[#F7F3EA]/95 backdrop-blur-md border border-[#D0A878]/55 rounded-2xl p-4 sm:p-5 shadow-[0_20px_50px_rgba(0,0,0,0.35)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.15fr_1fr_1fr_0.85fr_auto] gap-3.5 items-end text-left"
    >
      {/* Accommodation Selector */}
      <div>
        <label
          htmlFor="hero-booking-room"
          className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#183D35] mb-1.5"
        >
          <BedDouble className="w-3.5 h-3.5 text-[#D0A878]" />
          Accommodation
        </label>
        <select
          id="hero-booking-room"
          value={selectedRoom}
          onChange={(e) => setSelectedRoom(e.target.value)}
          className="w-full h-11 px-3 rounded-lg bg-white border border-[#D0A878]/40 text-[#30312C] text-[13px] font-medium focus:outline-none focus:border-[#183D35] cursor-pointer"
        >
          {accommodations.map((room) => (
            <option key={room.id} value={room.name}>
              {room.name}
            </option>
          ))}
          <option value="">All Suites &amp; Rooms</option>
        </select>
      </div>

      {/* Check-in Date */}
      <div>
        <label
          htmlFor="hero-booking-checkin"
          className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#183D35] mb-1.5"
        >
          <Calendar className="w-3.5 h-3.5 text-[#D0A878]" />
          Check-In
        </label>
        <input
          id="hero-booking-checkin"
          type="date"
          min={todayIso}
          value={checkIn}
          onChange={(e) => {
            const nextIn = e.target.value;
            setCheckIn(nextIn);
            if (checkOut && nextIn && checkOut < nextIn) {
              setCheckOut(nextIn);
            }
          }}
          className="w-full h-11 px-3 rounded-lg bg-white border border-[#D0A878]/40 text-[#30312C] text-[13px] font-medium tabular-nums focus:outline-none focus:border-[#183D35] cursor-pointer"
        />
      </div>

      {/* Check-out Date */}
      <div>
        <label
          htmlFor="hero-booking-checkout"
          className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#183D35] mb-1.5"
        >
          <Calendar className="w-3.5 h-3.5 text-[#D0A878]" />
          Check-Out
        </label>
        <input
          id="hero-booking-checkout"
          type="date"
          min={checkIn || todayIso}
          value={checkOut}
          onChange={(e) => setCheckOut(e.target.value)}
          className="w-full h-11 px-3 rounded-lg bg-white border border-[#D0A878]/40 text-[#30312C] text-[13px] font-medium tabular-nums focus:outline-none focus:border-[#183D35] cursor-pointer"
        />
      </div>

      {/* Guests */}
      <div>
        <label
          htmlFor="hero-booking-guests"
          className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] uppercase text-[#183D35] mb-1.5"
        >
          <Users className="w-3.5 h-3.5 text-[#D0A878]" />
          Guests
        </label>
        <select
          id="hero-booking-guests"
          value={guests}
          onChange={(e) => setGuests(e.target.value)}
          className="w-full h-11 px-3 rounded-lg bg-white border border-[#D0A878]/40 text-[#30312C] text-[13px] font-medium tabular-nums focus:outline-none focus:border-[#183D35] cursor-pointer"
        >
          {[1, 2, 3, 4, 5, 6, 8].map((count) => (
            <option key={count} value={String(count)}>
              {count} {count === 1 ? 'Guest' : 'Guests'}
            </option>
          ))}
        </select>
      </div>

      {/* Submit Enquiry Button */}
      <button
        type="submit"
        disabled={isNavigating}
        className="h-11 px-6 rounded-lg bg-[#183D35] hover:bg-[#102A24] active:scale-[0.99] disabled:opacity-80 text-[#F7F3EA] text-[12px] font-semibold tracking-[0.12em] uppercase inline-flex items-center justify-center gap-2 transition-all duration-150 cursor-pointer whitespace-nowrap shadow-[0_6px_16px_rgba(24,61,53,0.22)]"
      >
        {isNavigating ? (
          <>
            <Loader2 className="w-3.5 h-3.5 text-[#D0A878] animate-spin" />
            <span>Opening...</span>
          </>
        ) : (
          <>
            <span>Enquire Stay</span>
            <ArrowRight className="w-3.5 h-3.5 text-[#D0A878]" />
          </>
        )}
      </button>
    </form>
  );
});

export function HomeHero() {
  const { siteContent } = useVilla();
  const PROPERTY_BRAND = siteContent.brand;
  const ACCOMMODATIONS = siteContent.accommodations;
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const heroImages = useMemo(() => {
    const rawList = Array.isArray(PROPERTY_BRAND.hero.heroImages)
      ? PROPERTY_BRAND.hero.heroImages
      : [];
    const valid = rawList.map((url) => url.trim()).filter(isValidCmsImageSrc);
    if (valid.length > 0) return valid;
    if (PROPERTY_BRAND.hero.heroImage && isValidCmsImageSrc(PROPERTY_BRAND.hero.heroImage)) {
      return [PROPERTY_BRAND.hero.heroImage.trim()];
    }
    return [];
  }, [PROPERTY_BRAND.hero.heroImages, PROPERTY_BRAND.hero.heroImage]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isInView, setIsInView] = useState(true);
  const imageCount = heroImages.length;
  const safeIndex = imageCount > 0 ? activeIndex % imageCount : 0;

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsInView(entry.isIntersecting);
      },
      { threshold: 0.05 }
    );
    observer.observe(wrapper);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (imageCount <= 1 || !isInView) return;
    const intervalId = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % imageCount);
    }, 5500);
    return () => window.clearInterval(intervalId);
  }, [imageCount, isInView]);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const { gsap } = getGsap();

    const ctx = gsap.context(() => {
      const revealItems = wrapper.querySelectorAll<HTMLElement>('[data-hero-reveal]');
      if (revealItems.length > 0) {
        gsap.fromTo(
          revealItems,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            stagger: 0.09,
            ease: GSAP_EASE.luxury,
            force3D: true,
            clearProps: 'transform',
          }
        );
      }
    }, wrapper);

    return () => {
      ctx.revert();
    };
  }, []);

  const scrollToIntro = () => {
    const el =
      document.querySelector<HTMLElement>('[data-testid="hero-cross-section"]') ??
      document.getElementById('introduction');
    if (el) {
      smoothScrollTo(el, -24);
    }
  };

  const showPrevSlide = () => {
    setActiveIndex((prev) => (prev - 1 + imageCount) % imageCount);
  };

  const showNextSlide = () => {
    setActiveIndex((prev) => (prev + 1) % imageCount);
  };

  return (
    <div
      ref={wrapperRef}
      data-hero-section="true"
      className="relative w-full min-h-screen flex flex-col justify-between overflow-hidden bg-[#183D35]"
    >
      {/* Full-bleed Southern Sri Lanka Coastal Multi-Image Crossfade Backdrop */}
      <div className="absolute inset-0 z-0">
        {heroImages.length > 0 ? (
          heroImages.map((src, idx) => {
            const isActive = idx === safeIndex;
            return (
              <div
                key={`hero-slide-${idx}`}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
                  isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
                }`}
              >
                <Image
                  src={src}
                  alt={`${PROPERTY_BRAND.hero.heroImageAlt}${imageCount > 1 ? ` (${idx + 1} of ${imageCount})` : ''}`}
                  fill
                  quality={95}
                  priority={idx === 0}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  referrerPolicy="no-referrer"
                  sizes="100vw"
                  className="object-cover object-center hero-photo-luminous scale-[1.01]"
                />
              </div>
            );
          })
        ) : (
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-br from-[#183D35] via-[#1C473E] to-[#0F2822]"
          />
        )}

        {/* Luminous sunlight highlight lift & subtle edge vignette so hero photos stay bright, crisp, and high-contrast */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_28%,rgba(255,252,240,0.22)_0%,transparent_64%)] mix-blend-soft-light pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/28 via-transparent to-black/48 pointer-events-none"
        />
      </div>

      {/* Transparent Overlay Header */}
      <Navbar variant="overlay" />

      {/* Centered Hero Copy, CTAs & Floating Booking Enquiry Bar */}
      <section
        aria-label="Talalla Beliwatta Resort coastal hero view"
        className="relative z-10 flex-1 flex flex-col items-center justify-between px-6 pt-28 pb-10 sm:pb-14 max-w-[1260px] w-full mx-auto"
      >
        <div className="flex-1 flex flex-col items-center justify-center text-center max-w-[880px] mx-auto my-auto py-8">
          <div
            data-hero-reveal
            className="inline-flex items-center gap-3 mb-5"
          >
            <span className="w-8 h-[1px] bg-[#D0A878]/85 hidden sm:inline-block" />
            <p className="text-[11px] sm:text-[12px] font-semibold tracking-[0.26em] text-[#F7F3EA] uppercase drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]">
              {PROPERTY_BRAND.hero.eyebrow}
            </p>
            <span className="w-8 h-[1px] bg-[#D0A878]/85 hidden sm:inline-block" />
          </div>

          <h1
            data-hero-reveal
            className="font-display font-medium text-[42px] sm:text-[58px] md:text-[68px] leading-[1.06] tracking-[-0.015em] text-white text-balance drop-shadow-[0_4px_24px_rgba(0,0,0,0.72)]"
          >
            {PROPERTY_BRAND.hero.heading}
          </h1>

          <p
            data-hero-reveal
            className="text-[15px] sm:text-[17px] text-white leading-[1.78] max-w-[620px] mt-6 mb-9 drop-shadow-[0_2px_12px_rgba(0,0,0,0.75)]"
          >
            {PROPERTY_BRAND.hero.description}
          </p>

          <div
            data-hero-reveal
            className="w-full sm:w-auto flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link
              href="/booking"
              className="w-full sm:w-auto px-8 py-4 rounded-lg bg-[#D0A878] hover:bg-[#C29660] text-[#183D35] text-[13px] font-semibold tracking-[0.12em] uppercase inline-flex items-center justify-center gap-2.5 transition-all duration-200 whitespace-nowrap shadow-[0_10px_28px_rgba(0,0,0,0.35)]"
            >
              <span>Book Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/accommodation"
              className="w-full sm:w-auto px-8 py-4 rounded-lg bg-black/25 hover:bg-black/38 backdrop-blur-md border border-white/55 text-white text-[13px] font-semibold tracking-[0.12em] uppercase inline-flex items-center justify-center transition-all duration-200 whitespace-nowrap shadow-[0_8px_24px_rgba(0,0,0,0.25)]"
            >
              {PROPERTY_BRAND.hero.primaryCta || 'Explore Rooms'}
            </Link>
          </div>
        </div>

        {/* Floating Booking Enquiry Bar */}
        <div
          data-hero-reveal
          className="w-full max-w-[1120px] mx-auto mt-4"
        >
          <HeroBookingBarForm accommodations={ACCOMMODATIONS} />
        </div>

        {/* Bottom Tagline, Multi-Image Slide Controls & Scroll Indicator */}
        <div className="flex flex-col items-center gap-3 pt-5">
          {imageCount > 1 && (
            <div
              data-hero-reveal
              className="flex items-center gap-2.5"
              aria-label="Hero background image slides"
            >
              <button
                type="button"
                onClick={showPrevSlide}
                aria-label="Previous hero image"
                className="w-7 h-7 rounded-lg border border-white/45 bg-black/30 hover:bg-black/50 text-white inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5">
                {heroImages.map((_, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <button
                      key={`hero-indicator-${idx}`}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Show hero image ${idx + 1} of ${imageCount}`}
                      aria-current={isActive ? 'true' : undefined}
                      className={`h-[3px] transition-all duration-300 cursor-pointer ${
                        isActive
                          ? 'w-8 bg-[#D0A878]'
                          : 'w-4 bg-white/55 hover:bg-white/85'
                      }`}
                    />
                  );
                })}
              </div>
              <button
                type="button"
                onClick={showNextSlide}
                aria-label="Next hero image"
                className="w-7 h-7 rounded-lg border border-white/45 bg-black/30 hover:bg-black/50 text-white inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          <div className="flex items-center gap-3">
            <p
              data-hero-reveal
              className="font-display italic text-[17px] sm:text-[19px] text-[#F7F3EA] drop-shadow-[0_2px_10px_rgba(0,0,0,0.75)]"
            >
              {PROPERTY_BRAND.tagline}
            </p>
            <button
              data-hero-reveal
              type="button"
              onClick={scrollToIntro}
              aria-label="Scroll to next section"
              className="w-9 h-9 rounded-full border border-[#D0A878]/65 bg-black/30 hover:bg-black/45 text-[#D0A878] inline-flex items-center justify-center transition-transform duration-200 hover:translate-y-0.5 cursor-pointer"
            >
              <ChevronDown className="w-4 h-4 stroke-[1.7]" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

