'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Check,
  Mail,
  MessageCircle,
  BedDouble,
  Users,
  Maximize2,
} from 'lucide-react';
import {
  validateBookingInquiry,
  calculateNights,
  formatInquirySummary,
  buildWhatsAppUrl,
  buildMailtoUrl,
  getTodayIsoDate,
} from '@/lib/booking';
import { useVilla } from '@/components/VillaProvider';
import { formatPublicSpec, isVerifiedRoomRate } from '@/lib/propertyConfig';

interface BookingInquiryFormProps {
  defaultAccommodationName?: string | null;
  selectedAccommodationName?: string;
  onSelectAccommodationName?: (name: string) => void;
  defaultCheckIn?: string | null;
  defaultCheckOut?: string | null;
  defaultGuests?: string | null;
  variant?: 'modal' | 'dark';
  onClose?: () => void;
}

export function BookingInquiryForm({
  defaultAccommodationName,
  selectedAccommodationName,
  onSelectAccommodationName,
  defaultCheckIn,
  defaultCheckOut,
  defaultGuests,
  variant = 'modal',
  onClose,
}: BookingInquiryFormProps) {
  const { siteContent, submitReservation, openLegalModal } = useVilla();
  const ACCOMMODATIONS = siteContent.accommodations;
  const PROPERTY_BRAND = siteContent.brand;
  const PROPERTY_CONTACT = siteContent.contact;
  const todayIso = getTodayIsoDate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [checkIn, setCheckIn] = useState(defaultCheckIn ?? '');
  const [checkOut, setCheckOut] = useState(defaultCheckOut ?? '');
  const [guests, setGuests] = useState(defaultGuests || '2');
  const [internalRoomName, setInternalRoomName] = useState<string | null>(
    defaultAccommodationName ?? null
  );
  const [specialRequests, setSpecialRequests] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedSummary, setSubmittedSummary] = useState<string | null>(null);
  const [submittedReservationId, setSubmittedReservationId] = useState<string | null>(
    null
  );
  const [submittedNights, setSubmittedNights] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  // Resolve the active room name synchronized with Firestore's live accommodations list
  const rawSelection =
    selectedAccommodationName !== undefined
      ? selectedAccommodationName
      : internalRoomName;

  const matchedFirestoreRoom =
    ACCOMMODATIONS.find(
      (room) =>
        room.name === rawSelection ||
        room.id === rawSelection ||
        room.slug === rawSelection
    ) ??
    (rawSelection === '' ? null : ACCOMMODATIONS[0] ?? null);

  const activeAccommodationName = matchedFirestoreRoom
    ? matchedFirestoreRoom.name
    : '';

  const handleRoomChange = (nextRoomName: string) => {
    setInternalRoomName(nextRoomName);
    if (onSelectAccommodationName) {
      onSelectAccommodationName(nextRoomName);
    }
  };

  const liveNights = calculateNights(checkIn, checkOut);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const input = {
      fullName,
      email,
      contactNumber,
      checkIn,
      checkOut,
      guests,
      accommodationId: matchedFirestoreRoom ? matchedFirestoreRoom.id : 'general',
      accommodationName: matchedFirestoreRoom
        ? matchedFirestoreRoom.name
        : 'General Availability Enquiry',
      nightlyPrice:
        matchedFirestoreRoom && isVerifiedRoomRate(matchedFirestoreRoom.nightlyPrice)
          ? matchedFirestoreRoom.nightlyPrice
          : 'Rate on enquiry',
      specialRequests,
    };

    const res = validateBookingInquiry(input, todayIso);
    if (!res.valid) {
      setErrors(res.errors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const savedRecord = await submitReservation(input, res.nights ?? 1);
      setSubmittedReservationId(savedRecord.id);
      setSubmittedNights(res.nights);
      setSubmittedSummary(formatInquirySummary(input, res.nights));
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? `Could not save reservation to Firestore: ${err.message}`
          : 'Could not save reservation to Firestore. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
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
    setSubmittedReservationId(null);
    setSubmittedNights(null);
    setCopied(false);
  };

  const labelClass =
    'block text-[12px] font-semibold uppercase tracking-[0.12em] text-[#183D35] mb-1.5';
  const inputClass =
    'w-full h-11 px-3.5 rounded-lg border border-[#E2D9C8] bg-[#F7F3EA]/70 text-[#30312C] text-[14px] placeholder:text-[#62635C] focus:outline-none focus:bg-white focus:border-[#183D35] focus:ring-2 focus:ring-[#183D35]/15 transition-colors';
  const errorClass = 'mt-1 text-[12px] text-red-700';

  if (submittedSummary) {
    const whatsappHref = buildWhatsAppUrl(PROPERTY_CONTACT, submittedSummary);
    const mailtoHref = buildMailtoUrl(
      PROPERTY_CONTACT,
      `Stay Reservation — ${PROPERTY_BRAND.name} (${checkIn} to ${checkOut})`,
      submittedSummary
    );

    return (
      <div
        data-testid="booking-inquiry-confirmation"
        className="py-6 flex flex-col items-center text-center gap-4 text-[#30312C]"
      >
        <div className="w-12 h-12 rounded-full bg-[#183D35] text-[#D0A878] flex items-center justify-center">
          <CheckCircle2 className="w-7 h-7 stroke-[1.7]" />
        </div>
        <h3
          id="inquiry-modal-title"
          className="font-display font-medium text-[28px] sm:text-[32px] leading-tight text-[#183D35]"
        >
          Reservation Enquiry Received
        </h3>
        <p className="text-[14px] max-w-[500px] leading-relaxed text-[#30312C]/80">
          Thank you, <span className="font-semibold text-[#183D35]">{fullName.trim()}</span>. Your
          reservation enquiry for{' '}
          <span className="font-semibold text-[#183D35]">
            {matchedFirestoreRoom
              ? matchedFirestoreRoom.name
              : 'General Availability Enquiry'}
          </span>{' '}
          from{' '}
          <span className="tabular-nums font-medium text-[#183D35]">
            {checkIn} to {checkOut}
            {submittedNights
              ? ` (${submittedNights} ${submittedNights === 1 ? 'night' : 'nights'})`
              : ''}
          </span>{' '}
          has been recorded and sent to the resort reservations team. Our team will review room
          availability and contact you directly to confirm your stay.
        </p>

        {submittedReservationId && (
          <div className="px-4 py-1.5 rounded-lg bg-[#F7F3EA] border border-[#D0A878]/50 text-[12px] font-semibold text-[#183D35] tabular-nums">
            Enquiry Reference: {submittedReservationId}
          </div>
        )}

        <pre className="w-full text-left text-[13px] leading-relaxed whitespace-pre-wrap p-4 rounded-xl bg-[#F7F3EA] border border-[#E2D9C8] text-[#30312C]">
          {submittedSummary}
        </pre>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.08em] px-5 py-2.5 rounded-lg bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-[#D0A878]" /> : <Copy className="w-4 h-4 text-[#D0A878]" />}
            {copied ? 'Enquiry Copied' : 'Copy Enquiry Summary'}
          </button>

          {whatsappHref && (
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.08em] px-5 py-2.5 rounded-lg bg-white border border-[#E2D9C8] hover:border-[#D0A878] text-[#183D35] transition-colors"
            >
              <MessageCircle className="w-4 h-4 text-[#D0A878]" />
              Send via WhatsApp
            </a>
          )}

          {mailtoHref && (
            <a
              href={mailtoHref}
              className="inline-flex items-center gap-2 text-[13px] font-semibold uppercase tracking-[0.08em] px-5 py-2.5 rounded-lg bg-white border border-[#E2D9C8] hover:border-[#D0A878] text-[#183D35] transition-colors"
            >
              <Mail className="w-4 h-4 text-[#D0A878]" />
              Send via Email
            </a>
          )}
        </div>

        <div className="flex items-center gap-5 pt-2">
          <button
            type="button"
            onClick={handleReset}
            className="text-[13px] font-semibold text-[#183D35] hover:text-[#235347] underline underline-offset-4 cursor-pointer"
          >
            Submit Another Enquiry
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="text-[13px] font-medium text-[#62635C] hover:text-[#183D35] underline underline-offset-4 cursor-pointer"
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
      {submitError && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-[13px]"
        >
          {submitError}
        </div>
      )}

      {/* Live Firestore Accommodation Selector */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-1.5">
          <label
            htmlFor={`inquiry-room-${variant}`}
            className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#183D35]"
          >
            Accommodation Selection *
          </label>
          <span className="text-[11px] font-semibold text-[#183D35]">
            {ACCOMMODATIONS.length}{' '}
            {ACCOMMODATIONS.length === 1 ? 'suite option' : 'suite options'}
          </span>
        </div>
        <select
          id={`inquiry-room-${variant}`}
          name="accommodationName"
          value={activeAccommodationName}
          onChange={(e) => handleRoomChange(e.target.value)}
          className={inputClass}
        >
          {ACCOMMODATIONS.map((room) => {
            const rateDisplay = isVerifiedRoomRate(room.nightlyPrice)
              ? room.nightlyPrice
              : 'Rate on enquiry';
            return (
              <option key={room.id} value={room.name}>
                {room.name} — {rateDisplay}
              </option>
            );
          })}
          <option value="">General Availability Enquiry (Any Suite / Villa)</option>
        </select>

        {matchedFirestoreRoom && (
          <div className="mt-2.5 p-3.5 rounded-xl bg-[#F7F3EA] border border-[#E2D9C8] flex flex-wrap items-center justify-between gap-3 text-[12px] text-[#30312C]/80">
            <div className="flex flex-wrap items-center gap-4">
              <span className="font-semibold text-[#183D35]">
                {matchedFirestoreRoom.name}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-[#D0A878]" />
                {formatPublicSpec(matchedFirestoreRoom.maxGuests, 'Flexible occupancy')}
              </span>
              <span className="inline-flex items-center gap-1">
                <BedDouble className="w-3.5 h-3.5 text-[#D0A878]" />
                {formatPublicSpec(matchedFirestoreRoom.bedConfiguration, 'King / Twin bedding')}
              </span>
              <span className="inline-flex items-center gap-1">
                <Maximize2 className="w-3.5 h-3.5 text-[#D0A878]" />
                {formatPublicSpec(matchedFirestoreRoom.roomSize, 'Spacious layout')}
              </span>
            </div>
            <span className="font-semibold text-[#183D35] tabular-nums">
              {isVerifiedRoomRate(matchedFirestoreRoom.nightlyPrice)
                ? matchedFirestoreRoom.nightlyPrice
                : 'Rate on enquiry'}
            </span>
          </div>
        )}
      </div>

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
        <p className="text-[13px] font-semibold text-[#183D35] tabular-nums">
          Selected stay duration: {liveNights} {liveNights === 1 ? 'night' : 'nights'}
        </p>
      )}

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
          placeholder="Share arrival timing, bedding preferences, airport transfer requests, or any questions..."
          className="w-full p-3.5 rounded-lg border border-[#E2D9C8] bg-[#F7F3EA]/70 text-[#30312C] text-[14px] leading-relaxed placeholder:text-[#62635C] focus:outline-none focus:bg-white focus:border-[#183D35] focus:ring-2 focus:ring-[#183D35]/15 transition-colors resize-y"
        />
      </div>

      <p className="text-[13px] leading-relaxed text-[#30312C]/75">
        By submitting a reservation enquiry you agree to our{' '}
        <button
          type="button"
          onClick={() => openLegalModal('privacy')}
          className="text-[#183D35] font-semibold hover:underline underline-offset-2 cursor-pointer"
        >
          Privacy Policy
        </button>{' '}
        and{' '}
        <button
          type="button"
          onClick={() => openLegalModal('terms')}
          className="text-[#183D35] font-semibold hover:underline underline-offset-2 cursor-pointer"
        >
          Terms &amp; Conditions
        </button>
        .
      </p>

      <div className="pt-1">
        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-[#183D35] hover:bg-[#235347] disabled:opacity-60 text-[#F7F3EA] text-[13px] font-semibold uppercase tracking-[0.12em] px-8 py-3.5 rounded-lg transition-colors cursor-pointer shadow-[0_6px_18px_rgba(24,61,53,0.2)]"
        >
          {isSubmitting ? 'Submitting Reservation...' : 'Submit Reservation'}
        </button>
      </div>
    </form>
  );
}
