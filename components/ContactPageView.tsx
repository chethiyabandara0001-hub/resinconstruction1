'use client';

import React, { useRef } from 'react';
import { MapPin, Phone, Mail, MessageCircle, ExternalLink, Compass } from 'lucide-react';
import { buildWhatsAppUrl } from '@/lib/booking';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { BookingInquiryForm } from '@/components/BookingInquiryForm';
import { useVilla } from '@/components/VillaProvider';
import { useGsapReveal } from '@/lib/gsap';
import { isVerifiedPublicText } from '@/lib/propertyConfig';

export function ContactPageView() {
  const { siteContent } = useVilla();
  const PROPERTY_BRAND = siteContent.brand;
  const PROPERTY_CONTACT = siteContent.contact;
  const pageRef = useRef<HTMLDivElement | null>(null);
  useGsapReveal(pageRef);

  const whatsappHref = buildWhatsAppUrl(
    PROPERTY_CONTACT,
    `Hello ${PROPERTY_BRAND.name}, I would like to enquire about availability for an upcoming stay.`
  );

  const hasVerifiedAddress =
    PROPERTY_CONTACT.addressVerified && isVerifiedPublicText(PROPERTY_CONTACT.address);
  const hasVerifiedTelephone =
    PROPERTY_CONTACT.telephoneVerified && isVerifiedPublicText(PROPERTY_CONTACT.telephone);
  const hasVerifiedWhatsapp =
    Boolean(whatsappHref) && isVerifiedPublicText(PROPERTY_CONTACT.whatsappNumber);
  const hasVerifiedEmail =
    PROPERTY_CONTACT.emailVerified && isVerifiedPublicText(PROPERTY_CONTACT.email);

  return (
    <div ref={pageRef} className="min-h-screen bg-[#F7F3EA] text-[#30312C] flex flex-col">
      <Navbar variant="solid" />

      <main className="flex-1">
        {/* Header */}
        <section className="max-w-[1320px] mx-auto px-6 pt-16 pb-14 md:pt-22 md:pb-16">
          <div className="max-w-[780px]">
            <p
              data-gsap="hero-item"
              className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#183D35] mb-3 flex items-center gap-2.5"
            >
              <span className="inline-block w-7 h-[1px] bg-[#D0A878]" />
              Contact &amp; Reservations
            </p>
            <h1
              data-gsap="hero-item"
              className="font-display font-medium text-[36px] sm:text-[46px] md:text-[52px] leading-[1.1] tracking-[-0.015em] text-[#183D35] text-balance"
            >
              {PROPERTY_BRAND.contactSection.heading}
            </h1>
            <p
              data-gsap="hero-item"
              className="text-[15px] md:text-[16px] text-[#30312C]/80 leading-[1.8] mt-4 max-w-[660px]"
            >
              {PROPERTY_BRAND.contactSection.description}
            </p>
          </div>
        </section>

        {/* Contact Form + Property Contact Info Split */}
        <section
          id="enquiry"
          className="w-full bg-[#EFE9DC] border-y border-[#E2D9C8] py-16 md:py-24 px-6"
        >
          <div className="max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-10 lg:gap-14 items-start">
            {/* Booking & Availability Inquiry Form */}
            <div
              data-gsap="fade-up"
              className="bg-white border border-[#E2D9C8] rounded-2xl p-7 sm:p-10 shadow-[0_8px_28px_rgba(24,61,53,0.06)]"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#183D35] mb-2 flex items-center gap-2">
                <span className="inline-block w-5 h-[1px] bg-[#D0A878]" />
                Booking Enquiry
              </p>
              <h2 className="font-display font-medium text-[28px] sm:text-[32px] leading-tight text-[#183D35] mb-2">
                {PROPERTY_BRAND.reservationsSection.heading}
              </h2>
              <p className="text-[14px] text-[#30312C]/80 leading-relaxed mb-7">
                {PROPERTY_BRAND.reservationsSection.description}
              </p>

              <BookingInquiryForm variant="modal" />
            </div>

            {/* Direct Property Contact Details & Location */}
            <div data-gsap="stagger-group" className="space-y-6">
              <div
                data-gsap="stagger-item"
                className="bg-white border border-[#E2D9C8] rounded-2xl p-7 sm:p-9 space-y-6 shadow-[0_8px_28px_rgba(24,61,53,0.06)]"
              >
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#183D35] mb-1.5">
                    Property Sanctuary
                  </p>
                  <h2 className="font-display font-medium text-[26px] text-[#183D35] leading-tight">
                    {PROPERTY_CONTACT.officialName}
                  </h2>
                  <p className="text-[14px] text-[#30312C]/75 mt-1">
                    {PROPERTY_CONTACT.locationRegion}
                  </p>
                </div>

                <dl className="space-y-5 pt-5 border-t border-[#E2D9C8]">
                  <div className="flex items-start gap-3.5">
                    <MapPin className="w-5 h-5 text-[#D0A878] shrink-0 mt-0.5" />
                    <div>
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#62635C]">
                        Coastal Location
                      </dt>
                      <dd className="text-[14px] text-[#183D35] font-medium mt-0.5">
                        {hasVerifiedAddress
                          ? PROPERTY_CONTACT.address
                          : `${PROPERTY_CONTACT.locationRegion} · Exact directions provided upon reservation enquiry`}
                      </dd>
                    </div>
                  </div>

                  {hasVerifiedTelephone && (
                    <div className="flex items-start gap-3.5">
                      <Phone className="w-5 h-5 text-[#D0A878] shrink-0 mt-0.5" />
                      <div>
                        <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#62635C]">
                          Telephone
                        </dt>
                        <dd className="text-[14px] text-[#183D35] font-medium mt-0.5">
                          <a
                            href={`tel:${PROPERTY_CONTACT.telephone}`}
                            className="hover:text-[#D0A878] transition-colors"
                          >
                            {PROPERTY_CONTACT.telephone}
                          </a>
                        </dd>
                      </div>
                    </div>
                  )}

                  {hasVerifiedWhatsapp && (
                    <div className="flex items-start gap-3.5">
                      <MessageCircle className="w-5 h-5 text-[#D0A878] shrink-0 mt-0.5" />
                      <div>
                        <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#62635C]">
                          WhatsApp Concierge
                        </dt>
                        <dd className="text-[14px] text-[#183D35] mt-0.5">
                          <a
                            href={whatsappHref!}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#183D35] font-semibold hover:text-[#235347] transition-colors"
                          >
                            {PROPERTY_CONTACT.whatsappNumber}
                          </a>
                        </dd>
                      </div>
                    </div>
                  )}

                  {hasVerifiedEmail && (
                    <div className="flex items-start gap-3.5">
                      <Mail className="w-5 h-5 text-[#D0A878] shrink-0 mt-0.5" />
                      <div>
                        <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#62635C]">
                          Email Address
                        </dt>
                        <dd className="text-[14px] text-[#183D35] font-medium mt-0.5">
                          <a
                            href={`mailto:${PROPERTY_CONTACT.email}`}
                            className="hover:text-[#D0A878] transition-colors"
                          >
                            {PROPERTY_CONTACT.email}
                          </a>
                        </dd>
                      </div>
                    </div>
                  )}

                  {!hasVerifiedTelephone && !hasVerifiedWhatsapp && !hasVerifiedEmail && (
                    <div className="flex items-start gap-3.5">
                      <Compass className="w-5 h-5 text-[#D0A878] shrink-0 mt-0.5" />
                      <div>
                        <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#62635C]">
                          Direct Reservation Concierge
                        </dt>
                        <dd className="text-[14px] text-[#30312C]/80 mt-0.5 leading-relaxed">
                          Submit your stay enquiry via the reservation form and our property team
                          will respond directly with tailored availability and rate details.
                        </dd>
                      </div>
                    </div>
                  )}
                </dl>

                <div className="pt-4 border-t border-[#E2D9C8]">
                  <a
                    href={PROPERTY_CONTACT.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#183D35] hover:text-[#235347] transition-colors"
                  >
                    <ExternalLink className="w-4 h-4 text-[#D0A878]" />
                    Open Talalla / Beliwatta Region in Google Maps
                  </a>
                </div>
              </div>

              <div className="bg-[#183D35] text-[#F7F3EA] border border-[#D0A878]/35 rounded-2xl p-7 sm:p-9 shadow-[0_12px_32px_rgba(24,61,53,0.14)]">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#D0A878] mb-2">
                  Planning Your Visit
                </p>
                <h3 className="font-display font-medium text-[22px] text-[#F7F3EA] mb-2">
                  Arrival on the Southern Coast
                </h3>
                <p className="text-[14px] text-[#F7F3EA]/80 leading-[1.75]">
                  {PROPERTY_BRAND.name} is located in the tranquil Talalla / Beliwatta coastal
                  corridor of Sri Lanka&apos;s Southern Province. Private transfer options, exact
                  directions, and check-in guidance are shared upon reservation enquiry.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
