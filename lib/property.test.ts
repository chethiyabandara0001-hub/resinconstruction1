import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PROPERTY_BRAND,
  PROPERTY_CONTACT,
  ACCOMMODATIONS,
  FACILITIES,
  EXPERIENCES,
  GALLERY_ITEMS,
  CROSS_SECTION_ITEMS,
  FLOATING_BOOKING_CHANNELS,
  filterGalleryItems,
  toggleShortlistId,
} from './propertyConfig';
import {
  validateBookingInquiry,
  calculateNights,
  formatInquirySummary,
  buildWhatsAppUrl,
} from './booking';
import { buildLodgingBusinessJsonLd } from './seo';
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  verifyAdminCredentials,
  getDefaultSiteContent,
  sanitizeSiteContent,
  addAccommodation,
  updateAccommodation,
  removeAccommodation,
  addGalleryItem,
  removeGalleryItem,
  addHeroImage,
  updateHeroImage,
  removeHeroImage,
  moveHeroImage,
  updateSectionImage,
} from './cms';

test('brand identity uses exact spelling Talalla Beliwatta Resort with zero legacy branding or fabricated claims', () => {
  const serialized = JSON.stringify({
    PROPERTY_BRAND,
    PROPERTY_CONTACT,
    ACCOMMODATIONS,
    FACILITIES,
    EXPERIENCES,
    GALLERY_ITEMS,
    CROSS_SECTION_ITEMS,
    FLOATING_BOOKING_CHANNELS,
  });

  assert.equal(PROPERTY_BRAND.name, 'Talalla Beliwatta Resort');
  assert.equal(PROPERTY_CONTACT.officialName, 'Talalla Beliwatta Resort');
  assert.equal(/enclavio/i.test(serialized), false);
  assert.equal(/beliatte/i.test(serialized), false);

  // Never claim unverified pool, restaurant, spa, air conditioning, or breakfast in facilities
  const facilityNames = FACILITIES.map((f) => f.name.toLowerCase()).join(' ');
  assert.equal(/pool|restaurant|spa|air conditioning|breakfast/.test(facilityNames), false);
});

test('zero local mock images exist in project config defaults and all photos sync from Firestore', () => {
  assert.equal(PROPERTY_BRAND.hero.heroImage, '');
  assert.equal(PROPERTY_BRAND.hero.heroImages.length, 0);
  assert.ok(ACCOMMODATIONS.every((room) => room.photoUrl === null));
  assert.ok(EXPERIENCES.every((exp) => exp.image === ''));
  assert.ok(GALLERY_ITEMS.every((item) => item.image === null));

  assert.equal(CROSS_SECTION_ITEMS.length, 3);
  assert.deepEqual(
    CROSS_SECTION_ITEMS.map((item) => item.indexLabel),
    ['01', '02', '03']
  );

  assert.deepEqual(
    FLOATING_BOOKING_CHANNELS.map((ch) => ch.id),
    ['airbnb', 'booking', 'whatsapp']
  );
  assert.ok(FLOATING_BOOKING_CHANNELS.every((ch) => ch.logoSrc.endsWith('.svg') && ch.href.startsWith('https://')));
});

test('booking inquiry validation rejects past dates, invalid checkout dates, and missing fields', () => {
  const today = '2026-11-30';

  const pastCheckIn = validateBookingInquiry(
    {
      fullName: 'Amaya Perera',
      email: 'amaya@example.com',
      contactNumber: '+94 77 123 4567',
      checkIn: '2026-11-29',
      checkOut: '2026-12-03',
      guests: '2',
      specialRequests: '',
    },
    today
  );
  assert.equal(pastCheckIn.valid, false);
  assert.ok(pastCheckIn.errors.checkIn);

  const sameDayCheckout = validateBookingInquiry(
    {
      fullName: 'Amaya Perera',
      email: 'amaya@example.com',
      contactNumber: '+94 77 123 4567',
      checkIn: '2026-12-10',
      checkOut: '2026-12-10',
      guests: '2',
      specialRequests: '',
    },
    today
  );
  assert.equal(sameDayCheckout.valid, false);
  assert.ok(sameDayCheckout.errors.checkOut);

  const validStay = validateBookingInquiry(
    {
      fullName: 'Amaya Perera',
      email: 'amaya@example.com',
      contactNumber: '+94 77 123 4567',
      checkIn: '2026-12-10',
      checkOut: '2026-12-14',
      guests: '3',
      accommodationName: 'Accommodation Option 01',
      specialRequests: 'Late afternoon arrival.',
    },
    today
  );
  assert.equal(validStay.valid, true);
  assert.equal(validStay.nights, 4);
  assert.equal(calculateNights('2026-12-10', '2026-12-14'), 4);

  const summary = formatInquirySummary(
    {
      fullName: 'Amaya Perera',
      email: 'amaya@example.com',
      contactNumber: '+94 77 123 4567',
      checkIn: '2026-12-10',
      checkOut: '2026-12-14',
      guests: '3',
      accommodationName: 'Accommodation Option 01',
      specialRequests: 'Late afternoon arrival.',
    },
    validStay.nights
  );
  assert.ok(summary.includes('Talalla Beliwatta Resort'));
  assert.ok(summary.includes('4 nights'));
});

test('WhatsApp URL helper returns null when placeholder is unverified and valid URL when verified', () => {
  assert.equal(buildWhatsAppUrl(PROPERTY_CONTACT, 'Hello'), null);
  const verifiedUrl = buildWhatsAppUrl(
    { ...PROPERTY_CONTACT, whatsappVerified: true, whatsappNumber: '+94 77 000 1111' },
    'Hello'
  );
  assert.equal(verifiedUrl, 'https://wa.me/94770001111?text=Hello');
});

test('gallery filtering and shortlist toggling work deterministically', () => {
  const beaches = filterGalleryItems(GALLERY_ITEMS, 'Nearby Beaches');
  assert.equal(beaches.length, 4);
  assert.ok(beaches.every((i) => i.image === null));

  const propertySlots = filterGalleryItems(GALLERY_ITEMS, 'Property');
  assert.equal(propertySlots.length, 1);

  let saved: string[] = [];
  saved = toggleShortlistId(saved, 'room-slot-1');
  assert.deepEqual(saved, ['room-slot-1']);
  saved = toggleShortlistId(saved, 'room-slot-1');
  assert.deepEqual(saved, []);
  saved = toggleShortlistId(saved, 'invalid-id');
  assert.deepEqual(saved, []);
});

test('LodgingBusiness structured data omits fabricated reviews, ratings, and prices', () => {
  const jsonLd = buildLodgingBusinessJsonLd();
  assert.equal(jsonLd['@type'], 'LodgingBusiness');
  assert.equal(jsonLd.name, 'Talalla Beliwatta Resort');
  assert.equal('aggregateRating' in jsonLd, false);
  assert.equal('review' in jsonLd, false);
  assert.equal('priceRange' in jsonLd, false);
});

test('admin panel credentials and Firestore CMS CRUD operations add, update, and remove site content deterministically', () => {
  assert.equal(ADMIN_EMAIL, 'merlinfiverr0@gmail.com');
  assert.equal(ADMIN_PASSWORD, 'g2jabB80');
  assert.equal(verifyAdminCredentials('merlinfiverr0@gmail.com', 'g2jabB80'), true);
  assert.equal(verifyAdminCredentials('MERLINFIVERR0@GMAIL.COM ', 'g2jabB80'), true);
  assert.equal(verifyAdminCredentials('merlinfiverr0@gmail.com', 'wrongpass'), false);

  const firestorePhotoA = 'data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA';
  let content = getDefaultSiteContent();
  assert.equal(content.accommodations.length, 3);

  content = addAccommodation(content, {
    id: 'room-slot-4',
    slug: 'ocean-suite-4',
    name: 'Ocean Breeze Suite',
    shortDescription: 'Spacious ocean suite.',
    photoUrl: firestorePhotoA,
    photoSlotLabel: 'Ocean Suite Photo',
    photoReplaceHint: 'Upload via Admin Panel to Firestore',
    maxGuests: '4 Guests',
    bedConfiguration: '2 Queen Beds',
    roomSize: '48 m²',
    bathroomDetails: 'Private bathroom',
    amenities: ['Free Wi-Fi'],
    nightlyPrice: '$120 / night',
    isPlaceholder: false,
  });
  assert.equal(content.accommodations.length, 4);

  content = updateAccommodation(content, 'room-slot-4', {
    name: 'Deluxe Ocean Breeze Suite',
  });
  assert.equal(
    content.accommodations.find((r) => r.id === 'room-slot-4')?.name,
    'Deluxe Ocean Breeze Suite'
  );

  content = removeAccommodation(content, 'room-slot-4');
  assert.equal(content.accommodations.length, 3);

  const initialGalleryCount = content.galleryItems.length;
  content = addGalleryItem(content, {
    id: 'gal-test-99',
    title: 'Sunset Terrace View',
    category: 'Property',
    caption: 'Golden hour at Talalla Beliwatta Resort.',
    image: firestorePhotoA,
    alt: 'Sunset terrace',
  });
  assert.equal(content.galleryItems.length, initialGalleryCount + 1);
  content = removeGalleryItem(content, 'gal-test-99');
  assert.equal(content.galleryItems.length, initialGalleryCount);

  const sanitized = sanitizeSiteContent(null);
  assert.equal(sanitized.brand.name, 'Talalla Beliwatta Resort');

  // Legacy Firestore documents containing Talalla Beliatte Villa are automatically normalized
  const legacyDocSanitized = sanitizeSiteContent({
    brand: {
      ...content.brand,
      name: 'Talalla Beliatte Villa',
    },
  });
  assert.equal(legacyDocSanitized.brand.name, 'Talalla Beliwatta Resort');
});

test('multi-image hero CMS helpers add, update, reorder, remove, and stay compatible with Firestore data:image/... URLs', () => {
  const sampleDataUrlA =
    'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=';
  const sampleDataUrlB =
    'data:image/webp;base64,UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA';
  const sampleDataUrlC =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

  let content = getDefaultSiteContent();
  assert.equal(content.brand.hero.heroImages.length, 0);

  content = addHeroImage(content, sampleDataUrlA);
  content = addHeroImage(content, sampleDataUrlB);
  assert.equal(content.brand.hero.heroImages.length, 2);

  content = updateHeroImage(content, 1, sampleDataUrlC);
  assert.equal(content.brand.hero.heroImages[1], sampleDataUrlC);

  content = moveHeroImage(content, 1, 0);
  assert.equal(content.brand.hero.heroImages[0], sampleDataUrlC);
  assert.equal(content.brand.hero.heroImage, sampleDataUrlC);

  content = removeHeroImage(content, 0);
  assert.equal(content.brand.hero.heroImages.length, 1);
  assert.equal(content.brand.hero.heroImage, sampleDataUrlA);

  // Backward compatibility when an existing Firestore doc only has heroImage with a Firestore data URL
  const legacySanitized = sanitizeSiteContent({
    brand: {
      ...content.brand,
      hero: {
        ...content.brand.hero,
        heroImage: sampleDataUrlB,
        heroImages: [],
      },
    },
  });
  assert.deepEqual(legacySanitized.brand.hero.heroImages, [sampleDataUrlB]);
  assert.equal(legacySanitized.brand.hero.heroImage, sampleDataUrlB);

  // Device-uploaded Firestore data:image/... URLs are preserved and validated for UI syncing
  const withDeviceHero = addHeroImage(content, sampleDataUrlC);
  const sanitizedDevice = sanitizeSiteContent(withDeviceHero);
  assert.ok(sanitizedDevice.brand.hero.heroImages.includes(sampleDataUrlC));

  // If a Firestore document has an empty galleryItems array, sanitizeSiteContent restores the default gallery slots
  const emptyGallerySanitized = sanitizeSiteContent({
    ...content,
    galleryItems: [],
  });
  assert.ok(emptyGallerySanitized.galleryItems.length >= 6);

  // Every individual page & section image slot in sectionImages can be updated with a device-uploaded Firestore data URL
  const withContactSectionImage = updateSectionImage(
    content,
    'homeContactImage',
    sampleDataUrlA
  );
  const withAboutCoastlineImage = updateSectionImage(
    withContactSectionImage,
    'aboutCoastlineImage',
    sampleDataUrlB
  );
  const sanitizedSections = sanitizeSiteContent(withAboutCoastlineImage);
  assert.equal(sanitizedSections.brand.sectionImages.homeContactImage, sampleDataUrlA);
  assert.equal(sanitizedSections.brand.sectionImages.aboutCoastlineImage, sampleDataUrlB);
});




