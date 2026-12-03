export interface PropertyContactConfig {
  officialName: string;
  locationRegion: string;
  address: string;
  addressVerified: boolean;
  telephone: string;
  telephoneVerified: boolean;
  whatsappNumber: string;
  whatsappVerified: boolean;
  email: string;
  emailVerified: boolean;
  googleMapsUrl: string;
  googleMapsVerified: boolean;
  socialLinks: Array<{ label: string; href: string }>;
}

export interface AccommodationSlot {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  photoUrl: string | null;
  photos?: string[];
  photoSlotLabel: string;
  photoReplaceHint: string;
  maxGuests: string;
  bedConfiguration: string;
  roomSize: string;
  bathroomDetails: string;
  amenities: string[];
  nightlyPrice: string;
  isPlaceholder: boolean;
}

export interface FacilityItem {
  id: string;
  name: string;
  description: string;
  statusNote: string;
}

export interface ExperienceItem {
  id: string;
  slug: string;
  name: string;
  regionLabel: string;
  description: string;
  image: string;
  alt: string;
  mapsUrl: string;
}

export type GalleryCategory =
  | 'All'
  | 'Property'
  | 'Accommodation'
  | 'Interiors'
  | 'Gardens & Outdoors'
  | 'Nearby Beaches'
  | 'Guest Experiences';

export interface GalleryItem {
  id: string;
  title: string;
  category: Exclude<GalleryCategory, 'All'>;
  caption: string;
  image: string | null;
  alt: string;
  replacePathHint?: string;
}

export const PROPERTY_BRAND = {
  name: 'Talalla Beliwatta Resort',
  tagline: 'A Little Closer to Paradise.',
  alternativeMessaging: [
    'Discover the Slower Side of Sri Lanka.',
    'Your Peaceful Escape by the Southern Coast.',
    'Where Comfort Meets the Coast.',
  ],
  hero: {
    eyebrow: 'WELCOME TO TALALLA BELIWATTA RESORT',
    heading: 'Escape the Ordinary. Embrace the Coast.',
    description:
      "Discover a welcoming retreat surrounded by the relaxed atmosphere of Sri Lanka's southern coastline. Enjoy peaceful moments, explore nearby beaches and make your stay memorable.",
    primaryCta: 'Explore Accommodation',
    secondaryCta: 'Contact Us',
    heroImage: '',
    heroImages: [] as string[],
    heroImageAlt:
      "Tranquil dusk shoreline and palm trees along Sri Lanka's southern coastline near Talalla",
  },
  intro: {
    eyebrow: 'A PLACE TO SLOW DOWN',
    heading: 'Your Time to Relax Begins Here.',
    description:
      'Step away from everyday routines and discover a more relaxed way to experience Sri Lanka. Talalla Beliwatta Resort offers a welcoming setting to unwind, reconnect and explore the charm of the southern coast.',
  },
  about: {
    label: 'OUR STORY',
    heading: 'More Than Just a Place to Stay',
    paragraphs: [
      "Talalla Beliwatta Resort welcomes travellers looking for a comfortable and relaxing stay along Sri Lanka's beautiful southern coastline.",
      'Inspired by the natural surroundings and the slower rhythm of coastal living, the resort provides a setting where guests can take a break, explore the surrounding area and enjoy a more personal travel experience.',
      "Whether you're visiting for a peaceful getaway, a couple's holiday or a journey through Sri Lanka, we look forward to welcoming you.",
    ],
  },
  accommodationSection: {
    label: 'STAY WITH US',
    heading: 'Find Your Space to Unwind',
    description:
      'Discover a welcoming place to rest after a day exploring the southern coast. Our accommodation is intended to make every visit comfortable and enjoyable.',
  },
  facilitiesSection: {
    heading: 'Everything You Need for a Relaxing Stay',
    description:
      'Enjoy the convenience of thoughtfully provided facilities designed to make your visit comfortable and enjoyable.',
  },
  experiencesSection: {
    label: 'EXPLORE THE SOUTH',
    heading: 'Discover the Beauty Beyond Your Stay',
    description:
      "From peaceful sandy beaches to beautiful coastal landscapes, Sri Lanka's southern region offers plenty of opportunities to explore, relax and create unforgettable memories.",
  },
  gallerySection: {
    heading: 'Moments Worth Remembering',
    description:
      'Explore the accommodation, surroundings and atmosphere that make your stay special.',
  },
  reservationsSection: {
    heading: 'Your Southern Escape Starts Here',
    description:
      "Planning your visit? Get in touch with us to enquire about accommodation options, availability and reservations. We'd be happy to help you plan your stay.",
  },
  contactSection: {
    heading: "Let's Plan Your Stay",
    description:
      "Have questions about accommodation or planning your visit? We'd love to hear from you. Contact us and let us help make your stay at Talalla Beliwatta Resort enjoyable.",
  },
  sectionImages: {
    homeStoryImage: '',
    homeAccommodationImage: '',
    homeExperiencesImage: '',
    homeContactImage: '',
    aboutStoryImage: '',
    aboutCoastlineImage: '',
  },
  footerDescription:
    "Talalla Beliwatta Resort welcomes travellers seeking a relaxing stay along Sri Lanka's southern coastline. Discover beautiful surroundings, enjoy a comfortable getaway and create lasting memories.",
} as const;

/**
 * OWNER CONFIGURATION — Replace placeholder values below with verified property details.
 * No unverified telephone numbers, email addresses, street addresses, or coordinates are fabricated.
 */
export const PROPERTY_CONTACT: PropertyContactConfig = {
  officialName: 'Talalla Beliwatta Resort',
  locationRegion: 'Talalla / Beliwatta Area, Southern Province, Sri Lanka',
  address: '[Verified street address — Talalla / Beliwatta, Southern Province, Sri Lanka]',
  addressVerified: false,
  telephone: '[Telephone number — To be confirmed by owner]',
  telephoneVerified: false,
  whatsappNumber: '[WhatsApp number — To be confirmed by owner]',
  whatsappVerified: false,
  email: '[Reservations email — To be confirmed by owner]',
  emailVerified: false,
  googleMapsUrl: 'https://maps.app.goo.gl/b7rT9CvvuckEwffz7',
  googleMapsVerified: true,
  socialLinks: [],
};

export interface CrossSectionItem {
  id: string;
  indexLabel: string;
  eyebrow: string;
  title: string;
  description: string;
  href: string;
  linkLabel: string;
}

export interface FloatingBookingChannel {
  id: 'whatsapp' | 'booking' | 'airbnb';
  label: string;
  sublabel: string;
  href: string;
  logoSrc: string;
  badgeColor: string;
}

export const CROSS_SECTION_ITEMS: CrossSectionItem[] = [
  {
    id: 'coastal-setting',
    indexLabel: '01',
    eyebrow: 'COASTAL SETTING',
    title: 'Talalla & Beliwatta, Sri Lanka',
    description:
      'Peaceful surroundings along the Southern Province coastline, close to sandy beaches and scenic bays.',
    href: '/experiences',
    linkLabel: '',
  },
  {
    id: 'stay-experience',
    indexLabel: '02',
    eyebrow: 'STAY EXPERIENCE',
    title: 'Relaxed Coastal Living',
    description:
      'Welcoming spaces and personal hospitality designed to help you slow down and enjoy the southern rhythm.',
    href: '/accommodation',
    linkLabel: '',
  },
  {
    id: 'plan-your-visit',
    indexLabel: '03',
    eyebrow: 'PLAN YOUR VISIT',
    title: 'Direct Availability Enquiry',
    description:
      'Get in touch to enquire about accommodation options, dates and reservations.',
    href: '/contact',
    linkLabel: 'Enquire Now',
  },
];

export const FLOATING_BOOKING_CHANNELS: FloatingBookingChannel[] = [
  {
    id: 'airbnb',
    label: 'Airbnb',
    sublabel: 'View on Airbnb',
    href: 'https://www.airbnb.com/s/Talalla--Sri-Lanka/homes',
    logoSrc: '/images/logos/airbnb.svg',
    badgeColor: '#FF385C',
  },
  {
    id: 'booking',
    label: 'Booking.com',
    sublabel: 'View on Booking.com',
    href: 'https://www.booking.com/searchresults.html?ss=Talalla+Beliwatta+Resort+Sri+Lanka',
    logoSrc: '/images/logos/booking.svg',
    badgeColor: '#003580',
  },
  {
    id: 'whatsapp',
    label: 'WhatsApp',
    sublabel: 'Chat on WhatsApp',
    href: 'https://wa.me/?text=Hello%20Talalla%20Beliwatta%20Resort%2C%20I%20would%20like%20to%20enquire%20about%20availability%20for%20an%20upcoming%20stay.',
    logoSrc: '/images/logos/whatsapp.svg',
    badgeColor: '#25D366',
  },
];

/**
 * OWNER-EDITABLE ACCOMMODATION SLOTS
 * Photographs are uploaded via the Admin Panel and synced exclusively from Firestore.
 */
export const ACCOMMODATIONS: AccommodationSlot[] = [
  {
    id: 'room-slot-1',
    slug: 'accommodation-option-1',
    name: 'Accommodation Option 01',
    shortDescription:
      'Bright and welcoming guest bedroom featuring natural timber accents, comfortable bedding, and a calm coastal atmosphere at Talalla Beliwatta Resort.',
    photoUrl: null,
    photoSlotLabel: 'Actual Room Photograph 01',
    photoReplaceHint: 'Upload via Admin Panel to Firestore',
    maxGuests: 'To be confirmed by owner',
    bedConfiguration: 'To be confirmed by owner',
    roomSize: 'To be confirmed by owner',
    bathroomDetails: 'To be confirmed by owner',
    amenities: ['Amenities confirmed upon owner setup'],
    nightlyPrice: 'Rate on enquiry',
    isPlaceholder: false,
  },
  {
    id: 'room-slot-2',
    slug: 'accommodation-option-2',
    name: 'Accommodation Option 02',
    shortDescription:
      'Relaxed coastal accommodation designed for restful evenings and peaceful mornings after exploring Sri Lanka’s southern beaches.',
    photoUrl: null,
    photoSlotLabel: 'Actual Room Photograph 02',
    photoReplaceHint: 'Upload via Admin Panel to Firestore',
    maxGuests: 'To be confirmed by owner',
    bedConfiguration: 'To be confirmed by owner',
    roomSize: 'To be confirmed by owner',
    bathroomDetails: 'To be confirmed by owner',
    amenities: ['Amenities confirmed upon owner setup'],
    nightlyPrice: 'Rate on enquiry',
    isPlaceholder: false,
  },
  {
    id: 'room-slot-3',
    slug: 'accommodation-option-3',
    name: 'Accommodation Option 03',
    shortDescription:
      'Spacious and serene suite suited to couples, friends, or families enjoying an unhurried getaway along the southern coastline.',
    photoUrl: null,
    photoSlotLabel: 'Actual Room Photograph 03',
    photoReplaceHint: 'Upload via Admin Panel to Firestore',
    maxGuests: 'To be confirmed by owner',
    bedConfiguration: 'To be confirmed by owner',
    roomSize: 'To be confirmed by owner',
    bathroomDetails: 'To be confirmed by owner',
    amenities: ['Amenities confirmed upon owner setup'],
    nightlyPrice: 'Rate on enquiry',
    isPlaceholder: false,
  },
];

/**
 * FACILITIES & AMENITIES
 * Only includes owner-configurable practical facilities — never claims unverified
 * pool, restaurant, spa, air conditioning, or breakfast.
 */
export const FACILITIES: FacilityItem[] = [
  {
    id: 'free-wifi',
    name: 'Free Wi-Fi',
    description:
      'Stay connected at your own pace during your coastal getaway, whether planning day trips or keeping in touch with home.',
    statusNote: 'Confirm availability with property owner',
  },
  {
    id: 'private-parking',
    name: 'Private Parking',
    description:
      'Convenient on-site space for guests arriving by private vehicle or touring along Sri Lanka’s southern coast.',
    statusNote: 'Confirm availability with property owner',
  },
  {
    id: 'garden',
    name: 'Garden',
    description:
      'Step outside into peaceful green surroundings designed for quiet mornings and unhurried afternoon rest.',
    statusNote: 'Confirm availability with property owner',
  },
  {
    id: 'outdoor-terrace',
    name: 'Outdoor Terrace',
    description:
      'An inviting open-air space to unwind in the coastal breeze after a day visiting nearby southern beaches.',
    statusNote: 'Confirm availability with property owner',
  },
  {
    id: 'room-service',
    name: 'Room Service',
    description:
      'Attentive personal hospitality focused on making every part of your stay comfortable and effortless.',
    statusNote: 'Confirm availability with property owner',
  },
  {
    id: 'family-accommodation',
    name: 'Family Accommodation',
    description:
      'Welcoming spaces suited to couples, solo travellers, and families discovering the southern province together.',
    statusNote: 'Confirm availability with property owner',
  },
];

/**
 * EXPERIENCES & NEARBY ATTRACTIONS
 * Verified regional destinations with zero invented distances or travel times.
 */
export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'talalla-beach',
    slug: 'talalla-beach',
    name: 'Talalla Beach',
    regionLabel: 'Southern Coast · Sri Lanka',
    description:
      'Enjoy the coastal scenery, sandy shoreline and relaxed atmosphere of Talalla Beach.',
    image: '',
    alt: 'Peaceful golden sandy shoreline and palm trees at Talalla Beach, Southern Province, Sri Lanka',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Talalla+Beach+Sri+Lanka',
  },
  {
    id: 'hiriketiya-beach',
    slug: 'hiriketiya-beach',
    name: 'Hiriketiya Beach',
    regionLabel: 'Southern Coast · Sri Lanka',
    description:
      'Discover a picturesque coastal bay popular with surfers and beach lovers.',
    image: '',
    alt: 'Picturesque horseshoe bay and palm-lined cove at Hiriketiya Beach, Sri Lanka',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Hiriketiya+Beach+Sri+Lanka',
  },
  {
    id: 'dickwella',
    slug: 'dickwella',
    name: 'Dickwella',
    regionLabel: 'Southern Coast · Sri Lanka',
    description:
      'Explore the local coastal atmosphere, nearby beaches and surrounding attractions.',
    image: '',
    alt: 'Calm coastal shoreline and traditional fishing boats along the Dickwella coast in southern Sri Lanka',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Dickwella+Sri+Lanka',
  },
  {
    id: 'dondra-lighthouse',
    slug: 'dondra-lighthouse',
    name: 'Dondra Lighthouse',
    regionLabel: 'Southernmost Point · Sri Lanka',
    description:
      "Visit a historic coastal landmark at Sri Lanka's southernmost point.",
    image: '',
    alt: "Historic white octagonal Dondra Lighthouse surrounded by palms at Sri Lanka's southernmost point",
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Dondra+Head+Lighthouse+Sri+Lanka',
  },
];

export const GALLERY_CATEGORIES: GalleryCategory[] = [
  'All',
  'Property',
  'Accommodation',
  'Interiors',
  'Gardens & Outdoors',
  'Nearby Beaches',
  'Guest Experiences',
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-beach-1',
    title: 'Talalla Beach Shoreline',
    category: 'Nearby Beaches',
    caption: 'Peaceful sandy bay and gentle ocean surf along the southern coast.',
    image: null,
    alt: 'Talalla Beach sandy coastline and coconut palms in Southern Province, Sri Lanka',
  },
  {
    id: 'gal-beach-2',
    title: 'Hiriketiya Bay at Dusk',
    category: 'Nearby Beaches',
    caption: 'Picturesque crescent bay beloved by surfers and coastal travellers.',
    image: null,
    alt: 'Hiriketiya Beach horseshoe cove and palm headland in southern Sri Lanka',
  },
  {
    id: 'gal-beach-3',
    title: 'Dickwella Coastline',
    category: 'Nearby Beaches',
    caption: 'Local coastal rhythm, traditional boats, and calm southern waters.',
    image: null,
    alt: 'Dickwella coastal waters and traditional wooden fishing boats in Sri Lanka',
  },
  {
    id: 'gal-beach-4',
    title: 'Dondra Head Lighthouse',
    category: 'Nearby Beaches',
    caption: "Historic coastal landmark overlooking the Indian Ocean at Sri Lanka's southern tip.",
    image: null,
    alt: 'Historic Dondra Lighthouse overlooking the Indian Ocean in southern Sri Lanka',
  },
  {
    id: 'gal-property-1',
    title: 'Resort Exterior & Entrance',
    category: 'Property',
    caption: 'Welcoming architectural exterior and tropical grounds at Talalla Beliwatta Resort.',
    image: null,
    alt: 'Exterior architectural view and tropical gardens of Talalla Beliwatta Resort',
    replacePathHint: 'Upload via Admin Panel to Firestore',
  },
  {
    id: 'gal-accommodation-1',
    title: 'Guest Room & Sleeping Quarters',
    category: 'Accommodation',
    caption: 'Bright and restful guest bedroom designed for peaceful coastal stays.',
    image: null,
    alt: 'Comfortable guest room and sleeping quarters at Talalla Beliwatta Resort',
    replacePathHint: 'Upload via Admin Panel to Firestore',
  },
  {
    id: 'gal-interiors-1',
    title: 'Living & Lounge Interiors',
    category: 'Interiors',
    caption: 'Airy interior lounge spaces filled with natural daylight and warm coastal textures.',
    image: null,
    alt: 'Interior living and lounge space at Talalla Beliwatta Resort',
    replacePathHint: 'Upload via Admin Panel to Firestore',
  },
  {
    id: 'gal-gardens-1',
    title: 'Garden & Outdoor Terrace',
    category: 'Gardens & Outdoors',
    caption: 'Lush tropical garden and open-air terrace surrounded by southern palms.',
    image: null,
    alt: 'Tropical garden and outdoor terrace at Talalla Beliwatta Resort',
    replacePathHint: 'Upload via Admin Panel to Firestore',
  },
  {
    id: 'gal-guest-1',
    title: 'Southern Coast Evening',
    category: 'Guest Experiences',
    caption: 'Relaxed twilight along the southern shoreline near Talalla and Beliwatta.',
    image: null,
    alt: 'Twilight coastal scenery along the southern coast of Sri Lanka near Talalla',
  },
];

export function getAccommodationBySlug(slug: string): AccommodationSlot | undefined {
  return ACCOMMODATIONS.find((item) => item.slug === slug);
}

export function filterGalleryItems(
  items: GalleryItem[],
  category: GalleryCategory
): GalleryItem[] {
  if (category === 'All') return items;
  return items.filter((item) => item.category === category);
}

export function toggleShortlistId(currentIds: string[], id: string): string[] {
  const validIds = new Set([
    ...ACCOMMODATIONS.map((a) => a.id),
    ...EXPERIENCES.map((e) => e.id),
  ]);
  if (!validIds.has(id)) return currentIds;
  if (currentIds.includes(id)) {
    return currentIds.filter((item) => item !== id);
  }
  return [...currentIds, id];
}

/**
 * Checks whether a dynamic CMS text value is a verified owner entry rather than an
 * initial developer placeholder such as "To be confirmed by owner" or "[Telephone...]".
 */
export function isVerifiedPublicText(value: string | undefined | null): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  const lower = trimmed.toLowerCase();
  if (
    lower.includes('to be confirmed') ||
    lower.includes('pending owner') ||
    lower.includes('confirmed upon owner setup') ||
    lower.includes('upload via admin') ||
    lower.startsWith('[')
  ) {
    return false;
  }
  return true;
}

/**
 * Formats a room specification or contact field for public display, replacing
 * developer setup notes with graceful boutique hospitality copy.
 */
export function formatPublicSpec(
  value: string | undefined | null,
  fallback = 'Tailored on enquiry'
): string {
  return isVerifiedPublicText(value) ? value!.trim() : fallback;
}

/**
 * Checks whether a room rate is a verified numerical/currency rate rather than "Rate on enquiry".
 */
export function isVerifiedRoomRate(price: string | undefined | null): boolean {
  if (!isVerifiedPublicText(price)) return false;
  const lower = price!.trim().toLowerCase();
  return !lower.includes('rate on enquiry') && !lower.includes('rates on enquiry');
}

