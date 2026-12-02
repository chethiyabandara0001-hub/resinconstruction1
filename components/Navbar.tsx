'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Heart, Menu, X } from 'lucide-react';
import { useVilla } from '@/components/VillaProvider';

interface NavbarProps {
  variant?: 'overlay' | 'solid';
}

export function Navbar({ variant = 'solid' }: NavbarProps) {
  const { siteContent, savedIds, openInquiryModal } = useVilla();
  const PROPERTY_BRAND = siteContent.brand;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [isPastHero, setIsPastHero] = useState(false);
  const [isScrolledInHero, setIsScrolledInHero] = useState(false);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    const getHeroThreshold = () => {
      const heroEl = document.querySelector<HTMLElement>('[data-hero-section]');
      if (heroEl) {
        return Math.max(120, heroEl.offsetTop + heroEl.offsetHeight - 82);
      }
      return Math.max(220, Math.min(window.innerHeight * 0.55, 420));
    };

    const handleScroll = () => {
      const currentY = Math.max(0, window.scrollY);
      const prevY = lastScrollYRef.current;
      const delta = currentY - prevY;
      const heroThreshold = getHeroThreshold();

      setIsScrolledInHero(currentY > 24 && currentY < heroThreshold);

      if (currentY < heroThreshold) {
        // Inside the hero section: always keep header visible
        setIsPastHero(false);
        setIsVisible(true);
      } else {
        // Past the hero section: hide when scrolling down, show back when scrolling upwards
        setIsPastHero(true);
        if (delta > 5) {
          setIsVisible(false);
          setMobileMenuOpen(false);
        } else if (delta < -5) {
          setIsVisible(true);
        }
      }

      lastScrollYRef.current = currentY;
    };

    lastScrollYRef.current = Math.max(0, window.scrollY);
    handleScroll();

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  // Use transparent overlay styling only when variant="overlay" AND still inside the hero section
  const isOverlayStyle = variant === 'overlay' && !isPastHero;

  return (
    <>
      <div className="h-[82px] w-full shrink-0" aria-hidden="true" />
      <header
        data-header-visible={isVisible ? 'true' : 'false'}
        data-header-past-hero={isPastHero ? 'true' : 'false'}
        className={`fixed top-0 left-0 right-0 w-full z-50 transition-all duration-300 ease-out ${
          isVisible || mobileMenuOpen
            ? 'translate-y-0 opacity-100'
            : '-translate-y-full opacity-0 pointer-events-none'
        } ${
          isOverlayStyle
            ? isScrolledInHero
              ? 'bg-[#0E332B]/45 backdrop-blur-md border-b border-white/20'
              : 'bg-transparent border-b border-white/20'
            : 'bg-[#FFFEFA]/98 backdrop-blur-md border-b border-[#D5EAE0] shadow-[0_4px_20px_rgba(20,51,42,0.06)]'
        }`}
      >
        <div className="max-w-[1220px] mx-auto px-6 h-[82px] flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            href="/"
            aria-label={`${PROPERTY_BRAND.name} home`}
            className={`font-display font-bold text-[20px] sm:text-[22px] tracking-[-0.02em] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#178563]/40 rounded ${
              isOverlayStyle
                ? 'text-white hover:text-white/90 drop-shadow-[0_1px_8px_rgba(10,36,28,0.45)]'
                : 'text-[#14332A] hover:text-[#178563]'
            }`}
          >
            {PROPERTY_BRAND.name}
          </Link>

          {/* Zone 2: Clean Single-line Navigation Links (Desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center justify-center gap-8"
          >
            <Link
              href="/accommodation"
              className={`text-[15px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                isOverlayStyle
                  ? 'text-white hover:text-[#FFE8B6] drop-shadow-[0_1px_6px_rgba(10,36,28,0.4)]'
                  : 'text-[#415F55] hover:text-[#178563]'
              }`}
            >
              Accommodation
            </Link>
            <Link
              href="/gallery"
              className={`text-[15px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                isOverlayStyle
                  ? 'text-white hover:text-[#FFE8B6] drop-shadow-[0_1px_6px_rgba(10,36,28,0.4)]'
                  : 'text-[#415F55] hover:text-[#178563]'
              }`}
            >
              Gallery
            </Link>
            <Link
              href="/experiences"
              className={`text-[15px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                isOverlayStyle
                  ? 'text-white hover:text-[#FFE8B6] drop-shadow-[0_1px_6px_rgba(10,36,28,0.4)]'
                  : 'text-[#415F55] hover:text-[#178563]'
              }`}
            >
              Experiences
            </Link>
            <Link
              href="/contact"
              className={`text-[15px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                isOverlayStyle
                  ? 'text-white hover:text-[#FFE8B6] drop-shadow-[0_1px_6px_rgba(10,36,28,0.4)]'
                  : 'text-[#415F55] hover:text-[#178563]'
              }`}
            >
              Contact
            </Link>
          </nav>

          {/* Zone 3: Primary Booking CTA (Desktop) */}
          <div className="hidden lg:flex items-center gap-4 shrink-0">
            {!isOverlayStyle && savedIds.length > 0 && (
              <Link
                href="/saved"
                aria-label={`Saved shortlist (${savedIds.length} saved)`}
                className="relative inline-flex items-center justify-center text-[#415F55] hover:text-[#178563] transition-colors p-2 rounded-lg shrink-0"
              >
                <Heart className="w-[19px] h-[19px] stroke-[1.7] fill-[#178563] text-[#178563]" />
                <span
                  data-testid="wishlist-count"
                  className="ml-1.5 text-[12px] font-medium text-[#14332A] tabular-nums"
                >
                  {savedIds.length}
                </span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => openInquiryModal(null)}
              className="bg-[#178563] hover:bg-[#116B4F] text-white text-[15px] font-medium px-6 py-3 rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[0_4px_14px_rgba(23,133,99,0.28)]"
            >
              Check Availability
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="lg:hidden flex items-center gap-2">
            <Link
              href="/saved"
              aria-label={`Saved shortlist (${savedIds.length} saved)`}
              className={`inline-flex items-center justify-center w-10 h-10 ${
                isOverlayStyle ? 'text-white' : 'text-[#14332A] hover:text-[#178563]'
              }`}
            >
              <Heart
                className={`w-5 h-5 stroke-[1.7] ${
                  savedIds.length > 0 ? 'fill-[#178563] text-[#178563]' : ''
                }`}
              />
            </Link>
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className={`inline-flex items-center justify-center w-10 h-10 transition-colors cursor-pointer ${
                isOverlayStyle ? 'text-white' : 'text-[#14332A] hover:text-[#178563]'
              }`}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#FFFEFA] border-t border-[#D5EAE0] px-6 py-6 flex flex-col gap-4 shadow-sm">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="text-[15px] font-medium text-[#14332A] hover:text-[#178563] py-1"
            >
              Home
            </Link>
            <Link
              href="/accommodation"
              onClick={() => setMobileMenuOpen(false)}
              className="text-[15px] font-medium text-[#14332A] hover:text-[#178563] py-1"
            >
              Accommodation
            </Link>
            <Link
              href="/gallery"
              onClick={() => setMobileMenuOpen(false)}
              className="text-[15px] font-medium text-[#14332A] hover:text-[#178563] py-1"
            >
              Gallery
            </Link>
            <Link
              href="/experiences"
              onClick={() => setMobileMenuOpen(false)}
              className="text-[15px] font-medium text-[#14332A] hover:text-[#178563] py-1"
            >
              Experiences
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="text-[15px] font-medium text-[#14332A] hover:text-[#178563] py-1"
            >
              Contact
            </Link>
            <Link
              href="/saved"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center gap-2 text-[15px] font-medium text-[#14332A] hover:text-[#178563] py-1"
            >
              <Heart className="w-4 h-4 stroke-[1.7] text-[#178563]" />
              Saved Shortlist ({savedIds.length})
            </Link>
            <div className="pt-3 border-t border-[#D5EAE0]">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openInquiryModal(null);
                }}
                className="w-full h-11 rounded-xl bg-[#178563] hover:bg-[#116B4F] text-white text-[15px] font-medium transition-colors cursor-pointer"
              >
                Check Availability
              </button>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
