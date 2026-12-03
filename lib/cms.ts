import {
  ACCOMMODATIONS,
  AccommodationSlot,
  CROSS_SECTION_ITEMS,
  CrossSectionItem,
  EXPERIENCES,
  ExperienceItem,
  FACILITIES,
  FacilityItem,
  FLOATING_BOOKING_CHANNELS,
  FloatingBookingChannel,
  GALLERY_ITEMS,
  GalleryItem,
  PROPERTY_BRAND,
  PROPERTY_CONTACT,
  PropertyContactConfig,
} from './propertyConfig';

export const ADMIN_EMAIL = 'talallabeliwattaresort@gmail.com';
export const ADMIN_EMAILS = [
  'talallabeliwattaresort@gmail.com',
  'merlinfiverr0@gmail.com',
] as const;
export const ADMIN_PASSWORD = 'g2jabB80';

export function verifyAdminCredentials(email: string, password: string): boolean {
  const normalized = email.trim().toLowerCase();
  return (
    ADMIN_EMAILS.some((allowed) => allowed.toLowerCase() === normalized) &&
    password === ADMIN_PASSWORD
  );
}

export interface SiteBrandConfig {
  name: string;
  tagline: string;
  alternativeMessaging: string[];
  hero: {
    eyebrow: string;
    heading: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    heroImage: string;
    heroImages: string[];
    heroImageAlt: string;
  };
  intro: {
    eyebrow: string;
    heading: string;
    description: string;
  };
  about: {
    label: string;
    heading: string;
    paragraphs: string[];
  };
  accommodationSection: {
    label: string;
    heading: string;
    description: string;
  };
  facilitiesSection: {
    heading: string;
    description: string;
  };
  experiencesSection: {
    label: string;
    heading: string;
    description: string;
  };
  gallerySection: {
    heading: string;
    description: string;
  };
  reservationsSection: {
    heading: string;
    description: string;
  };
  contactSection: {
    heading: string;
    description: string;
  };
  sectionImages: {
    homeStoryImage: string;
    homeAccommodationImage: string;
    homeExperiencesImage: string;
    homeContactImage: string;
    aboutStoryImage: string;
    aboutCoastlineImage: string;
  };
  footerDescription: string;
}

export interface SiteContent {
  brand: SiteBrandConfig;
  contact: PropertyContactConfig;
  crossSectionItems: CrossSectionItem[];
  floatingChannels: FloatingBookingChannel[];
  accommodations: AccommodationSlot[];
  facilities: FacilityItem[];
  experiences: ExperienceItem[];
  galleryItems: GalleryItem[];
}

export function getDefaultSiteContent(): SiteContent {
  return {
    brand: {
      name: PROPERTY_BRAND.name,
      tagline: PROPERTY_BRAND.tagline,
      alternativeMessaging: [...PROPERTY_BRAND.alternativeMessaging],
      hero: {
        ...PROPERTY_BRAND.hero,
        heroImages: [...PROPERTY_BRAND.hero.heroImages],
      },
      intro: { ...PROPERTY_BRAND.intro },
      about: {
        label: PROPERTY_BRAND.about.label,
        heading: PROPERTY_BRAND.about.heading,
        paragraphs: [...PROPERTY_BRAND.about.paragraphs],
      },
      accommodationSection: { ...PROPERTY_BRAND.accommodationSection },
      facilitiesSection: { ...PROPERTY_BRAND.facilitiesSection },
      experiencesSection: { ...PROPERTY_BRAND.experiencesSection },
      gallerySection: { ...PROPERTY_BRAND.gallerySection },
      reservationsSection: { ...PROPERTY_BRAND.reservationsSection },
      contactSection: { ...PROPERTY_BRAND.contactSection },
      sectionImages: { ...PROPERTY_BRAND.sectionImages },
      footerDescription: PROPERTY_BRAND.footerDescription,
    },
    contact: {
      ...PROPERTY_CONTACT,
      socialLinks: PROPERTY_CONTACT.socialLinks.map((s) => ({ ...s })),
    },
    crossSectionItems: CROSS_SECTION_ITEMS.map((item) => ({ ...item })),
    floatingChannels: FLOATING_BOOKING_CHANNELS.map((item) => ({ ...item })),
    accommodations: ACCOMMODATIONS.map((item) => ({
      ...item,
      photos: Array.isArray(item.photos) ? [...item.photos] : [],
      amenities: [...item.amenities],
    })),
    facilities: FACILITIES.map((item) => ({ ...item })),
    experiences: EXPERIENCES.map((item) => ({ ...item })),
    galleryItems: GALLERY_ITEMS.map((item) => ({ ...item })),
  };
}

function normalizeLegacyBrandText(text: string): string {
  return text
    .replace(/Talalla\s+Beliatte\s+Villa/gi, 'Talalla Beliwatta Resort')
    .replace(/TALALLA\s+BELIATTE\s+VILLA/g, 'TALALLA BELIWATTA RESORT')
    .replace(/Talalla\s*&\s*Beliatte/gi, 'Talalla & Beliwatta')
    .replace(/Talalla\s*\/\s*Beliatte/gi, 'Talalla / Beliwatta')
    .replace(/Talalla\+Beliatte\+Villa/gi, 'Talalla+Beliwatta+Resort')
    .replace(/Talalla%20Beliatte%20Villa/gi, 'Talalla%20Beliwatta%20Resort');
}

function cleanFirestoreImageSrc(src: unknown): string {
  if (typeof src !== 'string') return '';
  const trimmed = src.trim();
  if (!trimmed) return '';
  if (
    trimmed.startsWith('/images/property/') ||
    trimmed.startsWith('/images/srilanka/') ||
    trimmed.startsWith('/public/images/property/') ||
    trimmed.startsWith('/public/images/srilanka/')
  ) {
    return '';
  }
  return trimmed;
}

export function sanitizeSiteContent(
  raw: Partial<SiteContent> | null | undefined
): SiteContent {
  const defaults = getDefaultSiteContent();
  if (!raw || typeof raw !== 'object') {
    return defaults;
  }

  const rawBrand = raw.brand;
  const normalizedName =
    typeof rawBrand?.name === 'string' && rawBrand.name.trim()
      ? normalizeLegacyBrandText(rawBrand.name)
      : defaults.brand.name;

  const brand: SiteBrandConfig = {
    ...defaults.brand,
    ...(rawBrand || {}),
    name: normalizedName,
    footerDescription:
      typeof rawBrand?.footerDescription === 'string' && rawBrand.footerDescription.trim()
        ? normalizeLegacyBrandText(rawBrand.footerDescription)
        : defaults.brand.footerDescription,
    alternativeMessaging: Array.isArray(rawBrand?.alternativeMessaging)
      ? rawBrand.alternativeMessaging.slice(0, 10)
      : defaults.brand.alternativeMessaging,
    hero: (() => {
      const rawHero = rawBrand?.hero;
      const cleanedImages = Array.isArray(rawHero?.heroImages)
        ? rawHero.heroImages
            .map((img) => cleanFirestoreImageSrc(img))
            .filter(Boolean)
            .slice(0, 12)
        : [];
      const singleCleaned = cleanFirestoreImageSrc(rawHero?.heroImage);
      const fallbackSingle = singleCleaned
        ? [singleCleaned]
        : defaults.brand.hero.heroImages;
      const resolvedImages =
        cleanedImages.length > 0 ? cleanedImages : fallbackSingle;
      return {
        ...defaults.brand.hero,
        ...(rawHero || {}),
        eyebrow:
          typeof rawHero?.eyebrow === 'string' && rawHero.eyebrow.trim()
            ? normalizeLegacyBrandText(rawHero.eyebrow)
            : defaults.brand.hero.eyebrow,
        heroImages: resolvedImages,
        heroImage: resolvedImages[0] ?? defaults.brand.hero.heroImage,
      };
    })(),
    intro: {
      ...defaults.brand.intro,
      ...(rawBrand?.intro || {}),
      description:
        typeof rawBrand?.intro?.description === 'string' && rawBrand.intro.description.trim()
          ? normalizeLegacyBrandText(rawBrand.intro.description)
          : defaults.brand.intro.description,
    },
    about: {
      ...defaults.brand.about,
      ...(rawBrand?.about || {}),
      paragraphs: Array.isArray(rawBrand?.about?.paragraphs)
        ? rawBrand.about.paragraphs.slice(0, 15).map((p) =>
            typeof p === 'string' ? normalizeLegacyBrandText(p) : p
          )
        : defaults.brand.about.paragraphs,
    },
    accommodationSection: {
      ...defaults.brand.accommodationSection,
      ...(rawBrand?.accommodationSection || {}),
    },
    facilitiesSection: {
      ...defaults.brand.facilitiesSection,
      ...(rawBrand?.facilitiesSection || {}),
    },
    experiencesSection: {
      ...defaults.brand.experiencesSection,
      ...(rawBrand?.experiencesSection || {}),
    },
    gallerySection: {
      ...defaults.brand.gallerySection,
      ...(rawBrand?.gallerySection || {}),
    },
    reservationsSection: {
      ...defaults.brand.reservationsSection,
      ...(rawBrand?.reservationsSection || {}),
    },
    contactSection: {
      ...defaults.brand.contactSection,
      ...(rawBrand?.contactSection || {}),
      description:
        typeof rawBrand?.contactSection?.description === 'string' &&
        rawBrand.contactSection.description.trim()
          ? normalizeLegacyBrandText(rawBrand.contactSection.description)
          : defaults.brand.contactSection.description,
    },
    sectionImages: {
      homeStoryImage:
        cleanFirestoreImageSrc(rawBrand?.sectionImages?.homeStoryImage) ||
        defaults.brand.sectionImages.homeStoryImage,
      homeAccommodationImage:
        cleanFirestoreImageSrc(rawBrand?.sectionImages?.homeAccommodationImage) ||
        defaults.brand.sectionImages.homeAccommodationImage,
      homeExperiencesImage:
        cleanFirestoreImageSrc(rawBrand?.sectionImages?.homeExperiencesImage) ||
        defaults.brand.sectionImages.homeExperiencesImage,
      homeContactImage:
        cleanFirestoreImageSrc(rawBrand?.sectionImages?.homeContactImage) ||
        defaults.brand.sectionImages.homeContactImage,
      aboutStoryImage:
        cleanFirestoreImageSrc(rawBrand?.sectionImages?.aboutStoryImage) ||
        defaults.brand.sectionImages.aboutStoryImage,
      aboutCoastlineImage:
        cleanFirestoreImageSrc(rawBrand?.sectionImages?.aboutCoastlineImage) ||
        defaults.brand.sectionImages.aboutCoastlineImage,
    },
  };

  const contact: PropertyContactConfig = {
    ...defaults.contact,
    ...(raw.contact || {}),
    officialName:
      typeof raw.contact?.officialName === 'string' && raw.contact.officialName.trim()
        ? normalizeLegacyBrandText(raw.contact.officialName)
        : defaults.contact.officialName,
    locationRegion:
      typeof raw.contact?.locationRegion === 'string' && raw.contact.locationRegion.trim()
        ? normalizeLegacyBrandText(raw.contact.locationRegion)
        : defaults.contact.locationRegion,
    address:
      typeof raw.contact?.address === 'string' && raw.contact.address.trim()
        ? normalizeLegacyBrandText(raw.contact.address)
        : defaults.contact.address,
    socialLinks: Array.isArray(raw.contact?.socialLinks)
      ? raw.contact.socialLinks.slice(0, 10)
      : defaults.contact.socialLinks,
  };

  return {
    brand,
    contact,
    crossSectionItems:
      Array.isArray(raw.crossSectionItems) && raw.crossSectionItems.length > 0
        ? raw.crossSectionItems.slice(0, 10).map((item) => ({
            ...item,
            title:
              typeof item.title === 'string'
                ? normalizeLegacyBrandText(item.title)
                : item.title,
          }))
        : defaults.crossSectionItems,
    floatingChannels:
      Array.isArray(raw.floatingChannels) && raw.floatingChannels.length > 0
        ? raw.floatingChannels.slice(0, 10).map((ch) => ({
            ...ch,
            href:
              typeof ch.href === 'string'
                ? normalizeLegacyBrandText(ch.href)
                : ch.href,
          }))
        : defaults.floatingChannels,
    accommodations:
      Array.isArray(raw.accommodations) && raw.accommodations.length > 0
        ? raw.accommodations.slice(0, 50).map((acc) => {
            const cleanedPhoto = cleanFirestoreImageSrc(acc.photoUrl);
            const cleanedPhotos = Array.isArray(acc.photos)
              ? acc.photos
                  .map((p) => cleanFirestoreImageSrc(p))
                  .filter(Boolean)
                  .slice(0, 12)
              : [];
            return {
              ...acc,
              photoUrl: cleanedPhoto || cleanedPhotos[0] || null,
              photos: cleanedPhotos,
              shortDescription:
                typeof acc.shortDescription === 'string'
                  ? normalizeLegacyBrandText(acc.shortDescription)
                  : acc.shortDescription,
            };
          })
        : defaults.accommodations,
    facilities:
      Array.isArray(raw.facilities) && raw.facilities.length > 0
        ? raw.facilities.slice(0, 50)
        : defaults.facilities,
    experiences:
      Array.isArray(raw.experiences) && raw.experiences.length > 0
        ? raw.experiences.slice(0, 50).map((exp) => ({
            ...exp,
            image: cleanFirestoreImageSrc(exp.image),
          }))
        : defaults.experiences,
    galleryItems:
      Array.isArray(raw.galleryItems) && raw.galleryItems.length > 0
        ? raw.galleryItems
            .filter((gal) => gal && gal.id !== 'gal-test')
            .slice(0, 100)
            .map((gal) => {
              const cleanedImg = cleanFirestoreImageSrc(gal.image);
              return {
                ...gal,
                image: cleanedImg || null,
                caption:
                  typeof gal.caption === 'string'
                    ? normalizeLegacyBrandText(gal.caption)
                    : gal.caption,
                alt:
                  typeof gal.alt === 'string'
                    ? normalizeLegacyBrandText(gal.alt)
                    : gal.alt,
              };
            })
        : defaults.galleryItems,
  };
}

export function addAccommodation(
  content: SiteContent,
  item: AccommodationSlot
): SiteContent {
  return {
    ...content,
    accommodations: [...content.accommodations, item].slice(0, 50),
  };
}

export function updateAccommodation(
  content: SiteContent,
  id: string,
  patch: Partial<AccommodationSlot>
): SiteContent {
  return {
    ...content,
    accommodations: content.accommodations.map((room) =>
      room.id === id ? { ...room, ...patch } : room
    ),
  };
}

export function removeAccommodation(content: SiteContent, id: string): SiteContent {
  return {
    ...content,
    accommodations: content.accommodations.filter((room) => room.id !== id),
  };
}

export function addGalleryItem(content: SiteContent, item: GalleryItem): SiteContent {
  return {
    ...content,
    galleryItems: [item, ...content.galleryItems].slice(0, 100),
  };
}

export function updateGalleryItem(
  content: SiteContent,
  id: string,
  patch: Partial<GalleryItem>
): SiteContent {
  return {
    ...content,
    galleryItems: content.galleryItems.map((gal) =>
      gal.id === id ? { ...gal, ...patch } : gal
    ),
  };
}

export function removeGalleryItem(content: SiteContent, id: string): SiteContent {
  return {
    ...content,
    galleryItems: content.galleryItems.filter((gal) => gal.id !== id),
  };
}

export function addExperience(content: SiteContent, item: ExperienceItem): SiteContent {
  return {
    ...content,
    experiences: [...content.experiences, item].slice(0, 50),
  };
}

export function updateExperience(
  content: SiteContent,
  id: string,
  patch: Partial<ExperienceItem>
): SiteContent {
  return {
    ...content,
    experiences: content.experiences.map((exp) =>
      exp.id === id ? { ...exp, ...patch } : exp
    ),
  };
}

export function removeExperience(content: SiteContent, id: string): SiteContent {
  return {
    ...content,
    experiences: content.experiences.filter((exp) => exp.id !== id),
  };
}

export function addFacility(content: SiteContent, item: FacilityItem): SiteContent {
  return {
    ...content,
    facilities: [...content.facilities, item].slice(0, 50),
  };
}

export function updateFacility(
  content: SiteContent,
  id: string,
  patch: Partial<FacilityItem>
): SiteContent {
  return {
    ...content,
    facilities: content.facilities.map((fac) =>
      fac.id === id ? { ...fac, ...patch } : fac
    ),
  };
}

export function removeFacility(content: SiteContent, id: string): SiteContent {
  return {
    ...content,
    facilities: content.facilities.filter((fac) => fac.id !== id),
  };
}

export function addCrossSectionItem(
  content: SiteContent,
  item: CrossSectionItem
): SiteContent {
  return {
    ...content,
    crossSectionItems: [...content.crossSectionItems, item].slice(0, 10),
  };
}

export function updateCrossSectionItem(
  content: SiteContent,
  id: string,
  patch: Partial<CrossSectionItem>
): SiteContent {
  return {
    ...content,
    crossSectionItems: content.crossSectionItems.map((item) =>
      item.id === id ? { ...item, ...patch } : item
    ),
  };
}

export function removeCrossSectionItem(
  content: SiteContent,
  id: string
): SiteContent {
  return {
    ...content,
    crossSectionItems: content.crossSectionItems.filter((item) => item.id !== id),
  };
}

export function addHeroImage(content: SiteContent, imageUrl: string): SiteContent {
  const current =
    content.brand.hero.heroImages?.length > 0
      ? content.brand.hero.heroImages
      : [content.brand.hero.heroImage].filter(Boolean);
  const nextImages = [...current, imageUrl].slice(0, 12);
  return {
    ...content,
    brand: {
      ...content.brand,
      hero: {
        ...content.brand.hero,
        heroImages: nextImages,
        heroImage: nextImages[0] ?? content.brand.hero.heroImage,
      },
    },
  };
}

export function updateHeroImage(
  content: SiteContent,
  index: number,
  imageUrl: string
): SiteContent {
  const current =
    content.brand.hero.heroImages?.length > 0
      ? content.brand.hero.heroImages
      : [content.brand.hero.heroImage].filter(Boolean);
  const nextImages = current.map((url, idx) => (idx === index ? imageUrl : url));
  const primary =
    nextImages.find((u) => u.trim().length > 0) ?? content.brand.hero.heroImage;
  return {
    ...content,
    brand: {
      ...content.brand,
      hero: {
        ...content.brand.hero,
        heroImages: nextImages,
        heroImage: primary,
      },
    },
  };
}

export function removeHeroImage(content: SiteContent, index: number): SiteContent {
  const current =
    content.brand.hero.heroImages?.length > 0
      ? content.brand.hero.heroImages
      : [content.brand.hero.heroImage].filter(Boolean);
  if (current.length <= 1) return content;
  const nextImages = current.filter((_, idx) => idx !== index);
  const primary =
    nextImages.find((u) => u.trim().length > 0) ?? content.brand.hero.heroImage;
  return {
    ...content,
    brand: {
      ...content.brand,
      hero: {
        ...content.brand.hero,
        heroImages: nextImages,
        heroImage: primary,
      },
    },
  };
}

export function moveHeroImage(
  content: SiteContent,
  fromIndex: number,
  toIndex: number
): SiteContent {
  const current =
    content.brand.hero.heroImages?.length > 0
      ? [...content.brand.hero.heroImages]
      : [content.brand.hero.heroImage].filter(Boolean);
  if (
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= current.length ||
    toIndex >= current.length ||
    fromIndex === toIndex
  ) {
    return content;
  }
  const [moved] = current.splice(fromIndex, 1);
  current.splice(toIndex, 0, moved);
  const primary =
    current.find((u) => u.trim().length > 0) ?? content.brand.hero.heroImage;
  return {
    ...content,
    brand: {
      ...content.brand,
      hero: {
        ...content.brand.hero,
        heroImages: current,
        heroImage: primary,
      },
    },
  };
}

export function updateSectionImage(
  content: SiteContent,
  key: keyof SiteBrandConfig['sectionImages'],
  imageUrl: string
): SiteContent {
  return {
    ...content,
    brand: {
      ...content.brand,
      sectionImages: {
        ...content.brand.sectionImages,
        [key]: imageUrl,
      },
    },
  };
}

