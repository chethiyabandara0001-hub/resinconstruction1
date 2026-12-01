'use client';

import React from 'react';
import Link from 'next/link';
import { useVilla } from '@/components/VillaProvider';

interface FooterProps {
  stickyReveal?: boolean;
}

export function Footer({ stickyReveal = false }: FooterProps) {
  const { siteContent, openLegalModal } = useVilla();
  const PROPERTY_BRAND = siteContent.brand;
  const PROPERTY_CONTACT = siteContent.contact;

  return (
    <footer
      className={`w-full bg-[#EDF6F2] text-[#14332A] pt-16 pb-12 px-6 md:px-12 border-t border-[#D5EAE0] ${
        stickyReveal ? 'relative z-10' : 'relative z-10'
      }`}
    >
      <div className="max-w-[1220px] mx-auto grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr] gap-12 md:gap-8">
        {/* Brand, Description & Copyright */}
        <div className="flex flex-col justify-between gap-8">
          <div>
            <Link
              href="/"
              className="font-display font-semibold text-[24px] leading-tight tracking-[-0.02em] text-[#14332A] hover:text-[#178563] transition-colors inline-block w-fit"
            >
              {PROPERTY_BRAND.name}
            </Link>
            <p className="text-[14px] text-[#415F55] leading-[1.7] mt-3.5 max-w-[440px]">
              {PROPERTY_BRAND.footerDescription}
            </p>
          </div>
          <p className="text-[13px] text-[#5F7B71]">
            © All Rights Reserved. {PROPERTY_BRAND.name}.
          </p>
        </div>

        {/* Explore Column */}
        <div className="flex flex-col gap-3">
          <h3 className="font-display text-[15px] font-semibold text-[#14332A] mb-1">
            Explore
          </h3>
          <Link
            href="/"
            className="text-[14px] text-[#415F55] hover:text-[#178563] transition-colors w-fit"
          >
            Home
          </Link>
          <Link
            href="/about"
            className="text-[14px] text-[#415F55] hover:text-[#178563] transition-colors w-fit"
          >
            About Us
          </Link>
          <Link
            href="/accommodation"
            className="text-[14px] text-[#415F55] hover:text-[#178563] transition-colors w-fit"
          >
            Accommodation
          </Link>
          <Link
            href="/gallery"
            className="text-[14px] text-[#415F55] hover:text-[#178563] transition-colors w-fit"
          >
            Gallery
          </Link>
          <Link
            href="/experiences"
            className="text-[14px] text-[#415F55] hover:text-[#178563] transition-colors w-fit"
          >
            Experiences
          </Link>
        </div>

        {/* Information Column */}
        <div className="flex flex-col gap-3">
          <h3 className="font-display text-[15px] font-semibold text-[#14332A] mb-1">
            Information
          </h3>
          <Link
            href="/contact"
            className="text-[14px] text-[#415F55] hover:text-[#178563] transition-colors w-fit"
          >
            Contact
          </Link>
          <Link
            href="/saved"
            className="text-[14px] text-[#415F55] hover:text-[#178563] transition-colors w-fit"
          >
            Shortlist
          </Link>
          <button
            type="button"
            onClick={() => openLegalModal('privacy')}
            className="text-left text-[14px] text-[#415F55] hover:text-[#178563] transition-colors w-fit cursor-pointer"
          >
            Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => openLegalModal('terms')}
            className="text-left text-[14px] text-[#415F55] hover:text-[#178563] transition-colors w-fit cursor-pointer"
          >
            Terms &amp; Conditions
          </button>
          {PROPERTY_CONTACT.socialLinks.length > 0 && (
            <div className="flex flex-wrap gap-4 pt-2">
              {PROPERTY_CONTACT.socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[14px] font-semibold text-[#178563] hover:text-[#14332A] transition-colors"
                >
                  {social.label}
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}
