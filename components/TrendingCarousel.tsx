'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { motion } from 'motion/react';
import { useVilla } from '@/components/VillaProvider';
import { useGsapReveal } from '@/lib/gsap';

export function TrendingCarousel() {
  const { siteContent } = useVilla();
  const EXPERIENCES = siteContent.experiences;
  const PROPERTY_BRAND = siteContent.brand;
  const sectionRef = useRef<HTMLElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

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
    if (isPaused || isDragging) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % total);
    }, 4400);
    return () => window.clearInterval(timer);
  }, [isPaused, isDragging, total]);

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

  return (
    <section
      ref={sectionRef}
      id="introduction"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative w-full bg-[#EDF6F2] border-b border-[#D5EAE0] py-16 md:py-24 overflow-hidden"
    >
      <div className="max-w-[1220px] mx-auto px-6">
        {/* Introduction Section Copy */}
        <div
          data-gsap="stagger-group"
          className="flex flex-col items-center text-center mb-12 max-w-[680px] mx-auto"
        >
          <p
            data-gsap="stagger-item"
            className="text-[13px] font-semibold text-[#178563] tracking-[0.05em] mb-2.5"
          >
            {PROPERTY_BRAND.intro.eyebrow}
          </p>
          <h2
            data-gsap="stagger-item"
            className="font-display font-semibold text-[30px] sm:text-[36px] md:text-[40px] leading-[1.18] tracking-[-0.02em] text-[#14332A] text-balance"
          >
            {PROPERTY_BRAND.intro.heading}
          </h2>
          <p
            data-gsap="stagger-item"
            className="text-[15px] md:text-[16px] text-[#415F55] leading-[1.7] mt-4 max-w-[600px]"
          >
            {PROPERTY_BRAND.intro.description}
          </p>
        </div>

        {/* 3-Card Centered Draggable Coverflow Stage in Clean Light Framing */}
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
            className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-full bg-white border border-[#D5EAE0] text-[#14332A] hover:border-[#178563] hover:text-[#178563] shadow-sm transition-colors absolute left-2 md:left-4 z-30 cursor-pointer"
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
                  className="absolute w-[86%] sm:w-[64%] md:w-[48%] lg:w-[46%] max-w-[580px] h-[330px] sm:h-[390px] md:h-[430px] rounded-xl overflow-hidden bg-white border border-[#D5EAE0] shadow-[0_16px_38px_rgba(20,51,42,0.14)]"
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
                      className="group block w-full h-full relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#178563]"
                    >
                      <Image
                        src={item.image}
                        alt={item.alt}
                        fill
                        draggable={false}
                        sizes="(max-width: 768px) 86vw, 580px"
                        className="object-cover brightness-[1.1] saturate-[1.24] contrast-[1.04] transition-all duration-700 ease-out group-hover:scale-[1.03] group-hover:brightness-[1.14] group-hover:saturate-[1.3]"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-[#0D2E25]/72 via-[#0D2E25]/24 to-transparent"
                      />
                      <div className="absolute inset-x-0 bottom-0 px-6 pb-5 flex flex-col justify-end text-left">
                        <span className="text-[12px] font-medium text-[#FFE8B6] drop-shadow-[0_1px_4px_rgba(0,0,0,0.4)]">
                          {item.regionLabel}
                        </span>
                        <span className="font-display font-semibold text-[22px] md:text-[24px] leading-tight text-white mt-0.5 drop-shadow-[0_2px_8px_rgba(0,0,0,0.35)]">
                          {item.name}
                        </span>
                        <span className="text-[13px] text-white/95 mt-1 line-clamp-2 drop-shadow-[0_1px_6px_rgba(0,0,0,0.35)]">
                          {item.description}
                        </span>
                      </div>
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Focus ${item.name}`}
                      className="block w-full h-full relative text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#178563]"
                    >
                      <Image
                        src={item.image}
                        alt={item.alt}
                        fill
                        draggable={false}
                        sizes="(max-width: 768px) 60vw, 440px"
                        className="object-cover brightness-[1.1] saturate-[1.24] contrast-[1.04]"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-x-0 bottom-0 h-[40%] bg-gradient-to-t from-[#0D2E25]/68 via-[#0D2E25]/22 to-transparent"
                      />
                      <div className="absolute inset-x-0 bottom-0 px-5 pb-4 flex flex-col justify-end">
                        <span className="text-[12px] text-[#FFE8B6]">
                          {item.regionLabel}
                        </span>
                        <span className="font-display font-semibold text-[19px] leading-tight text-white mt-0.5 truncate">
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
            className="hidden sm:inline-flex items-center justify-center w-11 h-11 rounded-full bg-white border border-[#D5EAE0] text-[#14332A] hover:border-[#178563] hover:text-[#178563] shadow-sm transition-colors absolute right-2 md:right-4 z-30 cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Pagination Controls */}
        <div className="mt-7 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={goPrev}
            aria-label="Previous destination"
            className="sm:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-white border border-[#D5EAE0] text-[#14332A]"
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
                    ? 'w-7 bg-[#178563]'
                    : 'w-2 bg-[#95C9B5] hover:bg-[#178563]/75'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={goNext}
            aria-label="Next destination"
            className="sm:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-white border border-[#D5EAE0] text-[#14332A]"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
