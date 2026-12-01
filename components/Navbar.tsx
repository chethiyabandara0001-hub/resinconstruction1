'use client';

import React, { useState } from 'react';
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

  const isOverlay = variant === 'overlay';

  return (
    <header
      className={`w-full z-40 transition-colors ${
        isOverlay
          ? 'relative bg-transparent border-b border-white/20'
          : 'sticky top-0 bg-[#FFFEFA]/95 backdrop-blur-md border-b border-[#D5EAE0]'
      }`}
    >
      <div className="max-w-[1220px] mx-auto px-6 h-[82px] flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <Link
          href="/"
          aria-label={`${PROPERTY_BRAND.name} home`}
          className={`font-display font-bold text-[20px] sm:text-[22px] tracking-[-0.02em] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#178563]/40 rounded ${
            isOverlay
              ? 'text-white hover:text-white/90 drop-shadow-[0_1px_8px_rgba(10,36,28,0.45)]'
              : 'text-[#14332A] hover:text-[#178563]'
          }`}
        >
          {PROPERTY_BRAND.name}
        </Link>

        {/* Zone 2: Clean Single-line Navigation Links (Desktop) — Exact Order from Screenshot */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center justify-center gap-8"
        >
          <Link
            href="/about"
            className={`text-[15px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              isOverlay
                ? 'text-white hover:text-[#FFE8B6] drop-shadow-[0_1px_6px_rgba(10,36,28,0.4)]'
                : 'text-[#415F55] hover:text-[#178563]'
            }`}
          >
            About
          </Link>
          <Link
            href="/accommodation"
            className={`text-[15px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              isOverlay
                ? 'text-white hover:text-[#FFE8B6] drop-shadow-[0_1px_6px_rgba(10,36,28,0.4)]'
                : 'text-[#415F55] hover:text-[#178563]'
            }`}
          >
            Accommodation
          </Link>
          <Link
            href="/gallery"
            className={`text-[15px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              isOverlay
                ? 'text-white hover:text-[#FFE8B6] drop-shadow-[0_1px_6px_rgba(10,36,28,0.4)]'
                : 'text-[#415F55] hover:text-[#178563]'
            }`}
          >
            Gallery
          </Link>
          <Link
            href="/experiences"
            className={`text-[15px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              isOverlay
                ? 'text-white hover:text-[#FFE8B6] drop-shadow-[0_1px_6px_rgba(10,36,28,0.4)]'
                : 'text-[#415F55] hover:text-[#178563]'
            }`}
          >
            Experiences
          </Link>
          <Link
            href="/contact"
            className={`text-[15px] font-medium transition-colors whitespace-nowrap shrink-0 ${
              isOverlay
                ? 'text-white hover:text-[#FFE8B6] drop-shadow-[0_1px_6px_rgba(10,36,28,0.4)]'
                : 'text-[#415F55] hover:text-[#178563]'
            }`}
          >
            Contact
          </Link>
        </nav>

        {/* Zone 3: Primary Booking CTA (Desktop) */}
        <div className="hidden lg:flex items-center gap-4 shrink-0">
          {!isOverlay && savedIds.length > 0 && (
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
              isOverlay ? 'text-white' : 'text-[#14332A] hover:text-[#178563]'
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
              isOverlay ? 'text-white' : 'text-[#14332A] hover:text-[#178563]'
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
            href="/about"
            onClick={() => setMobileMenuOpen(false)}
            className="text-[15px] font-medium text-[#14332A] hover:text-[#178563] py-1"
          >
            About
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
  );
}
