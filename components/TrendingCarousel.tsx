'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useVilla } from '@/components/VillaProvider';
import { useGsapReveal } from '@/lib/gsap';
import { isValidCmsImageSrc } from '@/lib/imageUpload';
import { PropertyPhotoPlaceholder } from '@/components/PropertyPhotoPlaceholder';

export function TrendingCarousel() {
  const { siteContent } = useVilla();
  const EXPERIENCES = siteContent.experiences;
  const PROPERTY_BRAND = siteContent.brand;
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isInView, setIsInView] = useState(false);

  const dragStartXRef = useRef<number | null>(null);
  const draggedDistanceRef = useRef(0);

  useGsapReveal(sectionRef, EXPERIENCES.length);

  const total = Math.max(1, EXPERIENCES.length);

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % total);
  };

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isPaused || isDragging || !isInView) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 4400);
    return () => window.clearInterval(timer);
  }, [isPaused, isDragging, isInView, total]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragStartXRef.current = e.clientX;
    draggedDistanceRef.current = 0;
    setIsDragging(true);
    setDragOffset(0);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartXRef.current === null) return;
    const dx = e.clientX - dragStartXRef.current;
    draggedDistanceRef.current = Math.abs(dx);
    setDragOffset(dx);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartXRef.current === null) return;
    const dx = e.clientX - dragStartXRef.current;
    dragStartXRef.current = null;
    setIsDragging(false);
    setDragOffset(0);

    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer capture already released
    }

    if (dx < -55) {
      goNext();
    } else if (dx > 55) {
      goPrev();
    }
  };

  const getRelativeOffset = (index: number) => {
    let diff = index - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  const airbnbPartner = siteContent.floatingChannels.find(
    (ch) => ch.id === 'airbnb'
  ) ?? {
    label: 'Airbnb',
    href: 'https://www.airbnb.com/s/Talalla--Sri-Lanka/homes',
    logoSrc: '/images/logos/airbnb.svg',
    badgeColor: '#FF385C',
  };

  const bookingPartner = siteContent.floatingChannels.find(
    (ch) => ch.id === 'booking'
  ) ?? {
    label: 'Booking.com',
    href: 'https://www.booking.com/searchresults.html?ss=Talalla+Beliwatta+Resort+Sri+Lanka',
    logoSrc: '/images/logos/booking.svg',
    badgeColor: '#003580',
  };

  return (
    <section
      ref={sectionRef}
      id="introduction"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative w-full bg-white border-b border-[#D0A878]/25 pt-16 md:pt-20 pb-16 md:pb-24 overflow-hidden"
    >
      <div className="max-w-[1260px] mx-auto px-6">
        {/* Nearby Attractions Section Heading */}
        <div
          data-gsap="stagger-group"
          className="flex flex-col items-center text-center mb-12 max-w-[700px] mx-auto"
        >
          <p
            data-gsap="stagger-item"
            className="text-[11px] font-semibold text-[#D0A878] tracking-[0.22em] uppercase mb-2.5"
          >
            {PROPERTY_BRAND.experiencesSection.label}
          </p>
          <h2
            data-gsap="stagger-item"
            className="font-display font-semibold text-[34px] sm:text-[42px] md:text-[46px] leading-[1.12] tracking-[-0.015em] text-[#183D35] text-balance"
          >
            {PROPERTY_BRAND.experiencesSection.heading}
          </h2>
          <p
            data-gsap="stagger-item"
            className="text-[15px] md:text-[16px] text-[#30312C]/80 leading-[1.75] mt-4 max-w-[600px]"
          >
            {PROPERTY_BRAND.experiencesSection.description}
          </p>
        </div>

        {/* 3-Card Centered Draggable Coverflow Stage */}
        <div
          data-gsap="fade-up"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{ perspective: '1400px' }}
          className={`relative w-full h-[360px] sm:h-[420px] md:h-[460px] flex items-center justify-center select-none touch-pan-y ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {/* Left Arrow */}
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous coastal destination"
            className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#F7F3EA] border border-[#D0A878]/45 text-[#183D35] hover:bg-[#183D35] hover:text-[#F7F3EA] shadow-sm transition-colors absolute left-2 md:left-4 z-30 cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Coverflow Slides */}
          <div className="relative w-full h-full flex items-center justify-center">
            {EXPERIENCES.map((item, idx) => {
              const rel = getRelativeOffset(idx);
              const abs = Math.abs(rel);
              const isCenter = rel === 0;
              const isVisible = abs <= 1;
              const hasValidImg = isValidCmsImageSrc(item.image);

              const xPercent = rel * 86;
              const scale = isCenter ? 1 : abs === 1 ? 0.78 : 0.6;
              const opacity = isCenter ? 1 : abs === 1 ? 0.94 : 0;
              const zIndex = isCenter ? 20 : abs === 1 ? 10 : 1;

              return (
                <motion.div
                  key={item.id}
                  animate={{
                    x: `calc(${xPercent}% + ${dragOffset * 0.45}px)`,
                    scale,
                    opacity,
                    zIndex,
                  }}
                  transition={
                    isDragging
                      ? { duration: 0 }
                      : { duration: 0.5, ease: [0.22, 1, 0.36, 1] }
                  }
                  style={{
                    pointerEvents: isVisible ? 'auto' : 'none',
                  }}
                  className="absolute w-[86%] sm:w-[64%] md:w-[48%] lg:w-[46%] max-w-[580px] h-[330px] sm:h-[390px] md:h-[430px] rounded-2xl overflow-hidden bg-[#183D35] border border-[#D0A878]/40 shadow-[0_18px_42px_rgba(24,61,53,0.16)] resort-photo-frame"
                >
                  {isCenter ? (
                    <Link
                      href={`/experiences#${item.slug}`}
                      draggable={false}
                      onClick={(e) => {
                        if (draggedDistanceRef.current > 10) {
                          e.preventDefault();
                        }
                      }}
                      className="group block w-full h-full relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D0A878]"
                    >
                      {hasValidImg ? (
                        <Image
                          src={item.image}
                          alt={item.alt}
                          fill
                          loading="lazy"
                          draggable={false}
                          sizes="(max-width: 768px) 86vw, 580px"
                          className="object-cover resort-photo-vivid transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                        />
                      ) : (
                        <PropertyPhotoPlaceholder
                          label={item.name}
                          compact
                        />
                      )}
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-[#183D35]/90 via-[#183D35]/40 to-transparent"
                      />
                      <div className="absolute inset-x-0 bottom-0 px-6 pb-6 flex flex-col justify-end text-left z-10">
                        <span className="text-[11px] font-semibold tracking-[0.16em] uppercase text-[#D0A878] drop-shadow-[0_1px_4px_rgba(0,0,0,0.45)]">
                          {item.regionLabel}
                        </span>
                        <span className="font-display font-semibold text-[26px] md:text-[28px] leading-tight text-white mt-0.5 drop-shadow-[0_2px_8px_rgba(0,0,0,0.4)]">
                          {item.name}
                        </span>
                        <span className="text-[13px] text-[#F7F3EA]/90 mt-1 line-clamp-2 drop-shadow-[0_1px_6px_rgba(0,0,0,0.4)]">
                          {item.description}
                        </span>
                      </div>
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Focus ${item.name}`}
                      className="group block w-full h-full relative text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D0A878]"
                    >
                      {hasValidImg ? (
                        <Image
                          src={item.image}
                          alt={item.alt}
                          fill
                          loading="lazy"
                          draggable={false}
                          sizes="(max-width: 768px) 60vw, 440px"
                          className="object-cover resort-photo-vivid"
                        />
                      ) : (
                        <PropertyPhotoPlaceholder
                          label={item.name}
                          compact
                        />
                      )}
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[38%] bg-gradient-to-t from-[#183D35]/85 via-[#183D35]/30 to-transparent"
                      />
                      <div className="absolute inset-x-0 bottom-0 px-5 pb-5 flex flex-col justify-end z-10">
                        <span className="text-[11px] tracking-[0.14em] uppercase text-[#D0A878]">
                          {item.regionLabel}
                        </span>
                        <span className="font-display font-semibold text-[22px] leading-tight text-white mt-0.5 truncate">
                          {item.name}
                        </span>
                      </div>
                    </button>
                  )}
                </motion.div>
              );
            })}
          </div>

          {/* Right Arrow */}
          <button
            type="button"
            onClick={goNext}
            aria-label="Next coastal destination"
            className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-full bg-[#F7F3EA] border border-[#D0A878]/45 text-[#183D35] hover:bg-[#183D35] hover:text-[#F7F3EA] shadow-sm transition-colors absolute right-2 md:right-4 z-30 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Pagination Controls */}
        <div className="mt-8 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous destination"
            className="sm:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#F7F3EA] border border-[#D0A878]/45 text-[#183D35]"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div
            className="flex items-center gap-2"
            role="tablist"
            aria-label="Southern coast highlights"
          >
            {EXPERIENCES.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={idx === activeIndex}
                aria-label={`View ${item.name}`}
                onClick={() => setActiveIndex(idx)}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  idx === activeIndex
                    ? 'w-8 bg-[#183D35]'
                    : 'w-2 bg-[#D0A878]/60 hover:bg-[#D0A878]'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next destination"
            className="sm:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#F7F3EA] border border-[#D0A878]/45 text-[#183D35]"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Official Booking Partners Row */}
        <div
          data-gsap="fade-up"
          className="mt-14 pt-10 border-t border-[#D0A878]/25 flex flex-col sm:flex-row items-center justify-center gap-6 text-center"
        >
          <span className="text-[11px] font-semibold tracking-[0.2em] uppercase text-[#30312C]/70">
            Official Booking Partners
          </span>
          <div className="flex items-center justify-center gap-4">
            <a
              href={airbnbPartner.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Book on Airbnb"
              title={airbnbPartner.label || 'Airbnb'}
              style={{ backgroundColor: airbnbPartner.badgeColor || '#FF385C' }}
              className="w-12 h-12 rounded-full flex items-center justify-center ring-2 ring-[#F7F3EA] shadow-[0_6px_18px_rgba(24,61,53,0.14)] transition-all duration-200 hover:-translate-y-0.5 hover:scale-105"
            >
              <Image
                src={airbnbPartner.logoSrc || '/images/logos/airbnb.svg'}
                alt="Airbnb"
                width={24}
                height={24}
                referrerPolicy="no-referrer"
                className="w-6 h-6 object-contain"
              />
            </a>

            <a
              href={bookingPartner.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Book on Booking.com"
              title={bookingPartner.label || 'Booking.com'}
              style={{ backgroundColor: bookingPartner.badgeColor || '#003580' }}
              className="w-12 h-12 rounded-full flex items-center justify-center ring-2 ring-[#F7F3EA] shadow-[0_6px_18px_rgba(24,61,53,0.14)] transition-all duration-200 hover:-translate-y-0.5 hover:scale-105"
            >
              <Image
                src={bookingPartner.logoSrc || '/images/logos/booking.svg'}
                alt="Booking.com"
                width={24}
                height={24}
                referrerPolicy="no-referrer"
                className="w-6 h-6 object-contain"
              />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
