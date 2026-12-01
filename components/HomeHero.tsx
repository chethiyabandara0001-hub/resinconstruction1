'use client';

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { useVilla } from '@/components/VillaProvider';
import { getGsap, GSAP_EASE, smoothScrollTo } from '@/lib/gsap';

export function HomeHero() {
  const { siteContent } = useVilla();
  const PROPERTY_BRAND = siteContent.brand;
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const chevronRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const { gsap, ScrollTrigger } = getGsap();

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: GSAP_EASE.luxury } });

      // Slow luxury Ken Burns scale-down on the hero backdrop
      if (backdropRef.current) {
        tl.fromTo(
          backdropRef.current,
          { scale: 1.14 },
          { scale: 1, duration: 2.2, ease: 'power3.out' },
          0
        );
      }

      // Staggered luxury entrance for hero eyebrow, title, description, buttons & tagline
      const revealItems = wrapper.querySelectorAll<HTMLElement>('[data-hero-reveal]');
      if (revealItems.length > 0) {
        tl.fromTo(
          revealItems,
          { opacity: 0, y: 32, filter: 'blur(4px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 1.05,
            stagger: 0.1,
            ease: GSAP_EASE.luxury,
            clearProps: 'filter',
          },
          0.12
        );
      }

      // Scroll indicator gentle float
      if (chevronRef.current) {
        gsap.to(chevronRef.current, {
          y: 7,
          duration: 1.35,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: 1.1,
        });
      }

      // Scroll-scrubbed luxury depth parallax on the hero backdrop
      if (backdropRef.current) {
        gsap.to(backdropRef.current, {
          yPercent: 12,
          scale: 1.06,
          ease: 'none',
          scrollTrigger: {
            trigger: wrapper,
            start: 'top top',
            end: 'bottom top',
            scrub: 0.9,
          },
        });
      }
    }, wrapper);

    const t = window.setTimeout(() => ScrollTrigger.refresh(), 180);
    return () => {
      window.clearTimeout(t);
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

  return (
    <div
      ref={wrapperRef}
      className="relative w-full min-h-screen h-screen flex flex-col justify-between overflow-hidden bg-[#1A2620]"
    >
      {/* Full-bleed Southern Sri Lanka Coastal Backdrop behind Header & Hero */}
      <div
        ref={backdropRef}
        className="absolute inset-0 z-0 will-change-transform"
      >
        <Image
          src={PROPERTY_BRAND.hero.heroImage}
          alt={PROPERTY_BRAND.hero.heroImageAlt}
          fill
          priority
          referrerPolicy="no-referrer"
          sizes="100vw"
          className="object-cover object-center brightness-[0.84]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#16231C]/50 via-[#16231C]/35 to-[#16231C]/65"
        />
      </div>

      {/* Transparent Overlay Header matching Reference Screenshot 2 */}
      <Navbar variant="overlay" />

      {/* Centered Hero Copy & CTAs */}
      <section
        aria-label="Talalla Beliatte Villa coastal hero view"
        className="relative z-10 flex-1 flex flex-col items-center justify-between px-6 pt-10 pb-16 sm:pb-20"
      >
        <div className="flex-1 flex flex-col items-center justify-center text-center max-w-[820px] mx-auto">
          <p
            data-hero-reveal
            className="text-[12px] sm:text-[13px] font-semibold tracking-[0.2em] text-white/90 uppercase mb-4"
          >
            {PROPERTY_BRAND.hero.eyebrow}
          </p>

          <h1
            data-hero-reveal
            className="font-display font-semibold text-[38px] sm:text-[50px] md:text-[58px] leading-[1.1] tracking-[-0.02em] text-white text-balance"
          >
            {PROPERTY_BRAND.hero.heading}
          </h1>

          <p
            data-hero-reveal
            className="text-[15px] sm:text-[17px] text-white/90 leading-[1.7] max-w-[600px] mt-5 mb-8"
          >
            {PROPERTY_BRAND.hero.description}
          </p>

          <div
            data-hero-reveal
            className="w-full sm:w-auto flex flex-col sm:flex-row items-center justify-center gap-3.5"
          >
            <Link
              href="/accommodation"
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#52745C] hover:bg-[#43614C] text-white text-[15px] font-medium inline-flex items-center justify-center transition-colors duration-200 whitespace-nowrap shadow-sm"
            >
              {PROPERTY_BRAND.hero.primaryCta}
            </Link>
            <Link
              href="/contact"
              className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-white hover:bg-[#F1F3EE] text-[#26352E] text-[15px] font-medium inline-flex items-center justify-center transition-colors duration-200 whitespace-nowrap shadow-sm"
            >
              {PROPERTY_BRAND.hero.secondaryCta}
            </Link>
          </div>
        </div>

        {/* Bottom Tagline + Circular Translucent Scroll Indicator matching Reference Screenshot 1 */}
        <div className="flex flex-col items-center gap-3.5 pt-6">
          <p
            data-hero-reveal
            className="text-[13px] sm:text-[14px] font-medium tracking-[0.04em] text-white/90"
          >
            {PROPERTY_BRAND.tagline}
          </p>
          <button
            ref={chevronRef}
            data-hero-reveal
            type="button"
            onClick={scrollToIntro}
            aria-label="Scroll to next section"
            className="w-11 h-11 rounded-full border border-white/35 bg-white/10 hover:bg-white/20 backdrop-blur-xs text-white inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronDown className="w-5 h-5 stroke-[1.7]" />
          </button>
        </div>
      </section>
    </div>
  );
}
