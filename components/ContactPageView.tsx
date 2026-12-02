'use client';

import React, { useRef } from 'react';
import { MapPin, Phone, Mail, MessageCircle, ExternalLink } from 'lucide-react';
import { buildWhatsAppUrl } from '@/lib/booking';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { BookingInquiryForm } from '@/components/BookingInquiryForm';
import { useVilla } from '@/components/VillaProvider';
import { useGsapReveal } from '@/lib/gsap';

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

  return (
    <div ref={pageRef} className="min-h-screen bg-[#FFFEFA] text-[#14332A] flex flex-col">
      <Navbar variant="solid" />

      <main className="flex-1">
        {/* Header */}
        <section className="max-w-[1220px] mx-auto px-6 pt-14 pb-12 md:pt-20 md:pb-14">
          <div className="max-w-[740px]">
            <p
              data-gsap="hero-item"
              className="text-[13px] font-semibold text-[#178563] tracking-[0.05em] mb-2"
            >
              Contact &amp; Reservations
            </p>
            <h1
              data-gsap="hero-item"
              className="font-display font-semibold text-[34px] sm:text-[42px] md:text-[46px] leading-[1.14] tracking-[-0.02em] text-[#14332A] text-balance"
            >
              {PROPERTY_BRAND.contactSection.heading}
            </h1>
            <p
              data-gsap="hero-item"
              className="text-[15px] md:text-[16px] text-[#415F55] leading-[1.75] mt-4 max-w-[640px]"
            >
              {PROPERTY_BRAND.contactSection.description}
            </p>
          </div>
        </section>

        {/* Contact Form + Property Contact Info Split */}
        <section
          id="enquiry"
          className="w-full bg-[#EDF6F2] border-y border-[#D5EAE0] py-16 md:py-24 px-6"
        >
          <div className="max-w-[1220px] mx-auto grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-10 lg:gap-14 items-start">
            {/* Booking & Availability Inquiry Form */}
            <div
              data-gsap="fade-up"
              className="bg-white border border-[#D5EAE0] rounded-2xl p-7 sm:p-10 shadow-[0_4px_16px_rgba(20,51,42,0.05)]"
            >
              <p className="text-[13px] font-semibold text-[#178563] mb-1.5">
                Booking Enquiry
              </p>
              <h2 className="font-display font-semibold text-[26px] sm:text-[30px] leading-tight text-[#14332A] mb-2">
                {PROPERTY_BRAND.reservationsSection.heading}
              </h2>
              <p className="text-[14px] text-[#415F55] leading-relaxed mb-7">
                {PROPERTY_BRAND.reservationsSection.description}
              </p>

              <BookingInquiryForm variant="modal" />
            </div>

            {/* Direct Property Contact Details & Location */}
            <div data-gsap="stagger-group" className="space-y-6">
              <div
                data-gsap="stagger-item"
                className="bg-white border border-[#D5EAE0] rounded-2xl p-7 sm:p-9 space-y-6 shadow-[0_4px_16px_rgba(20,51,42,0.05)]"
              >
                <div>
                  <p className="text-[13px] font-semibold text-[#178563] mb-1">
                    Property Details
                  </p>
                  <h2 className="font-display font-semibold text-[24px] text-[#14332A] leading-tight">
                    {PROPERTY_CONTACT.officialName}
                  </h2>
                  <p className="text-[14px] text-[#415F55] mt-1">
                    {PROPERTY_CONTACT.locationRegion}
                  </p>
                </div>

                <dl className="space-y-5 pt-4 border-t border-[#D5EAE0]">
                  <div className="flex items-start gap-3.5">
                    <MapPin className="w-5 h-5 text-[#178563] shrink-0 mt-0.5" />
                    <div>
                      <dt className="text-[12px] font-semibold text-[#5F7B71]">
                        Property Address
                      </dt>
                      <dd className="text-[14px] text-[#14332A] mt-0.5">
                        {PROPERTY_CONTACT.address}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Phone className="w-5 h-5 text-[#178563] shrink-0 mt-0.5" />
                    <div>
                      <dt className="text-[12px] font-semibold text-[#5F7B71]">
                        Telephone
                      </dt>
                      <dd className="text-[14px] text-[#14332A] mt-0.5">
                        {PROPERTY_CONTACT.telephoneVerified ? (
                          <a
                            href={`tel:${PROPERTY_CONTACT.telephone}`}
                            className="hover:text-[#178563] transition-colors"
                          >
                            {PROPERTY_CONTACT.telephone}
                          </a>
                        ) : (
                          PROPERTY_CONTACT.telephone
                        )}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <MessageCircle className="w-5 h-5 text-[#178563] shrink-0 mt-0.5" />
                    <div>
                      <dt className="text-[12px] font-semibold text-[#5F7B71]">
                        WhatsApp
                      </dt>
                      <dd className="text-[14px] text-[#14332A] mt-0.5">
                        {whatsappHref ? (
                          <a
                            href={whatsappHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#178563] font-semibold hover:text-[#116B4F] transition-colors"
                          >
                            {PROPERTY_CONTACT.whatsappNumber}
                          </a>
                        ) : (
                          PROPERTY_CONTACT.whatsappNumber
                        )}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <Mail className="w-5 h-5 text-[#178563] shrink-0 mt-0.5" />
                    <div>
                      <dt className="text-[12px] font-semibold text-[#5F7B71]">
                        Email Address
                      </dt>
                      <dd className="text-[14px] text-[#14332A] mt-0.5">
                        {PROPERTY_CONTACT.emailVerified ? (
                          <a
                            href={`mailto:${PROPERTY_CONTACT.email}`}
                            className="hover:text-[#178563] transition-colors"
                          >
                            {PROPERTY_CONTACT.email}
                          </a>
                        ) : (
                          PROPERTY_CONTACT.email
                        )}
                      </dd>
                    </div>
                  </div>
                </dl>

                <div className="pt-4 border-t border-[#D5EAE0]">
                  <a
                    href={PROPERTY_CONTACT.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[14px] font-semibold text-[#178563] hover:text-[#116B4F] transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Open Talalla / Beliwatta Region in Google Maps
                  </a>
                </div>
              </div>

              <div className="bg-white border border-[#D5EAE0] rounded-2xl p-7 sm:p-9 shadow-[0_4px_16px_rgba(20,51,42,0.05)]">
                <p className="text-[13px] font-semibold text-[#178563] mb-2">
                  Planning Your Visit
                </p>
                <p className="text-[14px] text-[#415F55] leading-[1.75]">
                  {PROPERTY_BRAND.name} is located in the Talalla / Beliwatta area of Sri
                  Lanka&apos;s Southern Province. Exact street directions and arrival instructions
                  are confirmed directly upon reservation enquiry.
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
