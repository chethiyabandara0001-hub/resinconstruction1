'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Heart, Menu, X, Calendar } from 'lucide-react';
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
        return Math.max(120, heroEl.offsetTop + heroEl.offsetHeight - 86);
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
      {variant !== 'overlay' && (
        <div className="h-[86px] w-full shrink-0" aria-hidden="true" />
      )}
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
              ? 'bg-[#183D35]/78 backdrop-blur-md border-b border-white/15'
              : 'bg-gradient-to-b from-black/45 to-transparent border-b border-white/15'
            : 'bg-[#F7F3EA]/96 backdrop-blur-md border-b border-[#D0A878]/35 shadow-[0_8px_28px_rgba(24,61,53,0.08)]'
        }`}
      >
        <div className="max-w-[1260px] mx-auto px-6 h-[86px] flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <Link
            href="/"
            aria-label={`${PROPERTY_BRAND.name} home`}
            className={`font-display font-semibold text-[23px] sm:text-[26px] tracking-[-0.01em] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D0A878] rounded ${
              isOverlayStyle
                ? 'text-white hover:text-[#D0A878] drop-shadow-[0_1px_8px_rgba(0,0,0,0.45)]'
                : 'text-[#183D35] hover:text-[#30312C]'
            }`}
          >
            {PROPERTY_BRAND.name}
          </Link>

          {/* Zone 2: Clean Single-line Navigation Links (Desktop) */}
          <nav
            aria-label="Primary navigation"
            className="hidden lg:flex items-center justify-center gap-9"
          >
            <Link
              href="/accommodation"
              className={`text-[14px] font-medium tracking-[0.04em] uppercase transition-colors whitespace-nowrap shrink-0 ${
                isOverlayStyle
                  ? 'text-white/95 hover:text-[#D0A878] drop-shadow-[0_1px_6px_rgba(0,0,0,0.35)]'
                  : 'text-[#30312C] hover:text-[#183D35]'
              }`}
            >
              Accommodation
            </Link>
            <Link
              href="/gallery"
              className={`text-[14px] font-medium tracking-[0.04em] uppercase transition-colors whitespace-nowrap shrink-0 ${
                isOverlayStyle
                  ? 'text-white/95 hover:text-[#D0A878] drop-shadow-[0_1px_6px_rgba(0,0,0,0.35)]'
                  : 'text-[#30312C] hover:text-[#183D35]'
              }`}
            >
              Gallery
            </Link>
            <Link
              href="/experiences"
              className={`text-[14px] font-medium tracking-[0.04em] uppercase transition-colors whitespace-nowrap shrink-0 ${
                isOverlayStyle
                  ? 'text-white/95 hover:text-[#D0A878] drop-shadow-[0_1px_6px_rgba(0,0,0,0.35)]'
                  : 'text-[#30312C] hover:text-[#183D35]'
              }`}
            >
              Experiences
            </Link>
            <Link
              href="/contact"
              className={`text-[14px] font-medium tracking-[0.04em] uppercase transition-colors whitespace-nowrap shrink-0 ${
                isOverlayStyle
                  ? 'text-white/95 hover:text-[#D0A878] drop-shadow-[0_1px_6px_rgba(0,0,0,0.35)]'
                  : 'text-[#30312C] hover:text-[#183D35]'
              }`}
            >
              Contact
            </Link>
          </nav>

          {/* Zone 3: Primary Booking CTA (Desktop) */}
          <div className="hidden lg:flex items-center gap-4 shrink-0">
            {savedIds.length > 0 && (
              <Link
                href="/saved"
                aria-label={`Saved shortlist (${savedIds.length} saved)`}
                className={`relative inline-flex items-center justify-center transition-colors p-2 rounded-lg shrink-0 ${
                  isOverlayStyle
                    ? 'text-white hover:text-[#D0A878]'
                    : 'text-[#183D35] hover:text-[#30312C]'
                }`}
              >
                <Heart className="w-[19px] h-[19px] stroke-[1.7] fill-[#D0A878] text-[#D0A878]" />
                <span
                  data-testid="wishlist-count"
                  className={`ml-1.5 text-[12px] font-semibold tabular-nums ${
                    isOverlayStyle ? 'text-white' : 'text-[#183D35]'
                  }`}
                >
                  {savedIds.length}
                </span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => openInquiryModal(null)}
              className={`inline-flex items-center gap-2 text-[13px] font-semibold tracking-[0.08em] uppercase px-6 py-3 rounded-lg transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer ${
                isOverlayStyle
                  ? 'bg-[#D0A878] hover:bg-[#C39660] text-[#183D35] shadow-[0_6px_20px_rgba(0,0,0,0.28)]'
                  : 'bg-[#183D35] hover:bg-[#112B25] text-[#F7F3EA] shadow-[0_6px_18px_rgba(24,61,53,0.2)]'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              Book Direct
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="lg:hidden flex items-center gap-2">
            <Link
              href="/saved"
              aria-label={`Saved shortlist (${savedIds.length} saved)`}
              className={`inline-flex items-center justify-center w-10 h-10 ${
                isOverlayStyle ? 'text-white' : 'text-[#183D35]'
              }`}
            >
              <Heart
                className={`w-5 h-5 stroke-[1.7] ${
                  savedIds.length > 0 ? 'fill-[#D0A878] text-[#D0A878]' : ''
                }`}
              />
            </Link>
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className={`inline-flex items-center justify-center w-10 h-10 transition-colors cursor-pointer ${
                isOverlayStyle ? 'text-white' : 'text-[#183D35]'
              }`}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#F7F3EA] border-t border-[#D0A878]/35 px-6 py-7 flex flex-col gap-4 shadow-xl">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="font-display text-[20px] font-semibold text-[#183D35] hover:text-[#30312C] py-1"
            >
              Home
            </Link>
            <Link
              href="/accommodation"
              onClick={() => setMobileMenuOpen(false)}
              className="font-display text-[20px] font-semibold text-[#183D35] hover:text-[#30312C] py-1"
            >
              Accommodation
            </Link>
            <Link
              href="/gallery"
              onClick={() => setMobileMenuOpen(false)}
              className="font-display text-[20px] font-semibold text-[#183D35] hover:text-[#30312C] py-1"
            >
              Gallery
            </Link>
            <Link
              href="/experiences"
              onClick={() => setMobileMenuOpen(false)}
              className="font-display text-[20px] font-semibold text-[#183D35] hover:text-[#30312C] py-1"
            >
              Experiences
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="font-display text-[20px] font-semibold text-[#183D35] hover:text-[#30312C] py-1"
            >
              Contact
            </Link>
            <Link
              href="/saved"
              onClick={() => setMobileMenuOpen(false)}
              className="inline-flex items-center gap-2 text-[14px] font-medium text-[#30312C] hover:text-[#183D35] py-1"
            >
              <Heart className="w-4 h-4 stroke-[1.7] text-[#D0A878]" />
              Saved Shortlist ({savedIds.length})
            </Link>
            <div className="pt-4 border-t border-[#D0A878]/30">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openInquiryModal(null);
                }}
                className="w-full h-12 rounded-lg bg-[#183D35] hover:bg-[#112B25] text-[#F7F3EA] text-[13px] font-semibold tracking-[0.08em] uppercase transition-colors cursor-pointer"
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
