'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Lock,
  LogOut,
  Plus,
  Trash2,
  Save,
  RotateCcw,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  BedDouble,
  Image as ImageIcon,
  Compass,
  Sparkles,
  FileText,
  Phone,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  Upload,
  Layers,
  CalendarCheck,
  Mail,
  MessageCircle,
  Clock,
  Check,
  XCircle,
  Search,
} from 'lucide-react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
} from 'firebase/auth';
import { auth } from '@/lib/firebase';
import {
  ADMIN_EMAIL,
  SiteContent,
  verifyAdminCredentials,
  addAccommodation,
  updateAccommodation,
  removeAccommodation,
  addGalleryItem,
  updateGalleryItem,
  removeGalleryItem,
  addExperience,
  updateExperience,
  removeExperience,
  addFacility,
  updateFacility,
  removeFacility,
  addCrossSectionItem,
  updateCrossSectionItem,
  removeCrossSectionItem,
  addHeroImage,
  updateHeroImage,
  removeHeroImage,
  moveHeroImage,
  updateSectionImage,
  SiteBrandConfig,
} from '@/lib/cms';
import {
  AccommodationSlot,
  CrossSectionItem,
  ExperienceItem,
  FacilityItem,
  FloatingBookingChannel,
  GALLERY_CATEGORIES,
  GalleryCategory,
  GalleryItem,
} from '@/lib/propertyConfig';
import {
  CompressImageOptions,
  readDeviceImageAsFirestoreDataUrl,
} from '@/lib/imageUpload';
import { useVilla } from '@/components/VillaProvider';
import { ReservationStatus } from '@/lib/booking';

const ADMIN_SESSION_KEY = 'talalla_admin_authenticated_v1';

type AdminTab =
  | 'reservations'
  | 'page-images'
  | 'accommodations'
  | 'gallery'
  | 'experiences'
  | 'facilities'
  | 'brand'
  | 'contact';

export function AdminPanelView() {
  const {
    siteContent,
    saveSiteContent,
    resetSiteContentToDefaults,
    isSyncingFirestore,
    lastSyncedAt,
    reservations,
    updateReservation,
    deleteReservation,
  } = useVilla();

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<AdminTab>('reservations');
  const [reservationStatusFilter, setReservationStatusFilter] = useState<
    'all' | ReservationStatus
  >('all');
  const [reservationSearch, setReservationSearch] = useState('');
  const [notesDraftById, setNotesDraftById] = useState<Record<string, string>>(
    {}
  );
  const [draftOverride, setDraftOverride] = useState<SiteContent | null>(null);
  const draft = draftOverride ?? siteContent;
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [uploadingSlotId, setUploadingSlotId] = useState<string | null>(null);

  const setDraft = (
    updater: SiteContent | ((prev: SiteContent) => SiteContent)
  ) => {
    setDraftOverride((prev) => {
      const base = prev ?? siteContent;
      return typeof updater === 'function' ? updater(base) : updater;
    });
  };

  const showToast = (msg: string) => {
    setStatusMessage(msg);
    setErrorMessage(null);
    window.setTimeout(() => {
      setStatusMessage((prev) => (prev === msg ? null : prev));
    }, 4000);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    if (!verifyAdminCredentials(emailInput, passwordInput)) {
      setAuthError(
        'Invalid admin credentials. Please check your admin email and password.'
      );
      return;
    }

    setIsAuthenticated(true);
    try {
      window.sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
    } catch {
      // Ignore sessionStorage error
    }

    try {
      await signInWithEmailAndPassword(
        auth,
        emailInput.trim(),
        passwordInput
      );
    } catch {
      try {
        await createUserWithEmailAndPassword(
          auth,
          emailInput.trim(),
          passwordInput
        );
      } catch {
        // Firestore rules also validate adminEmail + adminAccessKey directly on site_content/main
      }
    }
  };

  const handleLogout = async () => {
    setIsAuthenticated(false);
    setPasswordInput('');
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
      await signOut(auth);
    } catch {
      // Ignore signout error
    }
  };

  const persistDraft = async (next: SiteContent, successLabel: string) => {
    setDraft(next);
    try {
      await saveSiteContent(next);
      showToast(successLabel);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? `Failed to save to Firestore: ${err.message}`
          : 'Failed to save changes to Firestore.'
      );
    }
  };

  const handleDeviceImageUpload = async (
    slotId: string,
    file: File | undefined,
    applyImage: (baseContent: SiteContent, dataUrl: string) => SiteContent,
    successLabel: string,
    options?: CompressImageOptions
  ) => {
    if (!file) return;
    setUploadingSlotId(slotId);
    setErrorMessage(null);
    try {
      const dataUrl = await readDeviceImageAsFirestoreDataUrl(file, options);
      const next = applyImage(draft, dataUrl);
      await persistDraft(next, successLabel);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Could not upload image from device storage.'
      );
    } finally {
      setUploadingSlotId(null);
    }
  };

  // --- CRUD Handlers: Accommodations ---
  const handleAddRoom = async () => {
    const idx = draft.accommodations.length + 1;
    const newRoom: AccommodationSlot = {
      id: `room-slot-${Date.now()}`,
      slug: `accommodation-option-${idx}-${Date.now().toString().slice(-4)}`,
      name: `Accommodation Option 0${idx}`,
      shortDescription:
        'Welcoming coastal guest room with natural light, comfortable bedding, and serene garden views.',
      photoUrl: null,
      photos: [],
      photoSlotLabel: `Room Photograph 0${idx}`,
      photoReplaceHint: 'Upload via Admin Panel to Firestore',
      maxGuests: '2 Guests',
      bedConfiguration: '1 King Bed',
      roomSize: '32 m²',
      bathroomDetails: 'Private ensuite bathroom',
      amenities: ['Free Wi-Fi', 'Garden View', 'Private Terrace'],
      nightlyPrice: 'Rate on enquiry',
      isPlaceholder: false,
    };
    const next = addAccommodation(draft, newRoom);
    await persistDraft(next, `Added "${newRoom.name}" and saved to Firestore.`);
  };

  const handleDeleteRoom = async (room: AccommodationSlot) => {
    const next = removeAccommodation(draft, room.id);
    await persistDraft(
      next,
      `Removed "${room.name}" from Firestore and live site.`
    );
  };

  const handleAddRoomCarouselPhoto = async (
    room: AccommodationSlot,
    filesInput: FileList | File[] | undefined | null
  ) => {
    if (!filesInput) return;
    const files = Array.from(filesInput).filter(
      (f) => f && f.type.startsWith('image/')
    );
    if (files.length === 0) return;

    const slotId = `room-extra-${room.id}`;
    setUploadingSlotId(slotId);
    setErrorMessage(null);
    try {
      let currentPhotos = Array.isArray(room.photos) ? [...room.photos] : [];
      for (const file of files) {
        if (currentPhotos.length >= 10) break;
        const dataUrl = await readDeviceImageAsFirestoreDataUrl(file);
        currentPhotos = [...currentPhotos, dataUrl];
      }
      const next = updateAccommodation(draft, room.id, {
        photos: currentPhotos,
        photoUrl: room.photoUrl || currentPhotos[0] || null,
        isPlaceholder: false,
      });
      await persistDraft(
        next,
        `Uploaded additional carousel photograph(s) for "${room.name}" to Firestore.`
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Could not upload additional room photograph.'
      );
    } finally {
      setUploadingSlotId(null);
    }
  };

  const handleRemoveRoomCarouselPhoto = async (
    room: AccommodationSlot,
    photoIndex: number
  ) => {
    const currentPhotos = Array.isArray(room.photos) ? [...room.photos] : [];
    const nextPhotos = currentPhotos.filter((_, i) => i !== photoIndex);
    const next = updateAccommodation(draft, room.id, {
      photos: nextPhotos,
    });
    await persistDraft(
      next,
      `Removed carousel photograph #${photoIndex + 1} from "${room.name}".`
    );
  };

  // --- CRUD Handlers: Gallery ---
  const handleDeleteGalleryPhoto = async (item: GalleryItem) => {
    const next = removeGalleryItem(draft, item.id);
    await persistDraft(
      next,
      `Deleted "${item.title}" from Firestore and live gallery.`
    );
  };

  const handleBatchUploadGalleryPhotos = async (
    filesInput: FileList | File[] | undefined | null
  ) => {
    if (!filesInput) return;
    const files = Array.from(filesInput).filter(
      (f) => f && f.type.startsWith('image/')
    );
    if (files.length === 0) return;

    setUploadingSlotId('gallery-new');
    setErrorMessage(null);
    try {
      let nextContent = draft;
      let addedCount = 0;
      for (const file of files) {
        const cleanTitle =
          file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ') ||
          'New Coastal Resort Photograph';
        const dataUrl = await readDeviceImageAsFirestoreDataUrl(file);
        nextContent = addGalleryItem(nextContent, {
          id: `gal-${Date.now()}-${addedCount}`,
          title: cleanTitle,
          category: 'Property',
          caption:
            'Peaceful coastal architecture and tropical garden surroundings.',
          image: dataUrl,
          alt: cleanTitle,
        });
        addedCount += 1;
      }
      if (addedCount > 0) {
        await persistDraft(
          nextContent,
          addedCount === 1
            ? 'Uploaded new gallery photograph to Firestore.'
            : `Uploaded ${addedCount} gallery photographs to Firestore.`
        );
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Could not upload gallery photograph(s).'
      );
    } finally {
      setUploadingSlotId(null);
    }
  };

  // --- CRUD Handlers: Experiences ---
  const handleAddExperience = async () => {
    const newExp: ExperienceItem = {
      id: `exp-${Date.now()}`,
      slug: `coastal-destination-${Date.now().toString().slice(-4)}`,
      name: 'New Southern Coast Destination',
      regionLabel: 'Southern Coast · Sri Lanka',
      description:
        'Explore scenic sandy bays, palm-fringed headlands, and local coastal culture.',
      image: '',
      alt: 'Southern Sri Lanka coastline view',
      mapsUrl:
        'https://www.google.com/maps/search/?api=1&query=Talalla+Beach+Sri+Lanka',
    };
    const next = addExperience(draft, newExp);
    await persistDraft(
      next,
      `Added "${newExp.name}" and saved to Firestore.`
    );
  };

  const handleDeleteExperience = async (item: ExperienceItem) => {
    const next = removeExperience(draft, item.id);
    await persistDraft(
      next,
      `Removed "${item.name}" from Firestore and live site.`
    );
  };

  // --- CRUD Handlers: Facilities ---
  const handleAddFacility = async () => {
    const newFac: FacilityItem = {
      id: `fac-${Date.now()}`,
      name: 'New Resort Facility',
      description:
        'Thoughtfully provided facility for a relaxing and comfortable coastal stay.',
      statusNote: 'Available for guests',
    };
    const next = addFacility(draft, newFac);
    await persistDraft(next, `Added "${newFac.name}" and saved to Firestore.`);
  };

  const handleDeleteFacility = async (item: FacilityItem) => {
    const next = removeFacility(draft, item.id);
    await persistDraft(
      next,
      `Removed "${item.name}" from Firestore and live site.`
    );
  };

  // --- CRUD Handlers: Cross-Section Cards ---
  const handleAddCrossCard = async () => {
    const idx = draft.crossSectionItems.length + 1;
    const newCard: CrossSectionItem = {
      id: `cross-${Date.now()}`,
      indexLabel: `0${idx}`,
      eyebrow: 'COASTAL HIGHLIGHT',
      title: 'New Highlight Title',
      description:
        'Describe this property highlight or guest experience below the hero banner.',
      href: '/contact',
      linkLabel: 'Enquire Now',
    };
    const next = addCrossSectionItem(draft, newCard);
    await persistDraft(next, 'Added new cross-section card to Firestore.');
  };

  const handleDeleteCrossCard = async (item: CrossSectionItem) => {
    const next = removeCrossSectionItem(draft, item.id);
    await persistDraft(
      next,
      `Deleted cross-section card "${item.title}" from Firestore.`
    );
  };

  // --- CRUD Handlers: Floating Channels ---
  const handleAddFloatingChannel = async () => {
    const newChannel: FloatingBookingChannel = {
      id: 'whatsapp',
      label: 'New Booking Link',
      sublabel: 'Open Booking Channel',
      href: 'https://www.airbnb.com/s/Talalla--Sri-Lanka/homes',
      logoSrc: '/images/logos/airbnb.svg',
      badgeColor: '#183D35',
    };
    const next: SiteContent = {
      ...draft,
      floatingChannels: [...draft.floatingChannels, newChannel].slice(0, 10),
    };
    await persistDraft(next, 'Added new floating channel to Firestore.');
  };

  const handleDeleteFloatingChannel = async (index: number) => {
    const next: SiteContent = {
      ...draft,
      floatingChannels: draft.floatingChannels.filter((_, idx) => idx !== index),
    };
    await persistDraft(next, 'Removed floating channel from Firestore.');
  };

  // --- CRUD Handlers: Social Media Links ---
  const handleAddSocialLink = () => {
    setDraft((prev) => ({
      ...prev,
      contact: {
        ...prev.contact,
        socialLinks: [
          ...prev.contact.socialLinks,
          { label: 'Instagram', href: 'https://instagram.com/' },
        ].slice(0, 10),
      },
    }));
  };

  const handleRemoveSocialLink = (index: number) => {
    setDraft((prev) => ({
      ...prev,
      contact: {
        ...prev.contact,
        socialLinks: prev.contact.socialLinks.filter((_, idx) => idx !== index),
      },
    }));
  };

  // --- CRUD Handlers: Hero Background Images ---
  const resolvedHeroImages =
    draft.brand.hero.heroImages && draft.brand.hero.heroImages.length > 0
      ? draft.brand.hero.heroImages
      : draft.brand.hero.heroImage
        ? [draft.brand.hero.heroImage]
        : [];

  const handleAddHeroImageFromDevice = async (
    filesInput: FileList | File[] | File | undefined | null
  ) => {
    if (!filesInput) return;
    const files: File[] =
      filesInput instanceof File
        ? [filesInput]
        : Array.from(filesInput).filter((f) => f && f.type.startsWith('image/'));
    if (files.length === 0) return;

    setUploadingSlotId('hero-new');
    setErrorMessage(null);
    try {
      let nextContent = draft;
      let addedCount = 0;
      for (const file of files) {
        const currentCount = nextContent.brand.hero.heroImages?.length || 0;
        if (currentCount >= 12) break;
        const dataUrl = await readDeviceImageAsFirestoreDataUrl(file, {
          preset: 'hero',
        });
        nextContent = addHeroImage(nextContent, dataUrl);
        addedCount += 1;
      }
      if (addedCount > 0) {
        await persistDraft(
          nextContent,
          addedCount === 1
            ? 'Uploaded new Full-HD hero image from device to Firestore and synced live.'
            : `Uploaded ${addedCount} Full-HD hero images from device to Firestore and synced live.`
        );
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : 'Could not upload hero image(s) from device storage.'
      );
    } finally {
      setUploadingSlotId(null);
    }
  };

  const handleRemoveHeroImage = async (index: number) => {
    const next = removeHeroImage(draft, index);
    await persistDraft(next, 'Removed hero image and updated Firestore.');
  };

  const handleMoveHeroImage = async (fromIndex: number, toIndex: number) => {
    const next = moveHeroImage(draft, fromIndex, toIndex);
    await persistDraft(next, 'Reordered hero images and synced to Firestore.');
  };

  const labelClass =
    'block text-[11px] font-semibold uppercase tracking-[0.14em] text-[#183D35] mb-1.5';
  const inputClass =
    'w-full h-10 px-3.5 rounded-lg border border-[#E2D9C8] bg-[#F7F3EA]/70 text-[#30312C] text-[14px] placeholder:text-[#62635C] focus:outline-none focus:bg-white focus:border-[#183D35] focus:ring-2 focus:ring-[#183D35]/15 transition-colors';
  const textareaClass =
    'w-full p-3.5 rounded-lg border border-[#E2D9C8] bg-[#F7F3EA]/70 text-[#30312C] text-[14px] leading-relaxed placeholder:text-[#62635C] focus:outline-none focus:bg-white focus:border-[#183D35] focus:ring-2 focus:ring-[#183D35]/15 transition-colors resize-y';

  // --- Admin Login Screen ---
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F7F3EA] text-[#30312C] flex flex-col justify-between px-6 py-12">
        <div className="max-w-[1320px] w-full mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="font-display font-medium text-[22px] tracking-[-0.015em] text-[#183D35] hover:text-[#235347] transition-colors"
          >
            {siteContent.brand.name}
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[13px] font-semibold uppercase tracking-[0.12em] text-[#183D35] hover:text-[#235347] transition-colors"
          >
            View Live Website
            <ExternalLink className="w-4 h-4 text-[#D0A878]" />
          </Link>
        </div>

        <main className="w-full max-w-[460px] mx-auto my-auto bg-white border border-[#E2D9C8] rounded-2xl p-8 sm:p-10 shadow-[0_14px_40px_rgba(24,61,53,0.08)]">
          <div className="w-12 h-12 rounded-xl bg-[#183D35] text-[#D0A878] flex items-center justify-center mb-5">
            <Lock className="w-5 h-5" />
          </div>

          <p className="text-[11px] font-semibold tracking-[0.2em] text-[#183D35] uppercase">
            Firestore CMS Portal
          </p>
          <h1 className="font-display font-medium text-[30px] text-[#183D35] mt-1">
            Admin Panel Sign In
          </h1>
          <p className="text-[14px] text-[#30312C]/80 leading-relaxed mt-2 mb-6">
            Sign in to manage all images, hero slides, asymmetric collage photos,
            room carousels, gallery items, experiences, facilities, reservations,
            and website text in real time.
          </p>

          {authError && (
            <div
              role="alert"
              className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-[13px] flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="admin-email" className={labelClass}>
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="username"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="talallabeliwattaresort@gmail.com"
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="admin-password" className={labelClass}>
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter admin password"
                  className={`${inputClass} pr-10`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#62635C] hover:text-[#183D35] cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[13px] font-semibold uppercase tracking-[0.12em] transition-colors cursor-pointer mt-2 shadow-[0_6px_18px_rgba(24,61,53,0.2)]"
            >
              Sign In to Admin Panel
            </button>
          </form>
        </main>

        <p className="text-center text-[12px] text-[#62635C]">
          Connected to Firebase Project: <span className="font-semibold text-[#183D35]">talallavilla</span> · Firestore Real-Time CMS
        </p>
      </div>
    );
  }

  // --- Authenticated Admin CMS Workspace ---
  const TABS: Array<{
    id: AdminTab;
    label: string;
    count?: number;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      id: 'reservations',
      label: 'Reservations',
      count: reservations.length,
      icon: CalendarCheck,
    },
    {
      id: 'page-images',
      label: 'All Site Images (By Page & Section)',
      icon: Layers,
    },
    {
      id: 'accommodations',
      label: 'Accommodations & Room Photos',
      count: draft.accommodations.length,
      icon: BedDouble,
    },
    {
      id: 'gallery',
      label: 'Gallery Photos',
      count: draft.galleryItems.length,
      icon: ImageIcon,
    },
    {
      id: 'experiences',
      label: 'Experiences',
      count: draft.experiences.length,
      icon: Compass,
    },
    {
      id: 'facilities',
      label: 'Facilities',
      count: draft.facilities.length,
      icon: Sparkles,
    },
    {
      id: 'brand',
      label: 'All Page Text & Copy',
      icon: FileText,
    },
    {
      id: 'contact',
      label: 'Contact, Social & Partners',
      count: draft.floatingChannels.length,
      icon: Phone,
    },
  ];

  const HOME_SECTION_IMAGE_SLOTS: Array<{
    key: keyof SiteBrandConfig['sectionImages'];
    sectionBadge: string;
    title: string;
    description: string;
  }> = [
    {
      key: 'homeStoryImage',
      sectionBadge: 'Home Page · Asymmetric Collage (Primary Left Tall Frame)',
      title: 'Collage Primary Frame — Tropical Grounds & Architecture',
      description:
        'Tall primary photograph on the left side of the Asymmetric Resort Photography Collage next to the Resort Introduction.',
    },
    {
      key: 'homeAccommodationImage',
      sectionBadge: 'Home Page · Asymmetric Collage (Top-Right Frame)',
      title: 'Collage Top-Right Frame — Coastal Suite Interiors',
      description:
        'Top-right stacked photograph in the Asymmetric Resort Photography Collage on the Home page.',
    },
    {
      key: 'aboutCoastlineImage',
      sectionBadge: 'Home Page · Asymmetric Collage (Bottom-Right Frame)',
      title: 'Collage Bottom-Right Frame — Garden & Southern Shoreline',
      description:
        'Bottom-right stacked photograph in the Asymmetric Resort Photography Collage on the Home page.',
    },
    {
      key: 'aboutStoryImage',
      sectionBadge: 'Home Page · Our Story Split Section',
      title: 'Our Story Feature Photograph',
      description:
        'Large 4:3 feature photograph displayed next to "More Than Just a Place to Stay" in the Our Story section.',
    },
    {
      key: 'homeContactImage',
      sectionBadge: 'Home Page · Contact & Direct Reservations Split',
      title: 'Contact & Reservations Feature Photograph',
      description:
        'Feature photograph displayed next to "Let\'s Plan Your Stay" above the satellite map.',
    },
    {
      key: 'homeExperiencesImage',
      sectionBadge: 'Home Page · Coastal Highlights Fallback Frame',
      title: 'Southern Coast Highlights Feature Photograph',
      description:
        'Additional coastal highlight photograph used for southern coastline editorial frames.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#F7F3EA] text-[#30312C] flex flex-col">
      {/* Top Admin Header Bar */}
      <header className="sticky top-0 z-40 bg-[#183D35] text-[#F7F3EA] border-b border-[#D0A878]/30 shadow-md">
        <div className="max-w-[1340px] mx-auto px-6 h-[78px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="font-display font-medium text-[20px] sm:text-[23px] tracking-[-0.01em] text-[#F7F3EA] hover:text-[#D0A878] transition-colors whitespace-nowrap"
            >
              {draft.brand.name}
            </Link>
            <span className="text-[#D0A878]/50" aria-hidden="true">
              /
            </span>
            <span className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#D0A878] truncate">
              Admin CMS ({emailInput.trim() || ADMIN_EMAIL})
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 border border-white/20 text-[#F7F3EA] text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors whitespace-nowrap"
            >
              View Live Site
              <ExternalLink className="w-3.5 h-3.5 text-[#D0A878]" />
            </Link>

            <button
              type="button"
              disabled={isSyncingFirestore}
              onClick={() =>
                persistDraft(
                  draft,
                  'All changes saved to Firestore and published live.'
                )
              }
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#D0A878] hover:bg-[#C29663] disabled:opacity-60 text-[#183D35] text-[12px] font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer whitespace-nowrap shadow-sm"
            >
              <Save className="w-4 h-4" />
              {isSyncingFirestore ? 'Saving to Firestore...' : 'Save All Changes'}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out of Admin Panel"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-white/20 hover:border-[#D0A878] text-[#F7F3EA]/85 hover:text-[#F7F3EA] text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1340px] w-full mx-auto px-6 py-10 space-y-8">
        {/* Status Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#E2D9C8] rounded-xl px-6 py-4 shadow-[0_4px_16px_rgba(24,61,53,0.04)]">
          <div className="space-y-0.5">
            <p className="text-[14px] font-semibold text-[#183D35]">
              Live Firestore Content &amp; Media Manager · Project{' '}
              <span className="text-[#D0A878] font-bold">talallavilla</span>
            </p>
            <p className="text-[13px] text-[#30312C]/75">
              Every photograph and text block you edit here is saved directly to Firestore (
              <code>site_content/main</code> &amp; <code>/site_media</code>) and updates the live
              resort website immediately.
              {lastSyncedAt ? ` Last synced at ${lastSyncedAt}.` : ''}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E2D9C8] hover:border-red-300 text-[12px] font-semibold text-[#62635C] hover:text-red-700 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Defaults
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={async () => {
                    setConfirmReset(false);
                    await resetSiteContentToDefaults();
                    setDraftOverride(null);
                    showToast('Restored default site content in Firestore.');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[12px] font-semibold cursor-pointer"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 rounded-lg border border-[#E2D9C8] text-[12px] font-semibold text-[#62635C] cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Toast Feedback */}
        {statusMessage && (
          <div
            role="status"
            className="p-4 rounded-xl bg-[#183D35] border border-[#D0A878]/50 text-[#F7F3EA] text-[14px] font-medium flex items-center gap-2.5 shadow-sm"
          >
            <CheckCircle2 className="w-5 h-5 text-[#D0A878] shrink-0" />
            <span>{statusMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-[14px] flex items-center gap-2.5"
          >
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Section Tabs */}
        <div
          role="tablist"
          aria-label="Admin content sections"
          className="flex flex-wrap items-center gap-2 border-b border-[#E2D9C8] pb-4"
        >
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#183D35] text-[#F7F3EA] shadow-sm'
                    : 'bg-white border border-[#E2D9C8] text-[#30312C]/80 hover:text-[#183D35] hover:border-[#D0A878]'
                }`}
              >
                <Icon className={`w-4 h-4 ${active ? 'text-[#D0A878]' : 'text-[#183D35]'}`} />
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && (
                  <span
                    className={`text-[11px] tabular-nums px-1.5 py-0.5 rounded-md ${
                      active
                        ? 'bg-[#D0A878] text-[#183D35] font-bold'
                        : 'bg-[#F7F3EA] text-[#183D35]'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* TAB: RESERVATIONS SYNCED FROM FIRESTORE */}
        {activeTab === 'reservations' && (() => {
          const pendingCount = reservations.filter((r) => r.status === 'pending').length;
          const confirmedCount = reservations.filter((r) => r.status === 'confirmed').length;
          const cancelledCount = reservations.filter((r) => r.status === 'cancelled').length;

          const searchLower = reservationSearch.trim().toLowerCase();
          const filteredReservations = reservations.filter((res) => {
            if (
              reservationStatusFilter !== 'all' &&
              res.status !== reservationStatusFilter
            ) {
              return false;
            }
            if (!searchLower) return true;
            return (
              res.fullName.toLowerCase().includes(searchLower) ||
              res.email.toLowerCase().includes(searchLower) ||
              res.contactNumber.toLowerCase().includes(searchLower) ||
              res.accommodationName.toLowerCase().includes(searchLower) ||
              res.id.toLowerCase().includes(searchLower)
            );
          });

          return (
            <section className="space-y-6">
              {/* Top Overview & Stats */}
              <div className="bg-white border border-[#E2D9C8] rounded-2xl p-6 sm:p-7 space-y-6 shadow-[0_6px_24px_rgba(24,61,53,0.05)]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#183D35]">
                      Real-Time Firestore Reservations (<code>/reservations</code>)
                    </p>
                    <h2 className="font-display font-medium text-[26px] text-[#183D35] mt-0.5">
                      Guest Reservations &amp; Availability Enquiries ({reservations.length})
                    </h2>
                    <p className="text-[14px] text-[#30312C]/75 mt-1">
                      Every reservation submitted on the Booking page or Contact page is saved
                      directly to Firestore and synced here in real time.
                    </p>
                  </div>

                  <Link
                    href="/booking"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F7F3EA] border border-[#E2D9C8] hover:border-[#D0A878] text-[#183D35] text-[12px] font-semibold uppercase tracking-[0.1em] transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Open Booking Page</span>
                    <ExternalLink className="w-3.5 h-3.5 text-[#D0A878]" />
                  </Link>
                </div>

                {/* Summary Stat Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 rounded-xl bg-[#F7F3EA] border border-[#E2D9C8]">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#62635C]">
                      Total Enquiries
                    </p>
                    <p className="font-display font-semibold text-[28px] text-[#183D35] tabular-nums mt-1">
                      {reservations.length}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-amber-800">
                      Pending Review
                    </p>
                    <p className="font-display font-semibold text-[28px] text-amber-900 tabular-nums mt-1">
                      {pendingCount}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-emerald-800">
                      Confirmed Stays
                    </p>
                    <p className="font-display font-semibold text-[28px] text-emerald-900 tabular-nums mt-1">
                      {confirmedCount}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-rose-50/60 border border-rose-200">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-rose-800">
                      Cancelled
                    </p>
                    <p className="font-display font-semibold text-[28px] text-rose-900 tabular-nums mt-1">
                      {cancelledCount}
                    </p>
                  </div>
                </div>

                {/* Filter & Search Bar */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-3 border-t border-[#E2D9C8]">
                  <div className="flex flex-wrap items-center gap-2">
                    {(
                      [
                        { id: 'all', label: `All (${reservations.length})` },
                        { id: 'pending', label: `Pending (${pendingCount})` },
                        { id: 'confirmed', label: `Confirmed (${confirmedCount})` },
                        { id: 'cancelled', label: `Cancelled (${cancelledCount})` },
                      ] as const
                    ).map((filterOpt) => {
                      const active = reservationStatusFilter === filterOpt.id;
                      return (
                        <button
                          key={filterOpt.id}
                          type="button"
                          onClick={() => setReservationStatusFilter(filterOpt.id)}
                          className={`px-3.5 py-1.5 rounded-lg text-[12px] font-semibold transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#183D35] text-[#F7F3EA]'
                              : 'bg-[#F7F3EA] border border-[#E2D9C8] text-[#30312C]/80 hover:text-[#183D35]'
                          }`}
                        >
                          {filterOpt.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative w-full md:w-[320px]">
                    <Search className="w-4 h-4 text-[#62635C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={reservationSearch}
                      onChange={(e) => setReservationSearch(e.target.value)}
                      placeholder="Search guest name, email, phone, room..."
                      className={`${inputClass} pl-9`}
                    />
                  </div>
                </div>
              </div>

              {/* Reservations List */}
              {filteredReservations.length === 0 ? (
                <div className="bg-white border border-[#E2D9C8] rounded-2xl p-12 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#183D35] text-[#D0A878] flex items-center justify-center mx-auto">
                    <CalendarCheck className="w-6 h-6" />
                  </div>
                  <h3 className="font-display font-medium text-[22px] text-[#183D35]">
                    {reservations.length === 0
                      ? 'No Reservations Submitted Yet'
                      : 'No Matching Reservations Found'}
                  </h3>
                  <p className="text-[14px] text-[#30312C]/75 max-w-[460px] mx-auto">
                    {reservations.length === 0
                      ? 'When a guest submits a reservation on the /booking page, it will automatically appear here in real time.'
                      : 'Try clearing your search query or switching the status filter above.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredReservations.map((res) => {
                    const phoneDigits = res.contactNumber.replace(/\D/g, '');
                    const guestWhatsappUrl =
                      phoneDigits.length >= 7
                        ? `https://wa.me/${phoneDigits}?text=${encodeURIComponent(
                            `Hello ${res.fullName}, thank you for your reservation enquiry at ${draft.brand.name} for ${res.accommodationName} (${res.checkIn} to ${res.checkOut}).`
                          )}`
                        : null;
                    const noteValue =
                      notesDraftById[res.id] !== undefined
                        ? notesDraftById[res.id]
                        : res.adminNotes;

                    const statusBadgeClass =
                      res.status === 'confirmed'
                        ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                        : res.status === 'cancelled'
                          ? 'bg-rose-100 text-rose-900 border-rose-300'
                          : 'bg-amber-100 text-amber-900 border-amber-300';

                    const formattedSubmittedAt = (() => {
                      try {
                        return new Date(res.createdAtIso).toLocaleString();
                      } catch {
                        return res.createdAtIso;
                      }
                    })();

                    return (
                      <article
                        key={res.id}
                        data-testid={`admin-reservation-card-${res.id}`}
                        className="bg-white border border-[#E2D9C8] rounded-2xl p-6 sm:p-7 space-y-5 shadow-[0_4px_16px_rgba(24,61,53,0.04)]"
                      >
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E2D9C8] pb-4">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span
                                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-[11px] font-semibold uppercase tracking-[0.08em] ${statusBadgeClass}`}
                              >
                                {res.status === 'confirmed' && <Check className="w-3.5 h-3.5" />}
                                {res.status === 'pending' && <Clock className="w-3.5 h-3.5" />}
                                {res.status === 'cancelled' && <XCircle className="w-3.5 h-3.5" />}
                                {res.status}
                              </span>
                              <span className="text-[12px] text-[#62635C] tabular-nums">
                                Submitted: {formattedSubmittedAt}
                              </span>
                              <span className="text-[11px] text-[#62635C] font-mono">
                                ID: {res.id}
                              </span>
                            </div>
                            <h3 className="font-display font-medium text-[23px] text-[#183D35] pt-1">
                              {res.fullName}
                            </h3>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await updateReservation(res.id, { status: 'confirmed' });
                                  showToast(`Marked reservation for ${res.fullName} as Confirmed.`);
                                } catch (err) {
                                  setErrorMessage(
                                    err instanceof Error
                                      ? err.message
                                      : 'Could not update reservation status.'
                                  );
                                }
                              }}
                              disabled={res.status === 'confirmed'}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#183D35] hover:bg-[#235347] disabled:opacity-45 text-[#F7F3EA] text-[12px] font-semibold transition-colors cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5 text-[#D0A878]" />
                              Confirm Stay
                            </button>

                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await updateReservation(res.id, { status: 'pending' });
                                  showToast(`Marked reservation for ${res.fullName} as Pending.`);
                                } catch (err) {
                                  setErrorMessage(
                                    err instanceof Error
                                      ? err.message
                                      : 'Could not update reservation status.'
                                  );
                                }
                              }}
                              disabled={res.status === 'pending'}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E2D9C8] hover:border-amber-400 disabled:opacity-45 text-[#183D35] text-[12px] font-semibold transition-colors cursor-pointer"
                            >
                              <Clock className="w-3.5 h-3.5 text-amber-700" />
                              Mark Pending
                            </button>

                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await updateReservation(res.id, { status: 'cancelled' });
                                  showToast(`Marked reservation for ${res.fullName} as Cancelled.`);
                                } catch (err) {
                                  setErrorMessage(
                                    err instanceof Error
                                      ? err.message
                                      : 'Could not update reservation status.'
                                  );
                                }
                              }}
                              disabled={res.status === 'cancelled'}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E2D9C8] hover:border-rose-300 disabled:opacity-45 text-rose-700 text-[12px] font-semibold transition-colors cursor-pointer"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                              Cancel
                            </button>

                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await deleteReservation(res.id);
                                  showToast(`Deleted reservation for ${res.fullName} from Firestore.`);
                                } catch (err) {
                                  setErrorMessage(
                                    err instanceof Error
                                      ? err.message
                                      : 'Could not delete reservation.'
                                  );
                                }
                              }}
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E2D9C8] hover:border-red-300 text-[#62635C] hover:text-red-700 text-[12px] font-medium transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </button>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="p-4 rounded-xl bg-[#F7F3EA] border border-[#E2D9C8] space-y-1">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#183D35]">
                              Selected Accommodation
                            </p>
                            <p className="font-display font-medium text-[19px] text-[#183D35]">
                              {res.accommodationName}
                            </p>
                            <p className="text-[13px] font-semibold text-[#183D35]">
                              {res.nightlyPrice}
                            </p>
                          </div>

                          <div className="p-4 rounded-xl bg-[#F7F3EA] border border-[#E2D9C8] space-y-1">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#183D35]">
                              Stay Dates &amp; Guests
                            </p>
                            <p className="font-semibold text-[15px] text-[#183D35] tabular-nums">
                              {res.checkIn} → {res.checkOut}
                            </p>
                            <p className="text-[13px] text-[#30312C]/80 tabular-nums">
                              {res.nights} {res.nights === 1 ? 'night' : 'nights'} · {res.guests}{' '}
                              {res.guests === 1 ? 'guest' : 'guests'}
                            </p>
                          </div>

                          <div className="p-4 rounded-xl bg-[#F7F3EA] border border-[#E2D9C8] space-y-2">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#183D35]">
                              Guest Contact Channels
                            </p>
                            <div className="text-[13px] text-[#30312C] space-y-1">
                              <p className="truncate">
                                <span className="text-[#62635C]">Email:</span>{' '}
                                <a
                                  href={`mailto:${res.email}`}
                                  className="font-semibold text-[#183D35] hover:underline"
                                >
                                  {res.email}
                                </a>
                              </p>
                              <p>
                                <span className="text-[#62635C]">Phone:</span>{' '}
                                <a
                                  href={`tel:${res.contactNumber}`}
                                  className="font-semibold text-[#183D35] hover:underline tabular-nums"
                                >
                                  {res.contactNumber}
                                </a>
                              </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              <a
                                href={`mailto:${res.email}?subject=${encodeURIComponent(
                                  `Reservation at ${draft.brand.name} (${res.checkIn} to ${res.checkOut})`
                                )}`}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-[#E2D9C8] hover:border-[#D0A878] text-[12px] font-semibold text-[#183D35]"
                              >
                                <Mail className="w-3.5 h-3.5 text-[#D0A878]" />
                                Email Guest
                              </a>
                              {guestWhatsappUrl && (
                                <a
                                  href={guestWhatsappUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-[#E2D9C8] hover:border-[#D0A878] text-[12px] font-semibold text-[#183D35]"
                                >
                                  <MessageCircle className="w-3.5 h-3.5 text-[#D0A878]" />
                                  WhatsApp Guest
                                </a>
                              )}
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="p-4 rounded-xl bg-[#F7F3EA] border border-[#E2D9C8]">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#183D35] mb-1">
                              Guest Special Requests
                            </p>
                            <p className="text-[13px] text-[#30312C]/80 leading-relaxed whitespace-pre-wrap">
                              {res.specialRequests
                                ? res.specialRequests
                                : 'No special requests noted by guest.'}
                            </p>
                          </div>

                          <div className="p-4 rounded-xl bg-[#F7F3EA] border border-[#E2D9C8] flex flex-col justify-between gap-2.5">
                            <div>
                              <label
                                htmlFor={`res-notes-${res.id}`}
                                className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-[#183D35] mb-1"
                              >
                                Internal Admin Notes (Synced to Firestore)
                              </label>
                              <input
                                id={`res-notes-${res.id}`}
                                type="text"
                                value={noteValue}
                                onChange={(e) =>
                                  setNotesDraftById((prev) => ({
                                    ...prev,
                                    [res.id]: e.target.value,
                                  }))
                                }
                                placeholder="Add internal reservation note, deposit status, or room assignment..."
                                className={inputClass}
                              />
                            </div>
                            <div className="flex justify-end">
                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    await updateReservation(res.id, {
                                      adminNotes: noteValue,
                                    });
                                    showToast(`Saved admin note for ${res.fullName}.`);
                                  } catch (err) {
                                    setErrorMessage(
                                      err instanceof Error
                                        ? err.message
                                        : 'Could not save admin note.'
                                    );
                                  }
                                }}
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[12px] font-semibold transition-colors cursor-pointer"
                              >
                                <Save className="w-3.5 h-3.5 text-[#D0A878]" />
                                Save Note
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })()}

        {/* TAB 0: ALL SITE IMAGES ORGANIZED BY PAGE & SECTION */}
        {activeTab === 'page-images' && (
          <section className="space-y-8">
            <div className="bg-white border border-[#E2D9C8] rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_6px_24px_rgba(24,61,53,0.05)]">
              <div>
                <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#183D35]">
                  Complete Visual Image Manager · Device Storage to Firestore
                </p>
                <h2 className="font-display font-medium text-[26px] text-[#183D35] mt-0.5">
                  Manage Every Single Image by Page &amp; Section
                </h2>
                <p className="text-[14px] text-[#30312C]/75 mt-1">
                  Every photograph across the Hero Slideshow, Asymmetric Resort Collage, Our Story
                  Split, Contact Split, Accommodation Room Carousels, Nearby Attractions, Gallery
                  Masonry Grid, and Partner Logos is organized below. Upload any image from your
                  device to sync it immediately via Firestore.
                </p>
              </div>
            </div>

            {/* 1. HOME PAGE — FULL-SCREEN HERO SLIDESHOW */}
            <div className="bg-white border border-[#E2D9C8] rounded-2xl p-6 sm:p-7 space-y-5 shadow-[0_4px_16px_rgba(24,61,53,0.04)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2D9C8] pb-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#183D35]">
                    Home Page (`/`) · Section 1
                  </span>
                  <h3 className="font-display font-medium text-[22px] text-[#183D35]">
                    Full-Screen Hero Background Slideshow ({resolvedHeroImages.length} / 12)
                  </h3>
                  <p className="text-[13px] text-[#30312C]/75">
                    Full-HD background photographs displayed in the cinematic hero section at the
                    top of the Home page.
                  </p>
                </div>
                <label
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[12px] font-semibold uppercase tracking-[0.1em] transition-colors w-fit ${
                    resolvedHeroImages.length >= 12 || uploadingSlotId === 'hero-new'
                      ? 'opacity-50 pointer-events-none'
                      : 'cursor-pointer'
                  }`}
                >
                  <Upload className="w-4 h-4 text-[#D0A878]" />
                  <span>
                    {uploadingSlotId === 'hero-new'
                      ? 'Uploading to Firestore...'
                      : 'Upload Hero Slide(s) from Device'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={
                      resolvedHeroImages.length >= 12 || uploadingSlotId === 'hero-new'
                    }
                    onChange={(e) => {
                      const files = e.target.files ? Array.from(e.target.files) : [];
                      e.target.value = '';
                      void handleAddHeroImageFromDevice(files);
                    }}
                    className="sr-only"
                  />
                </label>
              </div>

              {resolvedHeroImages.length === 0 ? (
                <div className="p-8 rounded-xl border border-dashed border-[#D0A878] bg-[#F7F3EA]/60 text-center space-y-2">
                  <p className="font-display font-medium text-[20px] text-[#183D35]">
                    No Hero Slides Uploaded Yet
                  </p>
                  <p className="text-[13px] text-[#30312C]/75">
                    Click &ldquo;Upload Hero Slide(s) from Device&rdquo; above to add up to 12
                    Full-HD hero background photographs.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {resolvedHeroImages.map((imgUrl, idx) => (
                    <div
                      key={`hub-hero-${idx}`}
                      className="border border-[#E2D9C8] rounded-xl p-4 bg-[#F7F3EA] flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[12px] font-semibold text-[#183D35]">
                            Hero Slide #{idx + 1} {idx === 0 ? '(Primary)' : ''}
                          </span>
                          <span className="text-[11px] text-[#183D35] font-semibold">
                            Synced in Firestore
                          </span>
                        </div>
                        <div className="w-full aspect-[16/10] rounded-lg overflow-hidden border border-[#E2D9C8] bg-[#183D35]">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={imgUrl}
                            alt={`Hero slide ${idx + 1}`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-1">
                        <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[12px] font-semibold transition-colors cursor-pointer">
                          <Upload className="w-3.5 h-3.5 text-[#D0A878]" />
                          <span>
                            {uploadingSlotId === `hero-${idx}`
                              ? 'Uploading...'
                              : 'Replace Slide'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={uploadingSlotId === `hero-${idx}`}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              void handleDeviceImageUpload(
                                `hero-${idx}`,
                                file,
                                (prev, dataUrl) => updateHeroImage(prev, idx, dataUrl),
                                `Updated Hero Slide #${idx + 1} (Full-HD) in Firestore.`,
                                { preset: 'hero' }
                              );
                            }}
                            className="sr-only"
                          />
                        </label>

                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => void handleMoveHeroImage(idx, idx - 1)}
                            title="Move slide earlier"
                            className="h-8 w-8 rounded-lg border border-[#E2D9C8] bg-white hover:border-[#183D35] disabled:opacity-40 text-[#183D35] inline-flex items-center justify-center cursor-pointer"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === resolvedHeroImages.length - 1}
                            onClick={() => void handleMoveHeroImage(idx, idx + 1)}
                            title="Move slide later"
                            className="h-8 w-8 rounded-lg border border-[#E2D9C8] bg-white hover:border-[#183D35] disabled:opacity-40 text-[#183D35] inline-flex items-center justify-center cursor-pointer"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleRemoveHeroImage(idx)}
                            title="Remove hero slide"
                            className="h-8 px-2.5 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-700 inline-flex items-center text-[11px] font-medium cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* 2. HOME PAGE — ASYMMETRIC RESORT COLLAGE (3 FRAMES) + OUR STORY & CONTACT SPLIT PHOTOS */}
            <div className="bg-white border border-[#E2D9C8] rounded-2xl p-6 sm:p-7 space-y-5 shadow-[0_4px_16px_rgba(24,61,53,0.04)]">
              <div className="border-b border-[#E2D9C8] pb-4">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#183D35]">
                  Home Page (`/`) · Asymmetric Photography Collage &amp; Editorial Feature Splits
                </span>
                <h3 className="font-display font-medium text-[22px] text-[#183D35]">
                  Asymmetric Resort Collage &amp; Editorial Section Photographs (6 Slots)
                </h3>
                <p className="text-[13px] text-[#30312C]/75">
                  Upload or replace the 3 photographs in the Asymmetric Resort Photography Collage
                  next to the Resort Introduction, plus the dedicated feature photographs for
                  &ldquo;Our Story&rdquo; and &ldquo;Contact &amp; Direct Reservations&rdquo;.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {HOME_SECTION_IMAGE_SLOTS.map((slot) => {
                  const currentImg =
                    draft.brand.sectionImages?.[slot.key] || '';
                  return (
                    <div
                      key={slot.key}
                      className="border border-[#E2D9C8] rounded-xl p-4 bg-[#F7F3EA] flex flex-col sm:flex-row items-start sm:items-center gap-4"
                    >
                      <div className="w-full sm:w-40 aspect-[4/3] rounded-lg overflow-hidden border border-[#E2D9C8] bg-[#183D35] shrink-0 flex items-center justify-center relative">
                        {currentImg ? (
                          <>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={currentImg}
                              alt={slot.title}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </>
                        ) : (
                          <span className="text-[11px] font-medium text-[#F7F3EA]/80 px-2 text-center">
                            No custom image uploaded
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0 space-y-2">
                        <div>
                          <span className="text-[10px] font-semibold text-[#183D35] uppercase tracking-[0.12em]">
                            {slot.sectionBadge}
                          </span>
                          <h4 className="font-display font-medium text-[18px] text-[#183D35] leading-snug">
                            {slot.title}
                          </h4>
                          <p className="text-[12px] text-[#30312C]/75 leading-relaxed mt-0.5">
                            {slot.description}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[12px] font-semibold transition-colors cursor-pointer w-fit">
                            <Upload className="w-3.5 h-3.5 text-[#D0A878]" />
                            <span>
                              {uploadingSlotId === `sec-${slot.key}`
                                ? 'Uploading...'
                                : currentImg
                                  ? 'Replace Image'
                                  : 'Upload Image'}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              disabled={uploadingSlotId === `sec-${slot.key}`}
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                e.target.value = '';
                                void handleDeviceImageUpload(
                                  `sec-${slot.key}`,
                                  file,
                                  (prev, dataUrl) =>
                                    updateSectionImage(prev, slot.key, dataUrl),
                                  `Updated "${slot.title}" in Firestore.`
                                );
                              }}
                              className="sr-only"
                            />
                          </label>
                          {currentImg && (
                            <button
                              type="button"
                              onClick={() =>
                                void persistDraft(
                                  updateSectionImage(draft, slot.key, ''),
                                  `Cleared "${slot.title}" in Firestore.`
                                )
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-2 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-700 text-[11px] font-semibold cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                              Clear
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 3. ACCOMMODATION PAGE & ROOM CAROUSEL PHOTOS */}
            <div className="bg-white border border-[#E2D9C8] rounded-2xl p-6 sm:p-7 space-y-5 shadow-[0_4px_16px_rgba(24,61,53,0.04)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2D9C8] pb-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#183D35]">
                    Home Accommodation Preview, `/accommodation`, `/accommodation/details` &amp; `/booking`
                  </span>
                  <h3 className="font-display font-medium text-[22px] text-[#183D35]">
                    Accommodation Room Cover &amp; Carousel Photographs ({draft.accommodations.length})
                  </h3>
                  <p className="text-[13px] text-[#30312C]/75">
                    Upload the primary cover photograph and additional room carousel photographs for
                    every accommodation option.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('accommodations')}
                  className="text-[12px] font-semibold text-[#183D35] hover:underline cursor-pointer"
                >
                  Edit Room Rates, Capacities &amp; Details →
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {draft.accommodations.map((room, idx) => {
                  const extraPhotos = Array.isArray(room.photos) ? room.photos : [];
                  return (
                    <div
                      key={`hub-room-${room.id}`}
                      className="border border-[#E2D9C8] rounded-xl p-4 bg-[#F7F3EA] flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-2.5">
                        <span className="text-[11px] font-semibold text-[#183D35] uppercase tracking-[0.1em]">
                          Room #{idx + 1} · {room.nightlyPrice}
                        </span>
                        <h4 className="font-display font-medium text-[19px] text-[#183D35] truncate">
                          {room.name}
                        </h4>
                        <div className="w-full aspect-[4/3] rounded-lg overflow-hidden border border-[#E2D9C8] bg-[#183D35] flex items-center justify-center">
                          {room.photoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={room.photoUrl}
                              alt={room.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-[11px] text-[#F7F3EA]/80">
                              No primary photo uploaded
                            </span>
                          )}
                        </div>

                        {/* Additional Room Carousel Thumbnails */}
                        {extraPhotos.length > 0 && (
                          <div className="pt-1">
                            <p className="text-[11px] font-semibold text-[#183D35] mb-1.5">
                              Additional Carousel Photos ({extraPhotos.length})
                            </p>
                            <div className="flex flex-wrap items-center gap-2">
                              {extraPhotos.map((pUrl, pIdx) => (
                                <div
                                  key={`${room.id}-extra-${pIdx}`}
                                  className="relative w-14 h-11 rounded-md overflow-hidden border border-[#E2D9C8] bg-[#183D35] group"
                                >
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={pUrl}
                                    alt={`${room.name} carousel ${pIdx + 1}`}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void handleRemoveRoomCarouselPhoto(room, pIdx)
                                    }
                                    title="Remove carousel photo"
                                    className="absolute inset-0 bg-black/60 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="space-y-2">
                        <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[12px] font-semibold transition-colors cursor-pointer w-full">
                          <Upload className="w-3.5 h-3.5 text-[#D0A878]" />
                          <span>
                            {uploadingSlotId === `room-${room.id}`
                              ? 'Uploading...'
                              : room.photoUrl
                                ? 'Replace Cover Photo'
                                : 'Upload Cover Photo'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={uploadingSlotId === `room-${room.id}`}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              void handleDeviceImageUpload(
                                `room-${room.id}`,
                                file,
                                (prev, dataUrl) =>
                                  updateAccommodation(prev, room.id, {
                                    photoUrl: dataUrl,
                                    isPlaceholder: false,
                                  }),
                                `Updated primary cover photo for "${room.name}" in Firestore.`
                              );
                            }}
                            className="sr-only"
                          />
                        </label>

                        <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#E2D9C8] hover:border-[#183D35] text-[#183D35] text-[12px] font-semibold transition-colors cursor-pointer w-full">
                          <Plus className="w-3.5 h-3.5 text-[#D0A878]" />
                          <span>
                            {uploadingSlotId === `room-extra-${room.id}`
                              ? 'Uploading...'
                              : 'Add Carousel Photo(s)'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            multiple
                            disabled={uploadingSlotId === `room-extra-${room.id}`}
                            onChange={(e) => {
                              const files = e.target.files;
                              void handleAddRoomCarouselPhoto(room, files);
                              e.target.value = '';
                            }}
                            className="sr-only"
                          />
                        </label>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 4. NEARBY ATTRACTIONS CAROUSEL & EXPERIENCES PAGE */}
            <div className="bg-white border border-[#E2D9C8] rounded-2xl p-6 sm:p-7 space-y-5 shadow-[0_4px_16px_rgba(24,61,53,0.04)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2D9C8] pb-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#183D35]">
                    Home Page Nearby Attractions Carousel &amp; Experiences Page (`/experiences`)
                  </span>
                  <h3 className="font-display font-medium text-[22px] text-[#183D35]">
                    Nearby Attractions &amp; Experiences Photographs ({draft.experiences.length})
                  </h3>
                  <p className="text-[13px] text-[#30312C]/75">
                    Each destination photograph shown in the Home coverflow carousel and on the
                    Experiences page.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('experiences')}
                  className="text-[12px] font-semibold text-[#183D35] hover:underline cursor-pointer"
                >
                  Edit Destination Text &amp; Details →
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {draft.experiences.map((exp, idx) => (
                  <div
                    key={`hub-exp-${exp.id}`}
                    className="border border-[#E2D9C8] rounded-xl p-4 bg-[#F7F3EA] flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <span className="text-[11px] font-semibold text-[#183D35] uppercase">
                        Card #{idx + 1} · {exp.regionLabel}
                      </span>
                      <h4 className="font-display font-medium text-[18px] text-[#183D35] truncate">
                        {exp.name}
                      </h4>
                      <div className="w-full aspect-[3/2] rounded-lg overflow-hidden border border-[#E2D9C8] bg-[#183D35] flex items-center justify-center">
                        {exp.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={exp.image}
                            alt={exp.alt || exp.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-[11px] text-[#F7F3EA]/80">
                            No image uploaded
                          </span>
                        )}
                      </div>
                    </div>

                    <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[12px] font-semibold transition-colors cursor-pointer w-full">
                      <Upload className="w-3.5 h-3.5 text-[#D0A878]" />
                      <span>
                        {uploadingSlotId === `exp-${exp.id}`
                          ? 'Uploading...'
                          : exp.image
                            ? 'Replace Image'
                            : 'Upload Image'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingSlotId === `exp-${exp.id}`}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          void handleDeviceImageUpload(
                            `exp-${exp.id}`,
                            file,
                            (prev, dataUrl) =>
                              updateExperience(prev, exp.id, {
                                image: dataUrl,
                              }),
                            `Updated image for "${exp.name}" in Firestore.`
                          );
                        }}
                        className="sr-only"
                      />
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* 5. HOME VISUAL JOURNAL GRID & FULL GALLERY PAGE (`/gallery`) */}
            <div className="bg-white border border-[#E2D9C8] rounded-2xl p-6 sm:p-7 space-y-5 shadow-[0_4px_16px_rgba(24,61,53,0.04)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2D9C8] pb-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#183D35]">
                    Home Page Visual Journal Grid (First 6 Photos) &amp; Masonry Gallery (`/gallery`)
                  </span>
                  <h3 className="font-display font-medium text-[22px] text-[#183D35]">
                    Gallery Photographs ({draft.galleryItems.length})
                  </h3>
                  <p className="text-[13px] text-[#30312C]/75">
                    The first 6 photos appear in the Visual Journal 3×2 Grid on the Home page, and
                    all photos appear in the responsive Masonry Gallery on <code>/gallery</code>.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[12px] font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer">
                    <Upload className="w-3.5 h-3.5 text-[#D0A878]" />
                    <span>
                      {uploadingSlotId === 'gallery-new'
                        ? 'Uploading...'
                        : 'Upload New Gallery Photo(s)'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      disabled={uploadingSlotId === 'gallery-new'}
                      onChange={(e) => {
                        const files = e.target.files;
                        void handleBatchUploadGalleryPhotos(files);
                        e.target.value = '';
                      }}
                      className="sr-only"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setActiveTab('gallery')}
                    className="text-[12px] font-semibold text-[#183D35] hover:underline cursor-pointer"
                  >
                    Edit Titles, Captions &amp; Categories →
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {draft.galleryItems.map((item, idx) => (
                  <div
                    key={`hub-gal-${item.id}`}
                    className="border border-[#E2D9C8] rounded-xl p-4 bg-[#F7F3EA] flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[#183D35] uppercase">
                          {idx < 6
                            ? `Home Grid #${idx + 1} · ${item.category}`
                            : `Gallery Page · ${item.category}`}
                        </span>
                        <button
                          type="button"
                          onClick={() => void handleDeleteGalleryPhoto(item)}
                          title="Delete photo"
                          className="text-red-700 hover:underline text-[11px] inline-flex items-center gap-0.5 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          Delete
                        </button>
                      </div>
                      <h4 className="font-display font-medium text-[17px] text-[#183D35] truncate">
                        {item.title}
                      </h4>
                      <div className="w-full aspect-[3/2] rounded-lg overflow-hidden border border-[#E2D9C8] bg-[#183D35] flex items-center justify-center">
                        {item.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.image}
                            alt={item.alt || item.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-[11px] text-[#F7F3EA]/80">
                            No image uploaded
                          </span>
                        )}
                      </div>
                    </div>

                    <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[12px] font-semibold transition-colors cursor-pointer w-full">
                      <Upload className="w-3.5 h-3.5 text-[#D0A878]" />
                      <span>
                        {uploadingSlotId === `gal-${item.id}`
                          ? 'Uploading...'
                          : item.image
                            ? 'Replace Photo'
                            : 'Upload Photo'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingSlotId === `gal-${item.id}`}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          void handleDeviceImageUpload(
                            `gal-${item.id}`,
                            file,
                            (prev, dataUrl) =>
                              updateGalleryItem(prev, item.id, {
                                image: dataUrl,
                              }),
                            `Updated gallery photo "${item.title}" in Firestore.`
                          );
                        }}
                        className="sr-only"
                      />
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* 6. GLOBAL FLOATING BOOKING SPEED-DIAL & PARTNER LOGOS */}
            <div className="bg-white border border-[#E2D9C8] rounded-2xl p-6 sm:p-7 space-y-5 shadow-[0_4px_16px_rgba(24,61,53,0.04)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2D9C8] pb-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#183D35]">
                    All Pages · Partner Badges &amp; Floating Speed-Dial Icons
                  </span>
                  <h3 className="font-display font-medium text-[22px] text-[#183D35]">
                    Booking Partner &amp; Floating Channel Icons ({draft.floatingChannels.length})
                  </h3>
                  <p className="text-[13px] text-[#30312C]/75">
                    Icons shown in &ldquo;Official Booking Partners&rdquo; and in the bottom-right
                    floating speed dial across every page.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('contact')}
                  className="text-[12px] font-semibold text-[#183D35] hover:underline cursor-pointer"
                >
                  Edit Partner Links &amp; Colors →
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {draft.floatingChannels.map((ch, idx) => (
                  <div
                    key={`hub-ch-${ch.id}-${idx}`}
                    className="border border-[#E2D9C8] rounded-xl p-4 bg-[#F7F3EA] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        style={{ backgroundColor: ch.badgeColor || '#183D35' }}
                        className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 shadow-sm"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={ch.logoSrc}
                          alt={ch.label}
                          referrerPolicy="no-referrer"
                          className="w-6 h-6 object-contain"
                        />
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-display font-medium text-[17px] text-[#183D35] truncate">
                          {ch.label}
                        </h4>
                        <p className="text-[11px] text-[#30312C]/70 truncate">
                          {ch.sublabel}
                        </p>
                      </div>
                    </div>

                    <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#E2D9C8] hover:border-[#183D35] text-[#183D35] text-[12px] font-semibold transition-colors cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5 text-[#D0A878]" />
                      <span>
                        {uploadingSlotId === `channel-${idx}`
                          ? 'Uploading...'
                          : 'Upload Icon'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        disabled={uploadingSlotId === `channel-${idx}`}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          e.target.value = '';
                          void handleDeviceImageUpload(
                            `channel-${idx}`,
                            file,
                            (prev, dataUrl) => ({
                              ...prev,
                              floatingChannels: prev.floatingChannels.map(
                                (item, i) =>
                                  i === idx ? { ...item, logoSrc: dataUrl } : item
                              ),
                            }),
                            `Updated icon for "${ch.label}" in Firestore.`
                          );
                        }}
                        className="sr-only"
                      />
                    </label>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* TAB 1: ACCOMMODATIONS */}
        {activeTab === 'accommodations' && (
          <section className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display font-medium text-[26px] text-[#183D35]">
                  Manage Accommodations &amp; Room Carousels ({draft.accommodations.length})
                </h2>
                <p className="text-[14px] text-[#30312C]/75">
                  Add new suites, edit room descriptions, cover photos, multi-image room carousels,
                  guest capacities, bed configurations, and nightly rates.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddRoom}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[12px] font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer w-fit"
              >
                <Plus className="w-4 h-4 text-[#D0A878]" />
                Add New Accommodation
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {draft.accommodations.map((room, idx) => {
                const extraPhotos = Array.isArray(room.photos) ? room.photos : [];
                return (
                  <div
                    key={room.id}
                    className="bg-white border border-[#E2D9C8] rounded-2xl p-6 sm:p-7 space-y-5 shadow-[0_4px_16px_rgba(24,61,53,0.04)]"
                  >
                    <div className="flex items-center justify-between gap-4 border-b border-[#E2D9C8] pb-4">
                      <div>
                        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#183D35] tabular-nums">
                          Room #{idx + 1} · ID: {room.id}
                        </span>
                        <h3 className="font-display font-medium text-[22px] text-[#183D35]">
                          {room.name}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() =>
                            persistDraft(
                              draft,
                              `Updated "${room.name}" in Firestore.`
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[12px] font-semibold transition-colors cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5 text-[#D0A878]" />
                          Save Room
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRoom(room)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-red-200 hover:bg-red-50 text-red-700 text-[12px] font-semibold transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className={labelClass}>Room Name</label>
                        <input
                          type="text"
                          value={room.name}
                          onChange={(e) =>
                            setDraft((prev) =>
                              updateAccommodation(prev, room.id, {
                                name: e.target.value,
                              })
                            )
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>URL Slug</label>
                        <input
                          type="text"
                          value={room.slug}
                          onChange={(e) =>
                            setDraft((prev) =>
                              updateAccommodation(prev, room.id, {
                                slug: e.target.value,
                              })
                            )
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>
                          Nightly Rate (Set verified price or &ldquo;Rate on enquiry&rdquo;)
                        </label>
                        <input
                          type="text"
                          value={room.nightlyPrice}
                          onChange={(e) =>
                            setDraft((prev) =>
                              updateAccommodation(prev, room.id, {
                                nightlyPrice: e.target.value,
                              })
                            )
                          }
                          placeholder="e.g. USD 120 / night or Rate on enquiry"
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {/* Primary Cover Photo */}
                      <div>
                        <label className={labelClass}>
                          Primary Room Cover Photograph (Device to Firestore)
                        </label>
                        <div className="flex items-center gap-3 p-3 rounded-xl border border-[#E2D9C8] bg-[#F7F3EA]">
                          <div className="w-24 h-16 rounded-lg overflow-hidden border border-[#E2D9C8] bg-[#183D35] shrink-0 relative flex items-center justify-center">
                            {room.photoUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={room.photoUrl}
                                alt={`${room.name} preview`}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <span className="text-[10px] text-[#F7F3EA]/75">
                                No image
                              </span>
                            )}
                          </div>
                          <div className="flex-1 min-w-0 flex flex-col gap-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[12px] font-semibold transition-colors cursor-pointer w-fit">
                                <Upload className="w-3.5 h-3.5 text-[#D0A878]" />
                                <span>
                                  {uploadingSlotId === `room-${room.id}`
                                    ? 'Uploading...'
                                    : 'Upload Cover Photo'}
                                </span>
                                <input
                                  type="file"
                                  accept="image/*"
                                  disabled={uploadingSlotId === `room-${room.id}`}
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    e.target.value = '';
                                    void handleDeviceImageUpload(
                                      `room-${room.id}`,
                                      file,
                                      (prev, dataUrl) =>
                                        updateAccommodation(prev, room.id, {
                                          photoUrl: dataUrl,
                                          isPlaceholder: false,
                                        }),
                                      `Uploaded cover image for "${room.name}" to Firestore.`
                                    );
                                  }}
                                  className="sr-only"
                                />
                              </label>
                              {room.photoUrl && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void persistDraft(
                                      updateAccommodation(draft, room.id, {
                                        photoUrl: null,
                                      }),
                                      `Cleared cover photo for "${room.name}".`
                                    )
                                  }
                                  className="px-2.5 py-2 rounded-lg border border-red-200 bg-white hover:bg-red-50 text-red-700 text-[11px] font-semibold cursor-pointer"
                                >
                                  Clear
                                </button>
                              )}
                            </div>
                            <span className="text-[11px] text-[#30312C]/70 truncate">
                              {room.photoUrl
                                ? 'Synced in Firestore'
                                : 'Shows luxury architectural placeholder until uploaded'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Additional Room Carousel Photos */}
                      <div>
                        <label className={labelClass}>
                          Additional Room Carousel Photographs ({extraPhotos.length} / 10)
                        </label>
                        <div className="p-3 rounded-xl border border-[#E2D9C8] bg-[#F7F3EA] space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[12px] text-[#30312C]/80">
                              Displayed in this room&apos;s interactive image carousel
                            </span>
                            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[12px] font-semibold transition-colors cursor-pointer shrink-0">
                              <Plus className="w-3.5 h-3.5 text-[#D0A878]" />
                              <span>
                                {uploadingSlotId === `room-extra-${room.id}`
                                  ? 'Uploading...'
                                  : 'Add Photos'}
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                multiple
                                disabled={uploadingSlotId === `room-extra-${room.id}`}
                                onChange={(e) => {
                                  const files = e.target.files;
                                  void handleAddRoomCarouselPhoto(room, files);
                                  e.target.value = '';
                                }}
                                className="sr-only"
                              />
                            </label>
                          </div>

                          {extraPhotos.length > 0 && (
                            <div className="flex flex-wrap items-center gap-2 pt-1">
                              {extraPhotos.map((photoSrc, pIdx) => (
                                <div
                                  key={`${room.id}-carousel-${pIdx}`}
                                  className="relative w-16 h-12 rounded-lg overflow-hidden border border-[#E2D9C8] bg-[#183D35] group"
                                >
                                  {/* eslint-disable-next-line @next/next/no-img-element */}
                                  <img
                                    src={photoSrc}
                                    alt={`${room.name} slide ${pIdx + 1}`}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      void handleRemoveRoomCarouselPhoto(room, pIdx)
                                    }
                                    title="Remove carousel photo"
                                    className="absolute inset-0 bg-black/65 text-white opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                      <div>
                        <label className={labelClass}>Max Guests</label>
                        <input
                          type="text"
                          value={room.maxGuests}
                          onChange={(e) =>
                            setDraft((prev) =>
                              updateAccommodation(prev, room.id, {
                                maxGuests: e.target.value,
                              })
                            )
                          }
                          placeholder="e.g. 2 Adults"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Bed Configuration</label>
                        <input
                          type="text"
                          value={room.bedConfiguration}
                          onChange={(e) =>
                            setDraft((prev) =>
                              updateAccommodation(prev, room.id, {
                                bedConfiguration: e.target.value,
                              })
                            )
                          }
                          placeholder="e.g. 1 King Canopy Bed"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Room Size / Layout</label>
                        <input
                          type="text"
                          value={room.roomSize}
                          onChange={(e) =>
                            setDraft((prev) =>
                              updateAccommodation(prev, room.id, {
                                roomSize: e.target.value,
                              })
                            )
                          }
                          placeholder="e.g. 38 m² Suite"
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Bathroom Details</label>
                        <input
                          type="text"
                          value={room.bathroomDetails}
                          onChange={(e) =>
                            setDraft((prev) =>
                              updateAccommodation(prev, room.id, {
                                bathroomDetails: e.target.value,
                              })
                            )
                          }
                          placeholder="e.g. Private Rain Shower Ensuite"
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>
                        Room Amenities &amp; Facility Tags (Comma-separated)
                      </label>
                      <input
                        type="text"
                        value={room.amenities.join(', ')}
                        onChange={(e) =>
                          setDraft((prev) =>
                            updateAccommodation(prev, room.id, {
                              amenities: e.target.value
                                .split(',')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            })
                          )
                        }
                        placeholder="Free Wi-Fi, Private Terrace, Garden View, Ceiling Fan"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className={labelClass}>Short Description</label>
                      <textarea
                        rows={2}
                        value={room.shortDescription}
                        onChange={(e) =>
                          setDraft((prev) =>
                            updateAccommodation(prev, room.id, {
                              shortDescription: e.target.value,
                            })
                          )
                        }
                        className={textareaClass}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 2: GALLERY */}
        {activeTab === 'gallery' && (
          <section className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display font-medium text-[26px] text-[#183D35]">
                  Manage Gallery Photographs ({draft.galleryItems.length})
                </h2>
                <p className="text-[14px] text-[#30312C]/75">
                  Upload gallery photographs (single or batch) from your device to Firestore and edit
                  titles, categories, captions, and accessibility alt text.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[12px] font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer w-fit">
                  <Upload className="w-4 h-4 text-[#D0A878]" />
                  <span>
                    {uploadingSlotId === 'gallery-new'
                      ? 'Uploading to Firestore...'
                      : 'Upload New Gallery Photo(s)'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={uploadingSlotId === 'gallery-new'}
                    onChange={(e) => {
                      const files = e.target.files;
                      void handleBatchUploadGalleryPhotos(files);
                      e.target.value = '';
                    }}
                    className="sr-only"
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {draft.galleryItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-[#E2D9C8] rounded-2xl p-6 space-y-4 shadow-[0_4px_16px_rgba(24,61,53,0.04)]"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-[#E2D9C8] pb-3">
                    <h3 className="font-display font-medium text-[20px] text-[#183D35] truncate">
                      {item.title}
                    </h3>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          persistDraft(
                            draft,
                            `Saved gallery photo "${item.title}" to Firestore.`
                          )
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[12px] font-semibold cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5 text-[#D0A878]" />
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteGalleryPhoto(item)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-700 text-[12px] font-semibold cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className={labelClass}>Title</label>
                      <input
                        type="text"
                        value={item.title}
                        onChange={(e) =>
                          setDraft((prev) =>
                            updateGalleryItem(prev, item.id, {
                              title: e.target.value,
                            })
                          )
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Category</label>
                      <select
                        value={item.category}
                        onChange={(e) =>
                          setDraft((prev) =>
                            updateGalleryItem(prev, item.id, {
                              category: e.target.value as Exclude<
                                GalleryCategory,
                                'All'
                              >,
                            })
                          )
                        }
                        className={inputClass}
                      >
                        {GALLERY_CATEGORIES.filter((c) => c !== 'All').map(
                          (cat) => (
                            <option key={cat} value={cat}>
                              {cat}
                            </option>
                          )
                        )}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>
                      Photograph (Upload from Device Storage to Firestore)
                    </label>
                    <div className="flex items-center gap-3 p-3 rounded-xl border border-[#E2D9C8] bg-[#F7F3EA]">
                      <div className="w-24 h-16 rounded-lg overflow-hidden border border-[#E2D9C8] bg-[#183D35] shrink-0 relative flex items-center justify-center">
                        {item.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.image}
                            alt={item.alt || item.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="text-[10px] text-[#F7F3EA]/75">
                            No image
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col gap-1">
                        <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[12px] font-semibold transition-colors cursor-pointer w-fit">
                          <Upload className="w-3.5 h-3.5 text-[#D0A878]" />
                          <span>
                            {uploadingSlotId === `gal-${item.id}`
                              ? 'Uploading to Firestore...'
                              : 'Upload Image from Device'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={uploadingSlotId === `gal-${item.id}`}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              void handleDeviceImageUpload(
                                `gal-${item.id}`,
                                file,
                                (prev, dataUrl) =>
                                  updateGalleryItem(prev, item.id, {
                                    image: dataUrl,
                                  }),
                                `Uploaded device image for "${item.title}" to Firestore and synced live.`
                              );
                            }}
                            className="sr-only"
                          />
                        </label>
                        <span className="text-[11px] text-[#30312C]/70 truncate">
                          {item.image
                            ? 'Synced in Firestore'
                            : 'Awaiting photo upload'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className={labelClass}>Caption</label>
                      <input
                        type="text"
                        value={item.caption}
                        onChange={(e) =>
                          setDraft((prev) =>
                            updateGalleryItem(prev, item.id, {
                              caption: e.target.value,
                            })
                          )
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Accessibility Alt Text</label>
                      <input
                        type="text"
                        value={item.alt}
                        onChange={(e) =>
                          setDraft((prev) =>
                            updateGalleryItem(prev, item.id, {
                              alt: e.target.value,
                            })
                          )
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 3: EXPERIENCES */}
        {activeTab === 'experiences' && (
          <section className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display font-medium text-[26px] text-[#183D35]">
                  Manage Nearby Experiences &amp; Beaches ({draft.experiences.length})
                </h2>
                <p className="text-[14px] text-[#30312C]/75">
                  Shown in the Home page coverflow carousel and on the Experiences page.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddExperience}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[12px] font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer w-fit"
              >
                <Plus className="w-4 h-4 text-[#D0A878]" />
                Add Experience
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {draft.experiences.map((exp) => (
                <div
                  key={exp.id}
                  className="bg-white border border-[#E2D9C8] rounded-2xl p-6 space-y-4 shadow-[0_4px_16px_rgba(24,61,53,0.04)]"
                >
                  <div className="flex items-center justify-between gap-4 border-b border-[#E2D9C8] pb-3">
                    <h3 className="font-display font-medium text-[21px] text-[#183D35]">
                      {exp.name}
                    </h3>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          persistDraft(
                            draft,
                            `Updated experience "${exp.name}" in Firestore.`
                          )
                        }
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[12px] font-semibold cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5 text-[#D0A878]" />
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteExperience(exp)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-700 text-[12px] font-semibold cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className={labelClass}>Destination Name</label>
                      <input
                        type="text"
                        value={exp.name}
                        onChange={(e) =>
                          setDraft((prev) =>
                            updateExperience(prev, exp.id, {
                              name: e.target.value,
                            })
                          )
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Region Label</label>
                      <input
                        type="text"
                        value={exp.regionLabel}
                        onChange={(e) =>
                          setDraft((prev) =>
                            updateExperience(prev, exp.id, {
                              regionLabel: e.target.value,
                            })
                          )
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>
                        Destination Photograph (Device to Firestore)
                      </label>
                      <div className="flex items-center gap-3 p-2.5 rounded-xl border border-[#E2D9C8] bg-[#F7F3EA]">
                        <div className="w-16 h-12 rounded-lg overflow-hidden border border-[#E2D9C8] bg-[#183D35] shrink-0 relative flex items-center justify-center">
                          {exp.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={exp.image}
                              alt={exp.alt || exp.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <span className="text-[10px] text-[#F7F3EA]/75">
                              None
                            </span>
                          )}
                        </div>
                        <div className="flex-1 min-w-0 flex flex-col gap-1">
                          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[12px] font-semibold transition-colors cursor-pointer w-fit">
                            <Upload className="w-3.5 h-3.5 text-[#D0A878]" />
                            <span>
                              {uploadingSlotId === `exp-${exp.id}`
                                ? 'Uploading...'
                                : 'Upload Photo'}
                            </span>
                            <input
                              type="file"
                              accept="image/*"
                              disabled={uploadingSlotId === `exp-${exp.id}`}
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                e.target.value = '';
                                void handleDeviceImageUpload(
                                  `exp-${exp.id}`,
                                  file,
                                  (prev, dataUrl) =>
                                    updateExperience(prev, exp.id, {
                                      image: dataUrl,
                                    }),
                                  `Uploaded device image for "${exp.name}" to Firestore and synced live.`
                                );
                              }}
                              className="sr-only"
                            />
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className={labelClass}>Description</label>
                      <input
                        type="text"
                        value={exp.description}
                        onChange={(e) =>
                          setDraft((prev) =>
                            updateExperience(prev, exp.id, {
                              description: e.target.value,
                            })
                          )
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Google Maps URL</label>
                      <input
                        type="text"
                        value={exp.mapsUrl}
                        onChange={(e) =>
                          setDraft((prev) =>
                            updateExperience(prev, exp.id, {
                              mapsUrl: e.target.value,
                            })
                          )
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Accessibility Alt Text</label>
                      <input
                        type="text"
                        value={exp.alt}
                        onChange={(e) =>
                          setDraft((prev) =>
                            updateExperience(prev, exp.id, {
                              alt: e.target.value,
                            })
                          )
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 4: FACILITIES */}
        {activeTab === 'facilities' && (
          <section className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display font-medium text-[26px] text-[#183D35]">
                  Manage Facilities &amp; Amenities ({draft.facilities.length})
                </h2>
                <p className="text-[14px] text-[#30312C]/75">
                  Add, edit, or remove property facilities displayed on the Home and Accommodation
                  pages.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddFacility}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[12px] font-semibold uppercase tracking-[0.1em] transition-colors cursor-pointer w-fit"
              >
                <Plus className="w-4 h-4 text-[#D0A878]" />
                Add Facility
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {draft.facilities.map((fac) => (
                <div
                  key={fac.id}
                  className="bg-white border border-[#E2D9C8] rounded-2xl p-6 space-y-4 shadow-[0_4px_16px_rgba(24,61,53,0.04)]"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-[#E2D9C8] pb-3">
                    <h3 className="font-display font-medium text-[21px] text-[#183D35]">
                      {fac.name}
                    </h3>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          persistDraft(
                            draft,
                            `Updated facility "${fac.name}" in Firestore.`
                          )
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[12px] font-semibold cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5 text-[#D0A878]" />
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteFacility(fac)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-700 text-[12px] font-semibold cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>Facility Name</label>
                      <input
                        type="text"
                        value={fac.name}
                        onChange={(e) =>
                          setDraft((prev) =>
                            updateFacility(prev, fac.id, { name: e.target.value })
                          )
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Availability / Status Note</label>
                      <input
                        type="text"
                        value={fac.statusNote}
                        onChange={(e) =>
                          setDraft((prev) =>
                            updateFacility(prev, fac.id, {
                              statusNote: e.target.value,
                            })
                          )
                        }
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>Description</label>
                    <textarea
                      rows={2}
                      value={fac.description}
                      onChange={(e) =>
                        setDraft((prev) =>
                          updateFacility(prev, fac.id, {
                            description: e.target.value,
                          })
                        )
                      }
                      className={textareaClass}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 5: ALL PAGE TEXT, HEADINGS, STORY & COPY */}
        {activeTab === 'brand' && (
          <section className="space-y-8">
            {/* 1. Brand Identity & Hero Section Copy */}
            <div className="bg-white border border-[#E2D9C8] rounded-2xl p-6 sm:p-8 space-y-5 shadow-[0_4px_16px_rgba(24,61,53,0.04)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2D9C8] pb-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#183D35]">
                    Global Brand &amp; Home Page Hero
                  </span>
                  <h2 className="font-display font-medium text-[24px] text-[#183D35]">
                    Brand Identity &amp; Full-Screen Hero Copy
                  </h2>
                  <p className="text-[13px] text-[#30312C]/75">
                    Edit the resort name, tagline, hero headline, subtitle, CTA buttons, and hero
                    background slides.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    persistDraft(draft, 'Saved Hero & Brand copy to Firestore.')
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[12px] font-semibold uppercase tracking-[0.1em] cursor-pointer w-fit"
                >
                  <Save className="w-4 h-4 text-[#D0A878]" />
                  Save Hero &amp; Brand
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Property / Brand Name</label>
                  <input
                    type="text"
                    value={draft.brand.name}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        brand: { ...prev.brand, name: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Hero Bottom Tagline</label>
                  <input
                    type="text"
                    value={draft.brand.tagline}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        brand: { ...prev.brand, tagline: e.target.value },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Hero Eyebrow</label>
                  <input
                    type="text"
                    value={draft.brand.hero.eyebrow}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        brand: {
                          ...prev.brand,
                          hero: { ...prev.brand.hero, eyebrow: e.target.value },
                        },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Hero Main Headline</label>
                  <input
                    type="text"
                    value={draft.brand.hero.heading}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        brand: {
                          ...prev.brand,
                          hero: { ...prev.brand.hero, heading: e.target.value },
                        },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Hero Subtitle / Description</label>
                <textarea
                  rows={2}
                  value={draft.brand.hero.description}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      brand: {
                        ...prev.brand,
                        hero: {
                          ...prev.brand.hero,
                          description: e.target.value,
                        },
                      },
                    }))
                  }
                  className={textareaClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>Explore Rooms Button Label</label>
                  <input
                    type="text"
                    value={draft.brand.hero.primaryCta}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        brand: {
                          ...prev.brand,
                          hero: {
                            ...prev.brand.hero,
                            primaryCta: e.target.value,
                          },
                        },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Secondary CTA Label</label>
                  <input
                    type="text"
                    value={draft.brand.hero.secondaryCta}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        brand: {
                          ...prev.brand,
                          hero: {
                            ...prev.brand.hero,
                            secondaryCta: e.target.value,
                          },
                        },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Hero Image Accessibility Alt Text</label>
                  <input
                    type="text"
                    value={draft.brand.hero.heroImageAlt}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        brand: {
                          ...prev.brand,
                          hero: {
                            ...prev.brand.hero,
                            heroImageAlt: e.target.value,
                          },
                        },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* 2. Resort Introduction & Our Story Section Copy */}
            <div className="bg-white border border-[#E2D9C8] rounded-2xl p-6 sm:p-8 space-y-6 shadow-[0_4px_16px_rgba(24,61,53,0.04)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2D9C8] pb-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#183D35]">
                    Home Page · Introduction, Our Story &amp; Guest Reflections Quote
                  </span>
                  <h2 className="font-display font-medium text-[24px] text-[#183D35]">
                    Resort Introduction &amp; Our Story Copy
                  </h2>
                  <p className="text-[13px] text-[#30312C]/75">
                    Edit the Resort Introduction next to the asymmetric photo collage, the Our Story
                    paragraphs, and the Guest Reflections quotes.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    persistDraft(
                      draft,
                      'Saved Introduction & Our Story copy to Firestore.'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[12px] font-semibold uppercase tracking-[0.1em] cursor-pointer w-fit"
                >
                  <Save className="w-4 h-4 text-[#D0A878]" />
                  Save Intro &amp; Story
                </button>
              </div>

              {/* Intro */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Introduction Eyebrow</label>
                  <input
                    type="text"
                    value={draft.brand.intro.eyebrow}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        brand: {
                          ...prev.brand,
                          intro: { ...prev.brand.intro, eyebrow: e.target.value },
                        },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Introduction Heading</label>
                  <input
                    type="text"
                    value={draft.brand.intro.heading}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        brand: {
                          ...prev.brand,
                          intro: { ...prev.brand.intro, heading: e.target.value },
                        },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Introduction Description</label>
                <textarea
                  rows={2}
                  value={draft.brand.intro.description}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      brand: {
                        ...prev.brand,
                        intro: {
                          ...prev.brand.intro,
                          description: e.target.value,
                        },
                      },
                    }))
                  }
                  className={textareaClass}
                />
              </div>

              {/* About / Our Story */}
              <div className="pt-4 border-t border-[#E2D9C8] space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Our Story Eyebrow Label</label>
                    <input
                      type="text"
                      value={draft.brand.about.label}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          brand: {
                            ...prev.brand,
                            about: { ...prev.brand.about, label: e.target.value },
                          },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Our Story Heading</label>
                    <input
                      type="text"
                      value={draft.brand.about.heading}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          brand: {
                            ...prev.brand,
                            about: {
                              ...prev.brand.about,
                              heading: e.target.value,
                            },
                          },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className={labelClass}>
                      Our Story Paragraphs ({draft.brand.about.paragraphs.length})
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          brand: {
                            ...prev.brand,
                            about: {
                              ...prev.brand.about,
                              paragraphs: [
                                ...prev.brand.about.paragraphs,
                                'New story paragraph...',
                              ].slice(0, 10),
                            },
                          },
                        }))
                      }
                      className="text-[12px] font-semibold text-[#183D35] hover:underline cursor-pointer inline-flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5 text-[#D0A878]" />
                      Add Paragraph
                    </button>
                  </div>

                  {draft.brand.about.paragraphs.map((pText, pIdx) => (
                    <div key={`about-p-${pIdx}`} className="flex items-start gap-2">
                      <textarea
                        rows={2}
                        value={pText}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            brand: {
                              ...prev.brand,
                              about: {
                                ...prev.brand.about,
                                paragraphs: prev.brand.about.paragraphs.map(
                                  (item, i) => (i === pIdx ? e.target.value : item)
                                ),
                              },
                            },
                          }))
                        }
                        className={textareaClass}
                      />
                      {draft.brand.about.paragraphs.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              brand: {
                                ...prev.brand,
                                about: {
                                  ...prev.brand.about,
                                  paragraphs: prev.brand.about.paragraphs.filter(
                                    (_, i) => i !== pIdx
                                  ),
                                },
                              },
                            }))
                          }
                          title="Remove paragraph"
                          className="p-2.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>

                {/* Guest Reflections / Alternative Messaging Quotes */}
                <div className="pt-4 border-t border-[#E2D9C8] space-y-3">
                  <label className={labelClass}>
                    Guest Reflections &amp; Editorial Highlight Quotes (Displayed in Guest
                    Reflections Block)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {[0, 1, 2].map((qIdx) => (
                      <div key={`alt-msg-${qIdx}`}>
                        <label className="block text-[11px] text-[#62635C] mb-1">
                          Highlight Line #{qIdx + 1}
                        </label>
                        <input
                          type="text"
                          value={draft.brand.alternativeMessaging[qIdx] || ''}
                          onChange={(e) =>
                            setDraft((prev) => {
                              const nextList = [...prev.brand.alternativeMessaging];
                              while (nextList.length <= qIdx) nextList.push('');
                              nextList[qIdx] = e.target.value;
                              return {
                                ...prev,
                                brand: {
                                  ...prev.brand,
                                  alternativeMessaging: nextList,
                                },
                              };
                            })
                          }
                          className={inputClass}
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Section Headings Across Accommodation, Facilities, Experiences, Gallery, Reservations, Contact & Footer */}
            <div className="bg-white border border-[#E2D9C8] rounded-2xl p-6 sm:p-8 space-y-6 shadow-[0_4px_16px_rgba(24,61,53,0.04)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2D9C8] pb-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#183D35]">
                    All Pages · Section Headings &amp; Descriptions
                  </span>
                  <h2 className="font-display font-medium text-[24px] text-[#183D35]">
                    Accommodation, Facilities, Experiences, Gallery, Reservations, Contact &amp;
                    Footer Copy
                  </h2>
                  <p className="text-[13px] text-[#30312C]/75">
                    Edit every section heading, eyebrow label, description, and footer text used
                    across all pages.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    persistDraft(
                      draft,
                      'Saved all section headings & page copy to Firestore.'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[12px] font-semibold uppercase tracking-[0.1em] cursor-pointer w-fit"
                >
                  <Save className="w-4 h-4 text-[#D0A878]" />
                  Save Section Copy
                </button>
              </div>

              {/* Accommodation Section */}
              <div className="p-4 rounded-xl bg-[#F7F3EA] border border-[#E2D9C8] space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#183D35]">
                  Accommodation Section (Home &amp; <code>/accommodation</code>)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Eyebrow Label</label>
                    <input
                      type="text"
                      value={draft.brand.accommodationSection.label}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          brand: {
                            ...prev.brand,
                            accommodationSection: {
                              ...prev.brand.accommodationSection,
                              label: e.target.value,
                            },
                          },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Section Heading</label>
                    <input
                      type="text"
                      value={draft.brand.accommodationSection.heading}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          brand: {
                            ...prev.brand,
                            accommodationSection: {
                              ...prev.brand.accommodationSection,
                              heading: e.target.value,
                            },
                          },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Description</label>
                  <textarea
                    rows={2}
                    value={draft.brand.accommodationSection.description}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        brand: {
                          ...prev.brand,
                          accommodationSection: {
                            ...prev.brand.accommodationSection,
                            description: e.target.value,
                          },
                        },
                      }))
                    }
                    className={textareaClass}
                  />
                </div>
              </div>

              {/* Facilities Section */}
              <div className="p-4 rounded-xl bg-[#F7F3EA] border border-[#E2D9C8] space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#183D35]">
                  Facilities &amp; Amenities Section (Home &amp; <code>/accommodation</code>)
                </p>
                <div>
                  <label className={labelClass}>Section Heading</label>
                  <input
                    type="text"
                    value={draft.brand.facilitiesSection.heading}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        brand: {
                          ...prev.brand,
                          facilitiesSection: {
                            ...prev.brand.facilitiesSection,
                            heading: e.target.value,
                          },
                        },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Description</label>
                  <textarea
                    rows={2}
                    value={draft.brand.facilitiesSection.description}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        brand: {
                          ...prev.brand,
                          facilitiesSection: {
                            ...prev.brand.facilitiesSection,
                            description: e.target.value,
                          },
                        },
                      }))
                    }
                    className={textareaClass}
                  />
                </div>
              </div>

              {/* Experiences Section */}
              <div className="p-4 rounded-xl bg-[#F7F3EA] border border-[#E2D9C8] space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#183D35]">
                  Nearby Attractions &amp; Experiences Section (Home &amp;{' '}
                  <code>/experiences</code>)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className={labelClass}>Eyebrow Label</label>
                    <input
                      type="text"
                      value={draft.brand.experiencesSection.label}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          brand: {
                            ...prev.brand,
                            experiencesSection: {
                              ...prev.brand.experiencesSection,
                              label: e.target.value,
                            },
                          },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Section Heading</label>
                    <input
                      type="text"
                      value={draft.brand.experiencesSection.heading}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          brand: {
                            ...prev.brand,
                            experiencesSection: {
                              ...prev.brand.experiencesSection,
                              heading: e.target.value,
                            },
                          },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Description</label>
                  <textarea
                    rows={2}
                    value={draft.brand.experiencesSection.description}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        brand: {
                          ...prev.brand,
                          experiencesSection: {
                            ...prev.brand.experiencesSection,
                            description: e.target.value,
                          },
                        },
                      }))
                    }
                    className={textareaClass}
                  />
                </div>
              </div>

              {/* Gallery Section */}
              <div className="p-4 rounded-xl bg-[#F7F3EA] border border-[#E2D9C8] space-y-3">
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#183D35]">
                  Visual Journal &amp; Gallery Section (Home &amp; <code>/gallery</code>)
                </p>
                <div>
                  <label className={labelClass}>Section Heading</label>
                  <input
                    type="text"
                    value={draft.brand.gallerySection.heading}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        brand: {
                          ...prev.brand,
                          gallerySection: {
                            ...prev.brand.gallerySection,
                            heading: e.target.value,
                          },
                        },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Description</label>
                  <textarea
                    rows={2}
                    value={draft.brand.gallerySection.description}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        brand: {
                          ...prev.brand,
                          gallerySection: {
                            ...prev.brand.gallerySection,
                            description: e.target.value,
                          },
                        },
                      }))
                    }
                    className={textareaClass}
                  />
                </div>
              </div>

              {/* Reservations & Contact Sections */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-[#F7F3EA] border border-[#E2D9C8] space-y-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#183D35]">
                    Reservations CTA Banner Copy
                  </p>
                  <div>
                    <label className={labelClass}>Reservations Heading</label>
                    <input
                      type="text"
                      value={draft.brand.reservationsSection.heading}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          brand: {
                            ...prev.brand,
                            reservationsSection: {
                              ...prev.brand.reservationsSection,
                              heading: e.target.value,
                            },
                          },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Reservations Description</label>
                    <textarea
                      rows={2}
                      value={draft.brand.reservationsSection.description}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          brand: {
                            ...prev.brand,
                            reservationsSection: {
                              ...prev.brand.reservationsSection,
                              description: e.target.value,
                            },
                          },
                        }))
                      }
                      className={textareaClass}
                    />
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-[#F7F3EA] border border-[#E2D9C8] space-y-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#183D35]">
                    Contact Section Copy (Home &amp; <code>/contact</code>)
                  </p>
                  <div>
                    <label className={labelClass}>Contact Heading</label>
                    <input
                      type="text"
                      value={draft.brand.contactSection.heading}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          brand: {
                            ...prev.brand,
                            contactSection: {
                              ...prev.brand.contactSection,
                              heading: e.target.value,
                            },
                          },
                        }))
                      }
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Contact Description</label>
                    <textarea
                      rows={2}
                      value={draft.brand.contactSection.description}
                      onChange={(e) =>
                        setDraft((prev) => ({
                          ...prev,
                          brand: {
                            ...prev.brand,
                            contactSection: {
                              ...prev.brand.contactSection,
                              description: e.target.value,
                            },
                          },
                        }))
                      }
                      className={textareaClass}
                    />
                  </div>
                </div>
              </div>

              {/* Footer Description */}
              <div className="p-4 rounded-xl bg-[#F7F3EA] border border-[#E2D9C8] space-y-2">
                <label className={labelClass}>
                  Global Footer Resort Description (Displayed in the Deep Forest Green Footer)
                </label>
                <textarea
                  rows={2}
                  value={draft.brand.footerDescription}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      brand: {
                        ...prev.brand,
                        footerDescription: e.target.value,
                      },
                    }))
                  }
                  className={textareaClass}
                />
              </div>
            </div>

            {/* 4. 3-Column Sanctuary Pillars (Hero Cross-Section Cards) */}
            <div className="bg-white border border-[#E2D9C8] rounded-2xl p-6 sm:p-8 space-y-5 shadow-[0_4px_16px_rgba(24,61,53,0.04)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2D9C8] pb-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#183D35]">
                    Home Page · 3 Sanctuary Pillars Below Hero
                  </span>
                  <h2 className="font-display font-medium text-[24px] text-[#183D35]">
                    Sanctuary Highlight Pillars ({draft.crossSectionItems.length})
                  </h2>
                  <p className="text-[13px] text-[#30312C]/75">
                    The 3 numbered pillars (01, 02, 03) displayed immediately below the Hero
                    section.
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleAddCrossCard}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F7F3EA] border border-[#E2D9C8] hover:border-[#183D35] text-[#183D35] text-[12px] font-semibold uppercase tracking-[0.08em] cursor-pointer w-fit"
                  >
                    <Plus className="w-4 h-4 text-[#D0A878]" />
                    Add Pillar
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      persistDraft(
                        draft,
                        'Saved Sanctuary Pillars to Firestore.'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[12px] font-semibold uppercase tracking-[0.1em] cursor-pointer w-fit"
                  >
                    <Save className="w-4 h-4 text-[#D0A878]" />
                    Save Pillars
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {draft.crossSectionItems.map((card) => (
                  <div
                    key={card.id}
                    className="border border-[#E2D9C8] rounded-xl p-5 space-y-3 bg-[#F7F3EA]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-[#183D35] uppercase tracking-[0.14em]">
                        {card.indexLabel} · {card.eyebrow}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteCrossCard(card)}
                        className="text-red-700 hover:underline text-[12px] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <div>
                        <label className={labelClass}>Number</label>
                        <input
                          type="text"
                          value={card.indexLabel}
                          onChange={(e) =>
                            setDraft((prev) =>
                              updateCrossSectionItem(prev, card.id, {
                                indexLabel: e.target.value,
                              })
                            )
                          }
                          className={inputClass}
                        />
                      </div>
                      <div className="col-span-2">
                        <label className={labelClass}>Eyebrow</label>
                        <input
                          type="text"
                          value={card.eyebrow}
                          onChange={(e) =>
                            setDraft((prev) =>
                              updateCrossSectionItem(prev, card.id, {
                                eyebrow: e.target.value,
                              })
                            )
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>Title</label>
                      <input
                        type="text"
                        value={card.title}
                        onChange={(e) =>
                          setDraft((prev) =>
                            updateCrossSectionItem(prev, card.id, {
                              title: e.target.value,
                            })
                          )
                        }
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Description</label>
                      <textarea
                        rows={2}
                        value={card.description}
                        onChange={(e) =>
                          setDraft((prev) =>
                            updateCrossSectionItem(prev, card.id, {
                              description: e.target.value,
                            })
                          )
                        }
                        className={textareaClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Action Button Label (Optional)</label>
                      <input
                        type="text"
                        value={card.linkLabel}
                        onChange={(e) =>
                          setDraft((prev) =>
                            updateCrossSectionItem(prev, card.id, {
                              linkLabel: e.target.value,
                            })
                          )
                        }
                        placeholder="e.g. Enquire Now"
                        className={inputClass}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* TAB 6: CONTACT, SOCIAL MEDIA & FLOATING CHANNELS */}
        {activeTab === 'contact' && (
          <section className="space-y-8">
            {/* Property Contact Details */}
            <div className="bg-white border border-[#E2D9C8] rounded-2xl p-6 sm:p-8 space-y-5 shadow-[0_4px_16px_rgba(24,61,53,0.04)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2D9C8] pb-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#183D35]">
                    Verified Property Contact Details &amp; Social Media
                  </span>
                  <h2 className="font-display font-medium text-[24px] text-[#183D35]">
                    Property Contact Information
                  </h2>
                  <p className="text-[13px] text-[#30312C]/75">
                    Update phone, WhatsApp, email, street address, Google Maps link, and social
                    media links. Toggle the &ldquo;Display on Public Site&rdquo; checkboxes when a
                    contact detail is verified.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    persistDraft(
                      draft,
                      'Saved contact information to Firestore.'
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[12px] font-semibold uppercase tracking-[0.1em] cursor-pointer w-fit"
                >
                  <Save className="w-4 h-4 text-[#D0A878]" />
                  Save Contact Info
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Official Property Name</label>
                  <input
                    type="text"
                    value={draft.contact.officialName}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        contact: {
                          ...prev.contact,
                          officialName: e.target.value,
                        },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Location Region</label>
                  <input
                    type="text"
                    value={draft.contact.locationRegion}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        contact: {
                          ...prev.contact,
                          locationRegion: e.target.value,
                        },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className={labelClass}>Street Address</label>
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#183D35] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draft.contact.addressVerified}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            contact: {
                              ...prev.contact,
                              addressVerified: e.target.checked,
                            },
                          }))
                        }
                        className="accent-[#183D35]"
                      />
                      Display on Public Site
                    </label>
                  </div>
                  <input
                    type="text"
                    value={draft.contact.address}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        contact: {
                          ...prev.contact,
                          address: e.target.value,
                          addressVerified: true,
                        },
                      }))
                    }
                    placeholder="Talalla / Beliwatta, Southern Province, Sri Lanka"
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className={labelClass}>Telephone Number</label>
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#183D35] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draft.contact.telephoneVerified}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            contact: {
                              ...prev.contact,
                              telephoneVerified: e.target.checked,
                            },
                          }))
                        }
                        className="accent-[#183D35]"
                      />
                      Display on Public Site
                    </label>
                  </div>
                  <input
                    type="text"
                    value={draft.contact.telephone}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        contact: {
                          ...prev.contact,
                          telephone: e.target.value,
                          telephoneVerified: true,
                        },
                      }))
                    }
                    placeholder="+94 7X XXX XXXX"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className={labelClass}>WhatsApp Number</label>
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#183D35] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draft.contact.whatsappVerified}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            contact: {
                              ...prev.contact,
                              whatsappVerified: e.target.checked,
                            },
                          }))
                        }
                        className="accent-[#183D35]"
                      />
                      Enable WhatsApp
                    </label>
                  </div>
                  <input
                    type="text"
                    value={draft.contact.whatsappNumber}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        contact: {
                          ...prev.contact,
                          whatsappNumber: e.target.value,
                          whatsappVerified: true,
                        },
                      }))
                    }
                    placeholder="+94 7X XXX XXXX"
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className={labelClass}>Reservations Email</label>
                    <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#183D35] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={draft.contact.emailVerified}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            contact: {
                              ...prev.contact,
                              emailVerified: e.target.checked,
                            },
                          }))
                        }
                        className="accent-[#183D35]"
                      />
                      Display on Public Site
                    </label>
                  </div>
                  <input
                    type="email"
                    value={draft.contact.email}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        contact: {
                          ...prev.contact,
                          email: e.target.value,
                          emailVerified: true,
                        },
                      }))
                    }
                    placeholder="talallabeliwattaresort@gmail.com"
                    className={inputClass}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className={labelClass}>Google Maps URL</label>
                  <input
                    type="text"
                    value={draft.contact.googleMapsUrl}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        contact: {
                          ...prev.contact,
                          googleMapsUrl: e.target.value,
                          googleMapsVerified: true,
                        },
                      }))
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Social Media Links Manager */}
              <div className="pt-4 border-t border-[#E2D9C8] space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <label className={labelClass}>
                      Instagram &amp; Social Media Links ({draft.contact.socialLinks.length})
                    </label>
                    <p className="text-[12px] text-[#30312C]/75">
                      Displayed in the Visual Journal / Social Gallery header on the Home page and
                      in the Footer.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddSocialLink}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#F7F3EA] border border-[#E2D9C8] hover:border-[#183D35] text-[#183D35] text-[12px] font-semibold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#D0A878]" />
                    Add Social Link
                  </button>
                </div>

                {draft.contact.socialLinks.length === 0 ? (
                  <p className="text-[12px] text-[#62635C] italic">
                    No social links added yet. Click &ldquo;Add Social Link&rdquo; to add Instagram,
                    Facebook, or TikTok links.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {draft.contact.socialLinks.map((soc, sIdx) => (
                      <div
                        key={`soc-${sIdx}`}
                        className="p-3.5 rounded-xl bg-[#F7F3EA] border border-[#E2D9C8] flex items-center gap-2.5"
                      >
                        <input
                          type="text"
                          value={soc.label}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              contact: {
                                ...prev.contact,
                                socialLinks: prev.contact.socialLinks.map(
                                  (item, i) =>
                                    i === sIdx
                                      ? { ...item, label: e.target.value }
                                      : item
                                ),
                              },
                            }))
                          }
                          placeholder="Instagram"
                          className={`${inputClass} w-36 shrink-0`}
                        />
                        <input
                          type="url"
                          value={soc.href}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              contact: {
                                ...prev.contact,
                                socialLinks: prev.contact.socialLinks.map(
                                  (item, i) =>
                                    i === sIdx
                                      ? { ...item, href: e.target.value }
                                      : item
                                ),
                              },
                            }))
                          }
                          placeholder="https://instagram.com/..."
                          className={inputClass}
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveSocialLink(sIdx)}
                          title="Remove social link"
                          className="p-2.5 rounded-lg border border-red-200 bg-white text-red-700 hover:bg-red-50 cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Floating Speed-Dial Channels (Airbnb, Booking.com, WhatsApp) */}
            <div className="bg-white border border-[#E2D9C8] rounded-2xl p-6 sm:p-8 space-y-5 shadow-[0_4px_16px_rgba(24,61,53,0.04)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2D9C8] pb-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#183D35]">
                    Partner Badges &amp; Floating Speed-Dial
                  </span>
                  <h2 className="font-display font-medium text-[24px] text-[#183D35]">
                    Booking Partner &amp; Floating Channels ({draft.floatingChannels.length})
                  </h2>
                  <p className="text-[13px] text-[#30312C]/75">
                    Manage the bottom-right floating icons and partner links (Airbnb, Booking.com,
                    WhatsApp).
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleAddFloatingChannel}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F7F3EA] border border-[#E2D9C8] hover:border-[#183D35] text-[#183D35] text-[12px] font-semibold uppercase tracking-[0.08em] cursor-pointer w-fit"
                  >
                    <Plus className="w-4 h-4 text-[#D0A878]" />
                    Add Channel
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      persistDraft(
                        draft,
                        'Saved floating channels to Firestore.'
                      )
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#183D35] hover:bg-[#235347] text-[#F7F3EA] text-[12px] font-semibold uppercase tracking-[0.1em] cursor-pointer w-fit"
                  >
                    <Save className="w-4 h-4 text-[#D0A878]" />
                    Save Channels
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {draft.floatingChannels.map((ch, idx) => (
                  <div
                    key={`${ch.id}-${idx}`}
                    className="border border-[#E2D9C8] rounded-xl p-5 space-y-3 bg-[#F7F3EA]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[14px] font-semibold text-[#183D35]">
                        {ch.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteFloatingChannel(idx)}
                        className="text-red-700 hover:underline text-[12px] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Remove
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className={labelClass}>Label</label>
                        <input
                          type="text"
                          value={ch.label}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              floatingChannels: prev.floatingChannels.map(
                                (item, i) =>
                                  i === idx
                                    ? { ...item, label: e.target.value }
                                    : item
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                      <div>
                        <label className={labelClass}>Tooltip / Sublabel</label>
                        <input
                          type="text"
                          value={ch.sublabel}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              floatingChannels: prev.floatingChannels.map(
                                (item, i) =>
                                  i === idx
                                    ? { ...item, sublabel: e.target.value }
                                    : item
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div>
                      <label className={labelClass}>Destination URL</label>
                      <input
                        type="text"
                        value={ch.href}
                        onChange={(e) =>
                          setDraft((prev) => ({
                            ...prev,
                            floatingChannels: prev.floatingChannels.map(
                              (item, i) =>
                                i === idx
                                  ? { ...item, href: e.target.value }
                                  : item
                            ),
                          }))
                        }
                        className={inputClass}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className={labelClass}>Icon Image (Device)</label>
                        <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#E2D9C8] hover:border-[#183D35] text-[#183D35] text-[12px] font-semibold transition-colors cursor-pointer w-full justify-center">
                          <Upload className="w-3.5 h-3.5 text-[#D0A878] shrink-0" />
                          <span className="truncate">
                            {uploadingSlotId === `channel-${idx}`
                              ? 'Uploading...'
                              : 'Upload Icon'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            disabled={uploadingSlotId === `channel-${idx}`}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              e.target.value = '';
                              void handleDeviceImageUpload(
                                `channel-${idx}`,
                                file,
                                (prev, dataUrl) => ({
                                  ...prev,
                                  floatingChannels: prev.floatingChannels.map(
                                    (item, i) =>
                                      i === idx
                                        ? { ...item, logoSrc: dataUrl }
                                        : item
                                  ),
                                }),
                                `Uploaded device icon for "${ch.label}" to Firestore and synced live.`
                              );
                            }}
                            className="sr-only"
                          />
                        </label>
                      </div>
                      <div>
                        <label className={labelClass}>Badge Color</label>
                        <input
                          type="text"
                          value={ch.badgeColor}
                          onChange={(e) =>
                            setDraft((prev) => ({
                              ...prev,
                              floatingChannels: prev.floatingChannels.map(
                                (item, i) =>
                                  i === idx
                                    ? { ...item, badgeColor: e.target.value }
                                    : item
                              ),
                            }))
                          }
                          className={inputClass}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
