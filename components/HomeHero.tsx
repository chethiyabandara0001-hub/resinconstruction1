'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { useVilla } from '@/components/VillaProvider';
import { getGsap, GSAP_EASE, smoothScrollTo } from '@/lib/gsap';

import { isValidCmsImageSrc } from '@/lib/imageUpload';

export function HomeHero() {
  const { siteContent } = useVilla();
  const PROPERTY_BRAND = siteContent.brand;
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
            duration: 0.85,
            stagger: 0.08,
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
      className="relative w-full min-h-screen h-screen flex flex-col justify-between overflow-hidden bg-[#0E332B]"
    >
      {/* Full-bleed Southern Sri Lanka Coastal Multi-Image Crossfade Backdrop */}
      <div className="absolute inset-0 z-0">
        {heroImages.map((src, idx) => {
          const isActive = idx === safeIndex;
          return (
            <div
              key={`${src}-${idx}`}
              aria-hidden={!isActive}
              className={`absolute inset-0 transition-opacity duration-700 ease-out ${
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
                className="object-cover object-center resort-photo-vivid"
              />
            </div>
          );
        })}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(255,250,224,0.22)_0%,transparent_58%)] pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-black/18 via-transparent to-black/28"
        />
      </div>

      {/* Transparent Overlay Header */}
      <Navbar variant="overlay" />

      {/* Centered Hero Copy & CTAs */}
      <section
        aria-label="Talalla Beliwatta Resort coastal hero view"
        className="relative z-10 flex-1 flex flex-col items-center justify-between px-6 pt-10 pb-16 sm:pb-20"
      >
        <div className="flex-1 flex flex-col items-center justify-center text-center max-w-[820px] mx-auto">
          <p
            data-hero-reveal
            className="text-[12px] sm:text-[13px] font-semibold tracking-[0.2em] text-[#FFE8B6] uppercase mb-4 drop-shadow-[0_1px_6px_rgba(10,36,28,0.45)]"
          >
            {PROPERTY_BRAND.hero.eyebrow}
          </p>

          <h1
            data-hero-reveal
            className="font-display font-semibold text-[38px] sm:text-[50px] md:text-[58px] leading-[1.1] tracking-[-0.02em] text-white text-balance drop-shadow-[0_2px_12px_rgba(10,36,28,0.42)]"
          >
            {PROPERTY_BRAND.hero.heading}
          </h1>

          <p
            data-hero-reveal
            className="text-[15px] sm:text-[17px] text-white/95 leading-[1.7] max-w-[600px] mt-5 mb-8 drop-shadow-[0_1px_8px_rgba(10,36,28,0.42)]"
          >
            {PROPERTY_BRAND.hero.description}
          </p>

          <div
            data-hero-reveal
            className="w-full sm:w-auto flex flex-col sm:flex-row items-center justify-center gap-3.5"
          >
            <Link
              href="/accommodation"
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#178563] hover:bg-[#116B4F] text-white text-[15px] font-medium inline-flex items-center justify-center transition-colors duration-200 whitespace-nowrap shadow-[0_6px_20px_rgba(14,74,56,0.35)]"
            >
              {PROPERTY_BRAND.hero.primaryCta}
            </Link>
            <Link
              href="/contact"
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-white hover:bg-[#EDF6F2] text-[#14332A] text-[15px] font-medium inline-flex items-center justify-center transition-colors duration-200 whitespace-nowrap shadow-[0_6px_18px_rgba(10,36,28,0.2)]"
            >
              {PROPERTY_BRAND.hero.secondaryCta}
            </Link>
          </div>
        </div>

        {/* Bottom Tagline, Multi-Image Slide Controls & Scroll Indicator */}
        <div className="flex flex-col items-center gap-3.5 pt-6">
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
                className="w-7 h-7 rounded-lg border border-white/40 bg-black/30 hover:bg-black/45 text-white inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-1.5">
                {heroImages.map((src, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <button
                      key={`indicator-${src}-${idx}`}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`Show hero image ${idx + 1} of ${imageCount}`}
                      aria-current={isActive ? 'true' : undefined}
                      className={`h-[3px] transition-all duration-300 cursor-pointer ${
                        isActive
                          ? 'w-8 bg-white'
                          : 'w-4 bg-white/45 hover:bg-white/75'
                      }`}
                    />
                  );
                })}
              </div>
              <button
                type="button"
                onClick={showNextSlide}
                aria-label="Next hero image"
                className="w-7 h-7 rounded-lg border border-white/40 bg-black/30 hover:bg-black/45 text-white inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          <p
            data-hero-reveal
            className="text-[13px] sm:text-[14px] font-medium tracking-[0.04em] text-white drop-shadow-[0_1px_6px_rgba(10,36,28,0.45)]"
          >
            {PROPERTY_BRAND.tagline}
          </p>
          <button
            data-hero-reveal
            type="button"
            onClick={scrollToIntro}
            aria-label="Scroll to next section"
            className="w-11 h-11 rounded-full border border-white/45 bg-black/25 hover:bg-black/40 text-white inline-flex items-center justify-center transition-transform duration-200 hover:translate-y-0.5 cursor-pointer"
          >
            <ChevronDown className="w-5 h-5 stroke-[1.7]" />
          </button>
        </div>
      </section>
    </div>
  );
}
