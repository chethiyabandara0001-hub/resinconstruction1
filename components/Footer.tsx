'use client';

import React from 'react';
import Link from 'next/link';
import { MapPin, Phone, Mail, ExternalLink } from 'lucide-react';
import { useVilla } from '@/components/VillaProvider';
import { isVerifiedPublicText } from '@/lib/propertyConfig';

interface FooterProps {
  stickyReveal?: boolean;
}

export function Footer({ stickyReveal = false }: FooterProps) {
  const { siteContent } = useVilla();
  const PROPERTY_BRAND = siteContent.brand;
  const PROPERTY_CONTACT = siteContent.contact;

  const hasVerifiedPhone =
    PROPERTY_CONTACT.telephoneVerified && isVerifiedPublicText(PROPERTY_CONTACT.telephone);
  const hasVerifiedEmail =
    PROPERTY_CONTACT.emailVerified && isVerifiedPublicText(PROPERTY_CONTACT.email);
  const hasVerifiedAddress =
    PROPERTY_CONTACT.addressVerified && isVerifiedPublicText(PROPERTY_CONTACT.address);

  return (
    <footer
      className={`w-full bg-[#183D35] text-[#F7F3EA] pt-20 pb-14 px-6 md:px-12 border-t border-[#D0A878]/25 ${
        stickyReveal ? 'relative z-10' : 'relative z-10'
      }`}
    >
      <div className="max-w-[1260px] mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-[1.8fr_1fr_1fr_1.2fr] gap-12 md:gap-8 pb-14 border-b border-[#D0A878]/20">
          {/* Brand, Description & Tagline */}
          <div className="flex flex-col justify-between gap-6">
            <div>
              <p className="text-[11px] font-semibold tracking-[0.22em] uppercase text-[#D0A878] mb-2">
                Southern Coast · Sri Lanka
              </p>
              <Link
                href="/"
                className="font-display font-semibold text-[28px] sm:text-[32px] leading-tight tracking-[-0.01em] text-[#FFFFFF] hover:text-[#D0A878] transition-colors inline-block w-fit"
              >
                {PROPERTY_BRAND.name}
              </Link>
              <p className="text-[14px] text-[#F7F3EA]/80 leading-[1.8] mt-4 max-w-[420px]">
                {PROPERTY_BRAND.footerDescription}
              </p>
            </div>
            <p className="font-display italic text-[17px] text-[#D0A878]">
              {PROPERTY_BRAND.tagline}
            </p>
          </div>

          {/* Explore Column */}
          <div className="flex flex-col gap-3.5">
            <h3 className="text-[12px] font-semibold tracking-[0.18em] uppercase text-[#D0A878] mb-1">
              Explore
            </h3>
            <Link
              href="/"
              className="text-[14px] text-[#F7F3EA]/85 hover:text-[#D0A878] transition-colors w-fit"
            >
              Home
            </Link>
            <Link
              href="/accommodation"
              className="text-[14px] text-[#F7F3EA]/85 hover:text-[#D0A878] transition-colors w-fit"
            >
              Accommodation
            </Link>
            <Link
              href="/gallery"
              className="text-[14px] text-[#F7F3EA]/85 hover:text-[#D0A878] transition-colors w-fit"
            >
              Gallery
            </Link>
            <Link
              href="/experiences"
              className="text-[14px] text-[#F7F3EA]/85 hover:text-[#D0A878] transition-colors w-fit"
            >
              Experiences
            </Link>
            <Link
              href="/booking"
              className="text-[14px] text-[#F7F3EA]/85 hover:text-[#D0A878] transition-colors w-fit"
            >
              Direct Reservations
            </Link>
          </div>

          {/* Guest Information Column */}
          <div className="flex flex-col gap-3.5">
            <h3 className="text-[12px] font-semibold tracking-[0.18em] uppercase text-[#D0A878] mb-1">
              Information
            </h3>
            <Link
              href="/contact"
              className="text-[14px] text-[#F7F3EA]/85 hover:text-[#D0A878] transition-colors w-fit"
            >
              Contact &amp; Directions
            </Link>
            <Link
              href="/saved"
              className="text-[14px] text-[#F7F3EA]/85 hover:text-[#D0A878] transition-colors w-fit"
            >
              Saved Shortlist
            </Link>
            <Link
              href="/privacy"
              className="text-left text-[14px] text-[#F7F3EA]/85 hover:text-[#D0A878] transition-colors w-fit"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="text-left text-[14px] text-[#F7F3EA]/85 hover:text-[#D0A878] transition-colors w-fit"
            >
              Terms &amp; Conditions
            </Link>
          </div>

          {/* Location & Direct Reservations Column */}
          <div className="flex flex-col gap-4">
            <h3 className="text-[12px] font-semibold tracking-[0.18em] uppercase text-[#D0A878] mb-0.5">
              Sanctuary Location
            </h3>
            <div className="space-y-3 text-[14px] text-[#F7F3EA]/85">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D0A878] shrink-0 mt-1" />
                <span>
                  {hasVerifiedAddress
                    ? PROPERTY_CONTACT.address
                    : PROPERTY_CONTACT.locationRegion}
                </span>
              </div>

              {hasVerifiedPhone && (
                <div className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#D0A878] shrink-0" />
                  <a
                    href={`tel:${PROPERTY_CONTACT.telephone}`}
                    className="hover:text-[#D0A878] transition-colors"
                  >
                    {PROPERTY_CONTACT.telephone}
                  </a>
                </div>
              )}

              {hasVerifiedEmail && (
                <div className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#D0A878] shrink-0" />
                  <a
                    href={`mailto:${PROPERTY_CONTACT.email}`}
                    className="hover:text-[#D0A878] transition-colors"
                  >
                    {PROPERTY_CONTACT.email}
                  </a>
                </div>
              )}
            </div>

            {PROPERTY_CONTACT.googleMapsUrl && (
              <a
                href={PROPERTY_CONTACT.googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#D0A878] hover:text-white transition-colors w-fit pt-1"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                View on Google Maps
              </a>
            )}

            {PROPERTY_CONTACT.socialLinks.length > 0 && (
              <div className="flex flex-wrap gap-4 pt-2">
                {PROPERTY_CONTACT.socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[13px] font-semibold text-[#D0A878] hover:text-white transition-colors"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[#F7F3EA]/65">
          <p>© {new Date().getFullYear()} {PROPERTY_BRAND.name}. All rights reserved.</p>
          <p className="text-[12px] tracking-[0.08em] uppercase text-[#D0A878]/85">
            Talalla · Beliwatta · Southern Province, Sri Lanka
          </p>
        </div>
      </div>
    </footer>
  );
}
