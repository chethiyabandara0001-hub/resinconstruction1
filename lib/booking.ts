import { PropertyContactConfig } from './propertyConfig';

export type ReservationStatus = 'pending' | 'confirmed' | 'cancelled';

export interface ReservationRecord {
  id: string;
  fullName: string;
  email: string;
  contactNumber: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  guests: number;
  accommodationId: string;
  accommodationName: string;
  nightlyPrice: string;
  specialRequests: string;
  status: ReservationStatus;
  adminNotes: string;
  adminKey: string;
  createdAtIso: string;
}

export interface BookingInquiryInput {
  fullName: string;
  email: string;
  contactNumber: string;
  checkIn: string;
  checkOut: string;
  guests: string;
  accommodationId?: string;
  accommodationName?: string;
  nightlyPrice?: string;
  specialRequests: string;
}

export interface BookingValidationResult {
  valid: boolean;
  errors: Record<string, string>;
  nights: number | null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function parseIsoDate(dateStr: string): Date | null {
  if (!ISO_DATE_RE.test(dateStr)) return null;
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  if (
    dt.getUTCFullYear() !== y ||
    dt.getUTCMonth() !== m - 1 ||
    dt.getUTCDate() !== d
  ) {
    return null;
  }
  return dt;
}

export function getTodayIsoDate(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function calculateNights(checkIn: string, checkOut: string): number | null {
  const start = parseIsoDate(checkIn);
  const end = parseIsoDate(checkOut);
  if (!start || !end) return null;
  const diffMs = end.getTime() - start.getTime();
  if (diffMs <= 0) return null;
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function validateContactNumber(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export function validateBookingInquiry(
  input: BookingInquiryInput,
  todayIso: string = getTodayIsoDate()
): BookingValidationResult {
  const errors: Record<string, string> = {};

  if (input.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }

  if (!EMAIL_RE.test(input.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!validateContactNumber(input.contactNumber)) {
    errors.contactNumber = 'Please enter a valid contact number (7 to 15 digits).';
  }

  const todayDate = parseIsoDate(todayIso);
  const checkInDate = parseIsoDate(input.checkIn);
  const checkOutDate = parseIsoDate(input.checkOut);

  if (!checkInDate) {
    errors.checkIn = 'Please choose a valid check-in date.';
  } else if (todayDate && checkInDate.getTime() < todayDate.getTime()) {
    errors.checkIn = 'Check-in date cannot be in the past.';
  }

  if (!checkOutDate) {
    errors.checkOut = 'Please choose a valid check-out date.';
  } else if (checkInDate && checkOutDate.getTime() <= checkInDate.getTime()) {
    errors.checkOut = 'Check-out date must be later than check-in date.';
  }

  const guestCount = Number(input.guests);
  if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > 20) {
    errors.guests = 'Please enter a valid number of guests (1 to 20).';
  }

  const nights =
    !errors.checkIn && !errors.checkOut ? calculateNights(input.checkIn, input.checkOut) : null;

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    nights,
  };
}

export function formatInquirySummary(input: BookingInquiryInput, nights: number | null): string {
  const lines = [
    'Reservation Enquiry — Talalla Beliwatta Resort',
    `Guest Name: ${input.fullName.trim()}`,
    `Email: ${input.email.trim()}`,
    `Contact Number: ${input.contactNumber.trim()}`,
    `Check-in: ${input.checkIn}`,
    `Check-out: ${input.checkOut}${nights ? ` (${nights} ${nights === 1 ? 'night' : 'nights'})` : ''}`,
    `Guests: ${input.guests}`,
  ];
  if (input.accommodationName && input.accommodationName.trim()) {
    lines.push(
      `Accommodation Option: ${input.accommodationName.trim()}${
        input.nightlyPrice ? ` (${input.nightlyPrice})` : ''
      }`
    );
  }
  if (input.specialRequests.trim()) {
    lines.push(`Special Requests: ${input.specialRequests.trim()}`);
  }
  return lines.join('\n');
}

export function sanitizeReservationRecord(
  raw: Partial<ReservationRecord> | null | undefined
): ReservationRecord | null {
  if (!raw || typeof raw !== 'object' || typeof raw.id !== 'string' || !raw.id.trim()) {
    return null;
  }
  const status: ReservationStatus =
    raw.status === 'confirmed' || raw.status === 'cancelled' ? raw.status : 'pending';

  return {
    id: raw.id.trim().slice(0, 128),
    fullName: typeof raw.fullName === 'string' ? raw.fullName.trim().slice(0, 120) : 'Guest',
    email: typeof raw.email === 'string' ? raw.email.trim().slice(0, 120) : '',
    contactNumber:
      typeof raw.contactNumber === 'string' ? raw.contactNumber.trim().slice(0, 40) : '',
    checkIn: typeof raw.checkIn === 'string' ? raw.checkIn.trim().slice(0, 10) : '',
    checkOut: typeof raw.checkOut === 'string' ? raw.checkOut.trim().slice(0, 10) : '',
    nights:
      typeof raw.nights === 'number' && Number.isFinite(raw.nights)
        ? Math.max(1, Math.min(365, Math.round(raw.nights)))
        : 1,
    guests:
      typeof raw.guests === 'number' && Number.isFinite(raw.guests)
        ? Math.max(1, Math.min(20, Math.round(raw.guests)))
        : 2,
    accommodationId:
      typeof raw.accommodationId === 'string' && raw.accommodationId.trim()
        ? raw.accommodationId.trim().slice(0, 128)
        : 'general',
    accommodationName:
      typeof raw.accommodationName === 'string' && raw.accommodationName.trim()
        ? raw.accommodationName.trim().slice(0, 160)
        : 'General Availability Enquiry',
    nightlyPrice:
      typeof raw.nightlyPrice === 'string' && raw.nightlyPrice.trim()
        ? raw.nightlyPrice.trim().slice(0, 80)
        : 'Rate on enquiry',
    specialRequests:
      typeof raw.specialRequests === 'string' ? raw.specialRequests.trim().slice(0, 1500) : '',
    status,
    adminNotes: typeof raw.adminNotes === 'string' ? raw.adminNotes.slice(0, 1000) : '',
    adminKey: typeof raw.adminKey === 'string' ? raw.adminKey.slice(0, 128) : 'g2jabB80',
    createdAtIso:
      typeof raw.createdAtIso === 'string' && raw.createdAtIso.trim()
        ? raw.createdAtIso.trim().slice(0, 40)
        : new Date().toISOString(),
  };
}

export function buildWhatsAppUrl(
  contact: PropertyContactConfig,
  message: string
): string | null {
  if (!contact.whatsappVerified) return null;
  const digits = contact.whatsappNumber.replace(/\D/g, '');
  if (digits.length < 7) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildMailtoUrl(
  contact: PropertyContactConfig,
  subject: string,
  body: string
): string | null {
  if (!contact.emailVerified || !EMAIL_RE.test(contact.email)) return null;
  return `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
