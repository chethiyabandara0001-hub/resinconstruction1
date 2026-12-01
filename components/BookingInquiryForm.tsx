'use client';

import React, { useState } from 'react';
import { CheckCircle2, Copy, Check, Mail, MessageCircle } from 'lucide-react';
import {
  validateBookingInquiry,
  calculateNights,
  formatInquirySummary,
  buildWhatsAppUrl,
  buildMailtoUrl,
  getTodayIsoDate,
} from '@/lib/booking';
import { useVilla } from '@/components/VillaProvider';

interface BookingInquiryFormProps {
  defaultAccommodationName?: string | null;
  variant?: 'modal' | 'dark';
  onClose?: () => void;
}

export function BookingInquiryForm({
  defaultAccommodationName,
  variant = 'modal',
  onClose,
}: BookingInquiryFormProps) {
  const { siteContent, openLegalModal } = useVilla();
  const ACCOMMODATIONS = siteContent.accommodations;
  const PROPERTY_BRAND = siteContent.brand;
  const PROPERTY_CONTACT = siteContent.contact;
  const todayIso = getTodayIsoDate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [checkIn, setCheckIn] = useState('');
  const [checkOut, setCheckOut] = useState('');
  const [guests, setGuests] = useState('2');
  const [accommodationName, setAccommodationName] = useState(
    defaultAccommodationName ?? ''
  );
  const [specialRequests, setSpecialRequests] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submittedSummary, setSubmittedSummary] = useState<string | null>(null);
  const [submittedNights, setSubmittedNights] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const liveNights = calculateNights(checkIn, checkOut);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const input = {
      fullName,
      email,
      contactNumber,
      checkIn,
      checkOut,
      guests,
      accommodationName,
      specialRequests,
    };
    const res = validateBookingInquiry(input, todayIso);
    if (!res.valid) {
      setErrors(res.errors);
      return;
    }
    setErrors({});
    setSubmittedNights(res.nights);
    setSubmittedSummary(formatInquirySummary(input, res.nights));
  };

  const handleCopy = async () => {
    if (!submittedSummary) return;
    try {
      await navigator.clipboard.writeText(submittedSummary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  const handleReset = () => {
    setSubmittedSummary(null);
    setSubmittedNights(null);
    setCopied(false);
  };

  const labelClass = 'block text-[13px] font-medium text-[#14332A] mb-1.5';
  const inputClass =
    'w-full h-11 px-3.5 rounded-lg border border-[#D5EAE0] bg-[#FFFEFA] text-[#14332A] text-[14px] placeholder:text-[#5F7B71] focus:outline-none focus:bg-white focus:border-[#178563] focus:ring-2 focus:ring-[#178563]/15 transition-colors';
  const errorClass = 'mt-1 text-[12px] text-red-700';

  if (submittedSummary) {
    const whatsappHref = buildWhatsAppUrl(PROPERTY_CONTACT, submittedSummary);
    const mailtoHref = buildMailtoUrl(
      PROPERTY_CONTACT,
      `Stay Enquiry — ${PROPERTY_BRAND.name} (${checkIn} to ${checkOut})`,
      submittedSummary
    );

    return (
      <div
        data-testid="booking-inquiry-confirmation"
        className="py-6 flex flex-col items-center text-center gap-4 text-[#14332A]"
      >
        <div className="w-12 h-12 rounded-full bg-[#E0F4EC] text-[#178563] flex items-center justify-center">
          <CheckCircle2 className="w-7 h-7 stroke-[1.7]" />
        </div>
        <h3
          id="inquiry-modal-title"
          className="font-display font-semibold text-[26px] sm:text-[28px] leading-tight text-[#14332A]"
        >
          Enquiry Received for Review
        </h3>
        <p className="text-[14px] max-w-[460px] leading-relaxed text-[#415F55]">
          Thank you, <span className="font-semibold text-[#14332A]">{fullName.trim()}</span>. Your
          stay enquiry for{' '}
          <span className="tabular-nums font-medium text-[#14332A]">
            {checkIn} to {checkOut}
            {submittedNights
              ? ` (${submittedNights} ${submittedNights === 1 ? 'night' : 'nights'})`
              : ''}
          </span>{' '}
          is ready. Please note this is an availability enquiry and not an automatic reservation
          confirmation—{PROPERTY_BRAND.name} confirms availability and rates directly.
        </p>

        <pre className="w-full text-left text-[13px] leading-relaxed whitespace-pre-wrap p-4 rounded-xl bg-[#FFFEFA] border border-[#D5EAE0] text-[#14332A]">
          {submittedSummary}
        </pre>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 text-[14px] font-medium px-5 py-2.5 rounded-lg bg-[#178563] hover:bg-[#116B4F] text-white transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Enquiry Copied' : 'Copy Enquiry Details'}
          </button>

          {whatsappHref && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[14px] font-medium px-5 py-2.5 rounded-lg bg-white border border-[#D5EAE0] hover:border-[#178563] text-[#14332A] transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#178563]" />
              Send via WhatsApp
            </a>
          )}

          {mailtoHref && (
            <a
              href={mailtoHref}
              className="inline-flex items-center gap-2 text-[14px] font-medium px-5 py-2.5 rounded-lg bg-white border border-[#D5EAE0] hover:border-[#178563] text-[#14332A] transition-colors"
            >
              <Mail className="w-4 h-4 text-[#178563]" />
              Send via Email
            </a>
          )}
        </div>

        {!whatsappHref && !mailtoHref && (
          <p className="text-[12px] max-w-[440px] leading-relaxed text-[#5F7B71]">
            Direct email and WhatsApp dispatch links activate automatically once the property owner
            adds verified contact details in the site configuration.
          </p>
        )}

        <div className="flex items-center gap-5 pt-2">
          <button
            type="button"
            onClick={handleReset}
            className="text-[13px] font-semibold text-[#178563] hover:text-[#116B4F] underline underline-offset-4 cursor-pointer"
          >
            Edit Enquiry
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="text-[13px] font-medium text-[#415F55] hover:text-[#14332A] underline underline-offset-4 cursor-pointer"
            >
              Close
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor={`inquiry-name-${variant}`} className={labelClass}>
            Full Name *
          </label>
          <input
            id={`inquiry-name-${variant}`}
            name="fullName"
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className={inputClass}
          />
          {errors.fullName && <p className={errorClass}>{errors.fullName}</p>}
        </div>

        <div>
          <label htmlFor={`inquiry-email-${variant}`} className={labelClass}>
            Email Address *
          </label>
          <input
            id={`inquiry-email-${variant}`}
            name="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className={inputClass}
          />
          {errors.email && <p className={errorClass}>{errors.email}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor={`inquiry-phone-${variant}`} className={labelClass}>
            Contact Number *
          </label>
          <input
            id={`inquiry-phone-${variant}`}
            name="contactNumber"
            type="tel"
            value={contactNumber}
            onChange={(e) => setContactNumber(e.target.value)}
            placeholder="+94 7X XXX XXXX"
            className={inputClass}
          />
          {errors.contactNumber && <p className={errorClass}>{errors.contactNumber}</p>}
        </div>

        <div>
          <label htmlFor={`inquiry-guests-${variant}`} className={labelClass}>
            Number of Guests *
          </label>
          <input
            id={`inquiry-guests-${variant}`}
            name="guests"
            type="number"
            min={1}
            max={20}
            value={guests}
            onChange={(e) => setGuests(e.target.value)}
            className={`${inputClass} tabular-nums`}
          />
          {errors.guests && <p className={errorClass}>{errors.guests}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor={`inquiry-checkin-${variant}`} className={labelClass}>
            Check-in Date *
          </label>
          <input
            id={`inquiry-checkin-${variant}`}
            name="checkIn"
            type="date"
            min={todayIso}
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            className={`${inputClass} tabular-nums`}
          />
          {errors.checkIn && <p className={errorClass}>{errors.checkIn}</p>}
        </div>

        <div>
          <label htmlFor={`inquiry-checkout-${variant}`} className={labelClass}>
            Check-out Date *
          </label>
          <input
            id={`inquiry-checkout-${variant}`}
            name="checkOut"
            type="date"
            min={checkIn || todayIso}
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className={`${inputClass} tabular-nums`}
          />
          {errors.checkOut && <p className={errorClass}>{errors.checkOut}</p>}
        </div>
      </div>

      {liveNights && (
        <p className="text-[13px] font-semibold text-[#178563] tabular-nums">
          Selected stay duration: {liveNights} {liveNights === 1 ? 'night' : 'nights'}
        </p>
      )}

      <div>
        <label htmlFor={`inquiry-room-${variant}`} className={labelClass}>
          Preferred Accommodation (Optional)
        </label>
        <select
          id={`inquiry-room-${variant}`}
          name="accommodationName"
          value={accommodationName}
          onChange={(e) => setAccommodationName(e.target.value)}
          className={inputClass}
        >
          <option value="">General Availability Enquiry</option>
          {ACCOMMODATIONS.map((room) => (
            <option key={room.id} value={room.name}>
              {room.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor={`inquiry-requests-${variant}`} className={labelClass}>
          Special Requests
        </label>
        <textarea
          id={`inquiry-requests-${variant}`}
          name="specialRequests"
          rows={3}
          value={specialRequests}
          onChange={(e) => setSpecialRequests(e.target.value)}
          placeholder="Share arrival timing, room preferences, or any questions about your stay..."
          className="w-full p-3.5 rounded-lg border border-[#D5EAE0] bg-[#FFFEFA] text-[#14332A] text-[14px] leading-relaxed placeholder:text-[#5F7B71] focus:outline-none focus:bg-white focus:border-[#178563] focus:ring-2 focus:ring-[#178563]/15 transition-colors resize-y"
        />
      </div>

      <p className="text-[13px] leading-relaxed text-[#415F55]">
        By sending an enquiry you agree to our{' '}
        <button
          type="button"
          onClick={() => openLegalModal('privacy')}
          className="text-[#178563] font-semibold hover:underline underline-offset-2 cursor-pointer"
        >
          Privacy Policy
        </button>{' '}
        and{' '}
        <button
          type="button"
          onClick={() => openLegalModal('terms')}
          className="text-[#178563] font-semibold hover:underline underline-offset-2 cursor-pointer"
        >
          Terms &amp; Conditions
        </button>
        .
      </p>

      <div className="pt-1">
        <button
          type="submit"
          className="bg-[#178563] hover:bg-[#116B4F] text-white text-[15px] font-medium px-7 py-3 rounded-lg transition-colors cursor-pointer shadow-[0_4px_14px_rgba(23,133,99,0.24)]"
        >
          Send Availability Enquiry
        </button>
      </div>
    </form>
  );
}
