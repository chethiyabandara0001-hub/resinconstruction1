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

    // Attempt background Firebase Auth sign-in if Email/Password provider is enabled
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

  // --- CRUD Handlers: Gallery ---

  const handleDeleteGalleryPhoto = async (item: GalleryItem) => {
    const next = removeGalleryItem(draft, item.id);
    await persistDraft(
      next,
      `Deleted "${item.title}" from Firestore and live gallery.`
    );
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
      name: 'New Villa Facility',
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
      badgeColor: '#52745C',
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
    if (resolvedHeroImages.length <= 1) return;
    const next = removeHeroImage(draft, index);
    await persistDraft(next, 'Removed hero image and updated Firestore.');
  };

  const handleMoveHeroImage = async (fromIndex: number, toIndex: number) => {
    const next = moveHeroImage(draft, fromIndex, toIndex);
    await persistDraft(next, 'Reordered hero images and synced to Firestore.');
  };

  const labelClass = 'block text-[12px] font-semibold text-[#26352E] mb-1.5';
  const inputClass =
    'w-full h-10 px-3.5 rounded-lg border border-[#E6E9E2] bg-[#FAFAF7] text-[#26352E] text-[14px] placeholder:text-[#747D76] focus:outline-none focus:bg-white focus:border-[#52745C] focus:ring-2 focus:ring-[#52745C]/15 transition-colors';
  const textareaClass =
    'w-full p-3.5 rounded-lg border border-[#E6E9E2] bg-[#FAFAF7] text-[#26352E] text-[14px] leading-relaxed placeholder:text-[#747D76] focus:outline-none focus:bg-white focus:border-[#52745C] focus:ring-2 focus:ring-[#52745C]/15 transition-colors resize-y';

  // --- Admin Login Screen ---
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#FAFAF7] text-[#26352E] flex flex-col justify-between px-6 py-12">
        <div className="max-w-[1220px] w-full mx-auto flex items-center justify-between">
          <Link
            href="/"
            className="font-display font-bold text-[20px] tracking-[-0.02em] text-[#26352E] hover:text-[#52745C] transition-colors"
          >
            {siteContent.brand.name}
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#52745C] hover:text-[#26352E] transition-colors"
          >
            View Live Website
            <ExternalLink className="w-4 h-4" />
          </Link>
        </div>

        <main className="w-full max-w-[440px] mx-auto my-auto bg-white border border-[#E6E9E2] rounded-2xl p-8 sm:p-10 shadow-[0_12px_34px_rgba(38,53,46,0.06)]">
          <div className="w-11 h-11 rounded-xl bg-[#F1F3EE] border border-[#E6E9E2] text-[#52745C] flex items-center justify-center mb-5">
            <Lock className="w-5 h-5" />
          </div>

          <p className="text-[12px] font-semibold tracking-[0.08em] text-[#52745C] uppercase">
            Firestore CMS Portal
          </p>
          <h1 className="font-display font-semibold text-[26px] text-[#26352E] mt-1">
            Admin Panel Sign In
          </h1>
          <p className="text-[14px] text-[#5A655E] leading-relaxed mt-2 mb-6">
            Sign in to add, edit, update, or remove rooms, gallery photos,
            experiences, facilities, and site copy in Firestore.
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
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5A655E] hover:text-[#26352E] cursor-pointer"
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
              className="w-full h-11 rounded-xl bg-[#52745C] hover:bg-[#43614C] text-white text-[14px] font-medium transition-colors cursor-pointer mt-2"
            >
              Sign In to Admin Panel
            </button>
          </form>
        </main>

        <p className="text-center text-[12px] text-[#747D76]">
          Connected to Firebase Project: <span className="font-medium">talallavilla</span> · Firestore Real-Time CMS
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
      label: 'Accommodations',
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
      label: 'Hero & Page Copy',
      icon: FileText,
    },
    {
      id: 'contact',
      label: 'Contact & Floating Links',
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
      sectionBadge: 'Home Page · Row 1 ("Our Story")',
      title: 'Our Story Section Photo',
      description: 'Left feature photograph next to "More Than Just a Place to Stay" on the Home page.',
    },
    {
      key: 'homeAccommodationImage',
      sectionBadge: 'Home Page · Row 2 ("Stay With Us")',
      title: 'Stay With Us Section Photo',
      description: 'Right feature photograph next to "Find Your Space to Unwind" on the Home page.',
    },
    {
      key: 'homeExperiencesImage',
      sectionBadge: 'Home Page · Row 3 ("Explore The South")',
      title: 'Explore The South Section Photo',
      description: 'Left feature photograph next to "Discover the Beauty Beyond Your Stay" on the Home page.',
    },
    {
      key: 'homeContactImage',
      sectionBadge: 'Home Page · Contact Preview ("Let\'s Plan Your Stay")',
      title: 'Contact & Reservations Split Photo',
      description: 'Right feature photograph next to "Let\'s Plan Your Stay" above the satellite map.',
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAF7] text-[#26352E] flex flex-col">
      {/* Top Admin Header Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E6E9E2]">
        <div className="max-w-[1280px] mx-auto px-6 h-[78px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="font-display font-bold text-[19px] sm:text-[21px] tracking-[-0.02em] text-[#26352E] hover:text-[#52745C] transition-colors whitespace-nowrap"
            >
              {draft.brand.name}
            </Link>
            <span className="text-[#E6E9E2]" aria-hidden="true">
              /
            </span>
            <span className="text-[13px] font-medium text-[#52745C] truncate">
              Firestore Admin CMS ({emailInput.trim() || ADMIN_EMAIL})
            </span>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F1F3EE] hover:bg-[#E6E9E2] text-[#26352E] text-[13px] font-medium transition-colors whitespace-nowrap"
            >
              View Live Site
              <ExternalLink className="w-3.5 h-3.5" />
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
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#52745C] hover:bg-[#43614C] disabled:opacity-60 text-white text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              <Save className="w-4 h-4" />
              {isSyncingFirestore ? 'Saving to Firestore...' : 'Save All Changes'}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              aria-label="Sign out of Admin Panel"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E6E9E2] hover:border-[#26352E] text-[#5A655E] hover:text-[#26352E] text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-6 py-10 space-y-8">
        {/* Status Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#E6E9E2] rounded-xl px-6 py-4">
          <div className="space-y-0.5">
            <p className="text-[14px] font-semibold text-[#26352E]">
              Live Firestore Content Manager · Project <span className="text-[#52745C]">talallavilla</span>
            </p>
            <p className="text-[13px] text-[#5A655E]">
              Any item you add, edit, or delete here is saved in Firestore (
              <code>site_content/main</code>) and immediately updates the public website.
              {lastSyncedAt ? ` Last synced at ${lastSyncedAt}.` : ''}
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E6E9E2] hover:border-red-300 text-[12px] font-medium text-[#5A655E] hover:text-red-700 transition-colors cursor-pointer"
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
                    showToast('Restored default site content in Firestore.');
                  }}
                  className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-[12px] font-medium cursor-pointer"
                >
                  Confirm Reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 rounded-lg border border-[#E6E9E2] text-[12px] font-medium text-[#5A655E] cursor-pointer"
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
            className="p-4 rounded-xl bg-[#F1F3EE] border border-[#52745C]/30 text-[#26352E] text-[14px] font-medium flex items-center gap-2.5"
          >
            <CheckCircle2 className="w-5 h-5 text-[#52745C] shrink-0" />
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
          className="flex flex-wrap items-center gap-2 border-b border-[#E6E9E2] pb-4"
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
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#52745C] text-white'
                    : 'bg-white border border-[#E6E9E2] text-[#5A655E] hover:text-[#26352E] hover:border-[#52745C]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && (
                  <span
                    className={`text-[11px] tabular-nums px-1.5 py-0.5 rounded-md ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-[#F1F3EE] text-[#26352E]'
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
              <div className="bg-white border border-[#E6E9E2] rounded-2xl p-6 sm:p-7 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-[12px] font-semibold tracking-[0.06em] uppercase text-[#52745C]">
                      Real-Time Firestore Reservations (`/reservations`)
                    </p>
                    <h2 className="font-display font-semibold text-[23px] text-[#26352E] mt-0.5">
                      Guest Reservations &amp; Availability Enquiries ({reservations.length})
                    </h2>
                    <p className="text-[14px] text-[#5A655E] mt-1">
                      Every reservation submitted on the Booking page is saved directly to Firestore and synced here in real time.
                    </p>
                  </div>

                  <Link
                    href="/booking"
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F1F3EE] hover:bg-[#E6E9E2] text-[#26352E] text-[13px] font-medium transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Open Booking Page</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {/* Summary Stat Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 rounded-xl bg-[#FAFAF7] border border-[#E6E9E2]">
                    <p className="text-[12px] font-medium text-[#5A655E]">Total Reservations</p>
                    <p className="font-display font-semibold text-[26px] text-[#26352E] tabular-nums mt-1">
                      {reservations.length}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200">
                    <p className="text-[12px] font-medium text-amber-800">Pending Review</p>
                    <p className="font-display font-semibold text-[26px] text-amber-900 tabular-nums mt-1">
                      {pendingCount}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200">
                    <p className="text-[12px] font-medium text-emerald-800">Confirmed Stays</p>
                    <p className="font-display font-semibold text-[26px] text-emerald-900 tabular-nums mt-1">
                      {confirmedCount}
                    </p>
                  </div>
                  <div className="p-4 rounded-xl bg-rose-50/60 border border-rose-200">
                    <p className="text-[12px] font-medium text-rose-800">Cancelled</p>
                    <p className="font-display font-semibold text-[26px] text-rose-900 tabular-nums mt-1">
                      {cancelledCount}
                    </p>
                  </div>
                </div>

                {/* Filter & Search Bar */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2 border-t border-[#E6E9E2]">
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
                              ? 'bg-[#52745C] text-white'
                              : 'bg-[#FAFAF7] border border-[#E6E9E2] text-[#5A655E] hover:text-[#26352E]'
                          }`}
                        >
                          {filterOpt.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="relative w-full md:w-[320px]">
                    <Search className="w-4 h-4 text-[#747D76] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
                <div className="bg-white border border-[#E6E9E2] rounded-2xl p-12 text-center space-y-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#F1F3EE] text-[#52745C] flex items-center justify-center mx-auto">
                    <CalendarCheck className="w-6 h-6" />
                  </div>
                  <h3 className="font-display font-semibold text-[20px] text-[#26352E]">
                    {reservations.length === 0
                      ? 'No Reservations Submitted Yet'
                      : 'No Matching Reservations Found'}
                  </h3>
                  <p className="text-[14px] text-[#5A655E] max-w-[460px] mx-auto">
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
                        className="bg-white border border-[#E6E9E2] rounded-2xl p-6 sm:p-7 space-y-5 shadow-[0_2px_10px_rgba(38,53,46,0.04)]"
                      >
                        {/* Top Row: Guest Identity, Room & Status Badge */}
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E6E9E2] pb-4">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2.5">
                              <span
                                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg border text-[12px] font-semibold uppercase tracking-[0.04em] ${statusBadgeClass}`}
                              >
                                {res.status === 'confirmed' && <Check className="w-3.5 h-3.5" />}
                                {res.status === 'pending' && <Clock className="w-3.5 h-3.5" />}
                                {res.status === 'cancelled' && <XCircle className="w-3.5 h-3.5" />}
                                {res.status}
                              </span>
                              <span className="text-[12px] text-[#747D76] tabular-nums">
                                Submitted: {formattedSubmittedAt}
                              </span>
                              <span className="text-[11px] text-[#747D76] font-mono">
                                ID: {res.id}
                              </span>
                            </div>
                            <h3 className="font-display font-semibold text-[21px] text-[#26352E] pt-1">
                              {res.fullName}
                            </h3>
                          </div>

                          {/* Status Action Buttons */}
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
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-45 text-white text-[12px] font-semibold transition-colors cursor-pointer"
                            >
                              <Check className="w-3.5 h-3.5" />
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
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E6E9E2] hover:border-amber-400 disabled:opacity-45 text-[#26352E] text-[12px] font-semibold transition-colors cursor-pointer"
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
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#E6E9E2] hover:border-rose-300 disabled:opacity-45 text-rose-700 text-[12px] font-semibold transition-colors cursor-pointer"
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
                              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#E6E9E2] hover:border-red-300 text-[#5A655E] hover:text-red-700 text-[12px] font-medium transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Delete
                            </button>
                          </div>
                        </div>

                        {/* Middle Grid: Accommodation, Stay Dates & Guest Contact */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="p-4 rounded-xl bg-[#FAFAF7] border border-[#E6E9E2] space-y-1">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#52745C]">
                              Selected Firestore Accommodation
                            </p>
                            <p className="font-display font-semibold text-[17px] text-[#26352E]">
                              {res.accommodationName}
                            </p>
                            <p className="text-[13px] font-medium text-[#52745C]">
                              {res.nightlyPrice}
                            </p>
                          </div>

                          <div className="p-4 rounded-xl bg-[#FAFAF7] border border-[#E6E9E2] space-y-1">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#52745C]">
                              Stay Dates &amp; Guests
                            </p>
                            <p className="font-semibold text-[15px] text-[#26352E] tabular-nums">
                              {res.checkIn} → {res.checkOut}
                            </p>
                            <p className="text-[13px] text-[#5A655E] tabular-nums">
                              {res.nights} {res.nights === 1 ? 'night' : 'nights'} · {res.guests}{' '}
                              {res.guests === 1 ? 'guest' : 'guests'}
                            </p>
                          </div>

                          <div className="p-4 rounded-xl bg-[#FAFAF7] border border-[#E6E9E2] space-y-2">
                            <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-[#52745C]">
                              Guest Contact Channels
                            </p>
                            <div className="text-[13px] text-[#26352E] space-y-1">
                              <p className="truncate">
                                <span className="text-[#5A655E]">Email:</span>{' '}
                                <a
                                  href={`mailto:${res.email}`}
                                  className="font-medium text-[#52745C] hover:underline"
                                >
                                  {res.email}
                                </a>
                              </p>
                              <p>
                                <span className="text-[#5A655E]">Phone:</span>{' '}
                                <a
                                  href={`tel:${res.contactNumber}`}
                                  className="font-medium text-[#52745C] hover:underline tabular-nums"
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
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-[#E6E9E2] hover:border-[#52745C] text-[12px] font-medium text-[#26352E]"
                              >
                                <Mail className="w-3.5 h-3.5 text-[#52745C]" />
                                Email Guest
                              </a>
                              {guestWhatsappUrl && (
                                <a
                                  href={guestWhatsappUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white border border-[#E6E9E2] hover:border-[#52745C] text-[12px] font-medium text-[#26352E]"
                                >
                                  <MessageCircle className="w-3.5 h-3.5 text-[#52745C]" />
                                  WhatsApp Guest
                                </a>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Special Requests & Admin Notes */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="p-4 rounded-xl bg-[#FAFAF7] border border-[#E6E9E2]">
                            <p className="text-[12px] font-semibold text-[#26352E] mb-1">
                              Guest Special Requests
                            </p>
                            <p className="text-[13px] text-[#5A655E] leading-relaxed whitespace-pre-wrap">
                              {res.specialRequests
                                ? res.specialRequests
                                : 'No special requests noted by guest.'}
                            </p>
                          </div>

                          <div className="p-4 rounded-xl bg-[#FAFAF7] border border-[#E6E9E2] flex flex-col justify-between gap-2.5">
                            <div>
                              <label
                                htmlFor={`res-notes-${res.id}`}
                                className="block text-[12px] font-semibold text-[#26352E] mb-1"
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
                                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#52745C] hover:bg-[#43614C] text-white text-[12px] font-medium transition-colors cursor-pointer"
                              >
                                <Save className="w-3.5 h-3.5" />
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
            <div className="bg-white border border-[#E6E9E2] rounded-2xl p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-[12px] font-semibold tracking-[0.06em] uppercase text-[#52745C]">
                  Complete Visual Image Manager · Device Storage to Firestore
                </p>
                <h2 className="font-display font-semibold text-[23px] text-[#26352E] mt-0.5">
                  Manage Every Single Image by Page &amp; Section
                </h2>
                <p className="text-[14px] text-[#5A655E] mt-1">
                  Every image across the Home Page, Accommodation Page, Gallery Page, Experiences Page, and Booking Icons is organized below by its exact section. Select any file from your device storage to save it to Firestore and serve it immediately on the live site.
                </p>
              </div>
            </div>

            {/* 1. HOME PAGE — SECTION 1: FULL-SCREEN HERO SLIDESHOW */}
            <div className="bg-white border border-[#E6E9E2] rounded-2xl p-6 sm:p-7 space-y-5 shadow-[0_1px_4px_rgba(38,53,46,0.04)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E6E9E2] pb-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52745C]">
                    Home Page (`/`) · Section 1
                  </span>
                  <h3 className="font-display font-semibold text-[19px] text-[#26352E]">
                    Full-Screen Hero Background Slideshow ({resolvedHeroImages.length} / 12)
                  </h3>
                  <p className="text-[13px] text-[#5A655E]">
                    Background images displayed at the top of the Home page.
                  </p>
                </div>
                <label
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#52745C] hover:bg-[#43614C] text-white text-[13px] font-medium transition-colors w-fit ${
                    resolvedHeroImages.length >= 12 || uploadingSlotId === 'hero-new'
                      ? 'opacity-50 pointer-events-none'
                      : 'cursor-pointer'
                  }`}
                >
                  <Upload className="w-4 h-4" />
                  <span>
                    {uploadingSlotId === 'hero-new'
                      ? 'Uploading to Firestore...'
                      : 'Upload New Hero Slide from Device'}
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

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {resolvedHeroImages.map((imgUrl, idx) => (
                  <div
                    key={`hub-hero-${idx}`}
                    className="border border-[#E6E9E2] rounded-xl p-4 bg-[#FAFAF7] flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[12px] font-semibold text-[#26352E]">
                          Hero Slide #{idx + 1} {idx === 0 ? '(Primary)' : ''}
                        </span>
                        <span className="text-[11px] text-[#52745C] font-medium">
                          {imgUrl.startsWith('data:image/') ? 'Device Upload' : 'Default'}
                        </span>
                      </div>
                      <div className="w-full aspect-[16/10] rounded-lg overflow-hidden border border-[#E6E9E2] bg-[#EDF6F2]">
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
                      <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#52745C] hover:bg-[#43614C] text-white text-[12px] font-medium transition-colors cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>
                          {uploadingSlotId === `hero-${idx}`
                            ? 'Uploading...'
                            : 'Change Image'}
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
                          className="h-8 w-8 rounded-lg border border-[#E6E9E2] bg-white hover:border-[#52745C] disabled:opacity-40 text-[#26352E] inline-flex items-center justify-center cursor-pointer"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === resolvedHeroImages.length - 1}
                          onClick={() => void handleMoveHeroImage(idx, idx + 1)}
                          title="Move slide later"
                          className="h-8 w-8 rounded-lg border border-[#E6E9E2] bg-white hover:border-[#52745C] disabled:opacity-40 text-[#26352E] inline-flex items-center justify-center cursor-pointer"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          disabled={resolvedHeroImages.length <= 1}
                          onClick={() => void handleRemoveHeroImage(idx)}
                          title="Remove hero slide"
                          className="h-8 px-2.5 rounded-lg border border-red-200 bg-white hover:bg-red-50 disabled:opacity-40 text-red-700 inline-flex items-center text-[11px] font-medium cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. HOME PAGE — SECTION 2 & EXPERIENCES PAGE: NEARBY DESTINATIONS CAROUSEL */}
            <div className="bg-white border border-[#E6E9E2] rounded-2xl p-6 sm:p-7 space-y-5 shadow-[0_1px_4px_rgba(38,53,46,0.04)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E6E9E2] pb-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52745C]">
                    Home Page (`/`) Section 2 Carousel &amp; Experiences Page (`/experiences`)
                  </span>
                  <h3 className="font-display font-semibold text-[19px] text-[#26352E]">
                    Carousel &amp; Experiences Cards ({draft.experiences.length})
                  </h3>
                  <p className="text-[13px] text-[#5A655E]">
                    Each destination card image shown in the Home coverflow carousel and on the Experiences page.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('experiences')}
                  className="text-[12px] font-semibold text-[#52745C] hover:underline cursor-pointer"
                >
                  Edit Destination Text &amp; Details →
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {draft.experiences.map((exp, idx) => (
                  <div
                    key={`hub-exp-${exp.id}`}
                    className="border border-[#E6E9E2] rounded-xl p-4 bg-[#FAFAF7] flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <span className="text-[11px] font-semibold text-[#52745C] uppercase">
                        Card #{idx + 1} · {exp.regionLabel}
                      </span>
                      <h4 className="font-display font-semibold text-[16px] text-[#26352E] truncate">
                        {exp.name}
                      </h4>
                      <div className="w-full aspect-[3/2] rounded-lg overflow-hidden border border-[#E6E9E2] bg-[#EDF6F2]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={exp.image}
                          alt={exp.alt || exp.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    </div>

                    <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#52745C] hover:bg-[#43614C] text-white text-[12px] font-medium transition-colors cursor-pointer w-full">
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {uploadingSlotId === `exp-${exp.id}`
                          ? 'Uploading to Firestore...'
                          : 'Upload Image from Device'}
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

            {/* 3. HOME PAGE — SECTION 3 & SECTION 5: FEATURE SPLIT IMAGES (OUR STORY, STAY WITH US, EXPLORE THE SOUTH, CONTACT PREVIEW) */}
            <div className="bg-white border border-[#E6E9E2] rounded-2xl p-6 sm:p-7 space-y-5 shadow-[0_1px_4px_rgba(38,53,46,0.04)]">
              <div className="border-b border-[#E6E9E2] pb-4">
                <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52745C]">
                  Home Page (`/`) · Feature Split Sections
                </span>
                <h3 className="font-display font-semibold text-[19px] text-[#26352E]">
                  Home Page Feature Split Photographs (4 Sections)
                </h3>
                <p className="text-[13px] text-[#5A655E]">
                  Change the individual feature photograph for &ldquo;Our Story&rdquo;, &ldquo;Stay With Us&rdquo;, &ldquo;Explore The South&rdquo;, and &ldquo;Let&apos;s Plan Your Stay (Contact Preview)&rdquo;.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {HOME_SECTION_IMAGE_SLOTS.map((slot) => {
                  const currentImg =
                    draft.brand.sectionImages?.[slot.key] || '';
                  return (
                    <div
                      key={slot.key}
                      className="border border-[#E6E9E2] rounded-xl p-4 bg-[#FAFAF7] flex flex-col sm:flex-row items-start sm:items-center gap-4"
                    >
                      <div className="w-full sm:w-36 aspect-[4/3] rounded-lg overflow-hidden border border-[#E6E9E2] bg-[#EDF6F2] shrink-0 flex items-center justify-center">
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
                          <span className="text-[11px] font-medium text-[#5A655E] px-2 text-center">
                            No image in Firestore
                          </span>
                        )}
                      </div>
                      <div className="flex-1 min-w-0 space-y-2">
                        <div>
                          <span className="text-[11px] font-semibold text-[#52745C] uppercase">
                            {slot.sectionBadge}
                          </span>
                          <h4 className="font-display font-semibold text-[16px] text-[#26352E]">
                            {slot.title}
                          </h4>
                          <p className="text-[12px] text-[#5A655E] leading-relaxed">
                            {slot.description}
                          </p>
                        </div>
                        <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#52745C] hover:bg-[#43614C] text-white text-[12px] font-medium transition-colors cursor-pointer w-fit">
                          <Upload className="w-3.5 h-3.5" />
                          <span>
                            {uploadingSlotId === `sec-${slot.key}`
                              ? 'Uploading to Firestore...'
                              : 'Upload Image from Device'}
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
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 4. ACCOMMODATION PAGE (`/accommodation`) — ROOM CARD & MODAL PHOTOS */}
            <div className="bg-white border border-[#E6E9E2] rounded-2xl p-6 sm:p-7 space-y-5 shadow-[0_1px_4px_rgba(38,53,46,0.04)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E6E9E2] pb-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52745C]">
                    Accommodation Page (`/accommodation`) &amp; Shortlist (`/saved`)
                  </span>
                  <h3 className="font-display font-semibold text-[19px] text-[#26352E]">
                    Accommodation Room Photographs ({draft.accommodations.length})
                  </h3>
                  <p className="text-[13px] text-[#5A655E]">
                    Change the photograph for each room card and room detail modal.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('accommodations')}
                  className="text-[12px] font-semibold text-[#52745C] hover:underline cursor-pointer"
                >
                  Edit Room Rates &amp; Details →
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {draft.accommodations.map((room, idx) => (
                  <div
                    key={`hub-room-${room.id}`}
                    className="border border-[#E6E9E2] rounded-xl p-4 bg-[#FAFAF7] flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <span className="text-[11px] font-semibold text-[#52745C] uppercase">
                        Room #{idx + 1} · {room.nightlyPrice}
                      </span>
                      <h4 className="font-display font-semibold text-[16px] text-[#26352E] truncate">
                        {room.name}
                      </h4>
                      <div className="w-full aspect-[3/2] rounded-lg overflow-hidden border border-[#E6E9E2] bg-[#EDF6F2]">
                        {room.photoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={room.photoUrl}
                            alt={room.name}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : null}
                      </div>
                    </div>

                    <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#52745C] hover:bg-[#43614C] text-white text-[12px] font-medium transition-colors cursor-pointer w-full">
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {uploadingSlotId === `room-${room.id}`
                          ? 'Uploading to Firestore...'
                          : 'Upload Room Photo from Device'}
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
                            `Updated photo for "${room.name}" in Firestore.`
                          );
                        }}
                        className="sr-only"
                      />
                    </label>
                  </div>
                ))}
              </div>
            </div>

            {/* 6. HOME 3x2 GALLERY PREVIEW & GALLERY PAGE (`/gallery`) */}
            <div className="bg-white border border-[#E6E9E2] rounded-2xl p-6 sm:p-7 space-y-5 shadow-[0_1px_4px_rgba(38,53,46,0.04)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E6E9E2] pb-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52745C]">
                    Home Page 3×2 Gallery Grid (First 6 Photos) &amp; Full Gallery Page (`/gallery`)
                  </span>
                  <h3 className="font-display font-semibold text-[19px] text-[#26352E]">
                    Gallery Photographs ({draft.galleryItems.length})
                  </h3>
                  <p className="text-[13px] text-[#5A655E]">
                    The first 6 photos appear in the 3×2 Gallery Grid on the Home page above the Contact &amp; Map section, and all photos appear on `/gallery`.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#52745C] hover:bg-[#43614C] text-white text-[12px] font-medium transition-colors cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    <span>
                      {uploadingSlotId === 'gallery-new'
                        ? 'Uploading...'
                        : 'Upload New Gallery Photo'}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      disabled={uploadingSlotId === 'gallery-new'}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        e.target.value = '';
                        if (!file) return;
                        const cleanTitle =
                          file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ') ||
                          'New Coastal Resort Photograph';
                        void handleDeviceImageUpload(
                          'gallery-new',
                          file,
                          (prev, dataUrl) =>
                            addGalleryItem(prev, {
                              id: `gal-${Date.now()}`,
                              title: cleanTitle,
                              category: 'Property',
                              caption:
                                'Peaceful coastal architecture and tropical garden surroundings.',
                              image: dataUrl,
                              alt: cleanTitle,
                            }),
                          `Uploaded "${cleanTitle}" to Firestore.`
                        );
                      }}
                      className="sr-only"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => setActiveTab('gallery')}
                    className="text-[12px] font-semibold text-[#52745C] hover:underline cursor-pointer"
                  >
                    Edit Titles &amp; Categories →
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {draft.galleryItems.map((item, idx) => (
                  <div
                    key={`hub-gal-${item.id}`}
                    className="border border-[#E6E9E2] rounded-xl p-4 bg-[#FAFAF7] flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-semibold text-[#52745C] uppercase">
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
                      <h4 className="font-display font-semibold text-[15px] text-[#26352E] truncate">
                        {item.title}
                      </h4>
                      <div className="w-full aspect-[3/2] rounded-lg overflow-hidden border border-[#E6E9E2] bg-[#EDF6F2]">
                        {item.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.image}
                            alt={item.alt || item.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : null}
                      </div>
                    </div>

                    <label className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-[#52745C] hover:bg-[#43614C] text-white text-[12px] font-medium transition-colors cursor-pointer w-full">
                      <Upload className="w-3.5 h-3.5" />
                      <span>
                        {uploadingSlotId === `gal-${item.id}`
                          ? 'Uploading to Firestore...'
                          : 'Replace Photo from Device'}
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

            {/* 7. GLOBAL FLOATING BOOKING SPEED-DIAL & PARTNER LOGOS */}
            <div className="bg-white border border-[#E6E9E2] rounded-2xl p-6 sm:p-7 space-y-5 shadow-[0_1px_4px_rgba(38,53,46,0.04)]">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E6E9E2] pb-4">
                <div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#52745C]">
                    All Pages · Partner Badges &amp; Floating Speed-Dial Icons
                  </span>
                  <h3 className="font-display font-semibold text-[19px] text-[#26352E]">
                    Booking Partner &amp; Floating Channel Icons ({draft.floatingChannels.length})
                  </h3>
                  <p className="text-[13px] text-[#5A655E]">
                    Icons shown in &ldquo;Our Booking Partners&rdquo; above the carousel and in the bottom-right floating speed dial across every page.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('contact')}
                  className="text-[12px] font-semibold text-[#52745C] hover:underline cursor-pointer"
                >
                  Edit Partner Links &amp; Colors →
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {draft.floatingChannels.map((ch, idx) => (
                  <div
                    key={`hub-ch-${ch.id}-${idx}`}
                    className="border border-[#E6E9E2] rounded-xl p-4 bg-[#FAFAF7] flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        style={{ backgroundColor: ch.badgeColor || '#52745C' }}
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
                        <h4 className="font-display font-semibold text-[15px] text-[#26352E] truncate">
                          {ch.label}
                        </h4>
                        <p className="text-[11px] text-[#5A655E] truncate">
                          {ch.sublabel}
                        </p>
                      </div>
                    </div>

                    <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#E6E9E2] hover:border-[#52745C] text-[#26352E] text-[12px] font-medium transition-colors cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5 text-[#52745C]" />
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
                <h2 className="font-display font-semibold text-[22px] text-[#26352E]">
                  Manage Accommodations ({draft.accommodations.length})
                </h2>
                <p className="text-[14px] text-[#5A655E]">
                  Add new rooms, edit room descriptions, photos, capacities, and pricing, or remove rooms.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddRoom}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#52745C] hover:bg-[#43614C] text-white text-[13px] font-medium transition-colors cursor-pointer w-fit"
              >
                <Plus className="w-4 h-4" />
                Add New Accommodation
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {draft.accommodations.map((room, idx) => (
                <div
                  key={room.id}
                  className="bg-white border border-[#E6E9E2] rounded-2xl p-6 sm:p-7 space-y-5 shadow-[0_1px_4px_rgba(38,53,46,0.04)]"
                >
                  <div className="flex items-center justify-between gap-4 border-b border-[#E6E9E2] pb-4">
                    <div>
                      <span className="text-[12px] font-semibold text-[#52745C] tabular-nums">
                        Room #{idx + 1} · ID: {room.id}
                      </span>
                      <h3 className="font-display font-semibold text-[19px] text-[#26352E]">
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
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#52745C] hover:bg-[#43614C] text-white text-[12px] font-medium transition-colors cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        Save Room
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteRoom(room)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-red-200 hover:bg-red-50 text-red-700 text-[12px] font-medium transition-colors cursor-pointer"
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
                      <label className={labelClass}>Nightly Rate / Price Label</label>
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
                        className={inputClass}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className={labelClass}>
                        Room Photograph (Upload from Device Storage to Firestore)
                      </label>
                      <div className="flex items-center gap-3 p-2.5 rounded-xl border border-[#E6E9E2] bg-[#FAFAF7]">
                        <div className="w-20 h-14 rounded-lg overflow-hidden border border-[#E6E9E2] bg-[#EDF6F2] shrink-0 relative">
                          {room.photoUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={room.photoUrl}
                              alt={`${room.name} preview`}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[10px] text-[#747D76]">
                              No image
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0 flex flex-col gap-1">
                          <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#52745C] hover:bg-[#43614C] text-white text-[12px] font-medium transition-colors cursor-pointer w-fit">
                            <Upload className="w-3.5 h-3.5" />
                            <span>
                              {uploadingSlotId === `room-${room.id}`
                                ? 'Uploading to Firestore...'
                                : 'Upload Image from Device'}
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
                                  `Uploaded device image for "${room.name}" to Firestore and synced live.`
                                );
                              }}
                              className="sr-only"
                            />
                          </label>
                          <span className="text-[11px] text-[#5A655E] truncate">
                            {room.photoUrl?.startsWith('data:image/')
                              ? 'Synced in Firestore (Device Image)'
                              : 'Synced in Firestore'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className={labelClass}>
                        Amenities (Comma-separated)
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
                        placeholder="Free Wi-Fi, Private Terrace, Ocean Breeze"
                        className={inputClass}
                      />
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
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label className={labelClass}>Room Size</label>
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
                        className={inputClass}
                      />
                    </div>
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
              ))}
            </div>
          </section>
        )}

        {/* TAB 2: GALLERY */}
        {activeTab === 'gallery' && (
          <section className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-display font-semibold text-[22px] text-[#26352E]">
                  Manage Gallery Photographs ({draft.galleryItems.length})
                </h2>
                <p className="text-[14px] text-[#5A655E]">
                  Upload gallery photographs directly from your device storage to Firestore to serve on the live site.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2.5">
                <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#52745C] hover:bg-[#43614C] text-white text-[13px] font-medium transition-colors cursor-pointer w-fit">
                  <Upload className="w-4 h-4" />
                  <span>
                    {uploadingSlotId === 'gallery-new'
                      ? 'Uploading to Firestore...'
                      : 'Upload New Gallery Photo from Device'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingSlotId === 'gallery-new'}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      e.target.value = '';
                      if (!file) return;
                      const cleanTitle =
                        file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ') ||
                        'New Coastal Resort Photograph';
                      void handleDeviceImageUpload(
                        'gallery-new',
                        file,
                        (prev, dataUrl) =>
                          addGalleryItem(prev, {
                            id: `gal-${Date.now()}`,
                            title: cleanTitle,
                            category: 'Property',
                            caption:
                              'Peaceful coastal architecture and tropical garden surroundings.',
                            image: dataUrl,
                            alt: cleanTitle,
                          }),
                        `Uploaded "${cleanTitle}" from device to Firestore and synced live.`
                      );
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
                  className="bg-white border border-[#E6E9E2] rounded-2xl p-6 space-y-4 shadow-[0_1px_4px_rgba(38,53,46,0.04)]"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-[#E6E9E2] pb-3">
                    <h3 className="font-display font-semibold text-[17px] text-[#26352E] truncate">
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
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#52745C] hover:bg-[#43614C] text-white text-[12px] font-medium cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteGalleryPhoto(item)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-700 text-[12px] font-medium cursor-pointer"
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
                    <div className="flex items-center gap-3 p-2.5 rounded-xl border border-[#E6E9E2] bg-[#FAFAF7]">
                      <div className="w-24 h-16 rounded-lg overflow-hidden border border-[#E6E9E2] bg-[#EDF6F2] shrink-0 relative">
                        {item.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.image}
                            alt={item.alt || item.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[10px] text-[#747D76]">
                            No image
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col gap-1">
                        <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#52745C] hover:bg-[#43614C] text-white text-[12px] font-medium transition-colors cursor-pointer w-fit">
                          <Upload className="w-3.5 h-3.5" />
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
                        <span className="text-[11px] text-[#5A655E] truncate">
                          {item.image?.startsWith('data:image/')
                            ? 'Synced in Firestore (Device Image)'
                            : 'Synced in Firestore'}
                        </span>
                      </div>
                    </div>
                  </div>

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
                <h2 className="font-display font-semibold text-[22px] text-[#26352E]">
                  Manage Nearby Experiences &amp; Beaches ({draft.experiences.length})
                </h2>
                <p className="text-[14px] text-[#5A655E]">
                  Shown in the home carousel and the Experiences page.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddExperience}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#52745C] hover:bg-[#43614C] text-white text-[13px] font-medium transition-colors cursor-pointer w-fit"
              >
                <Plus className="w-4 h-4" />
                Add Experience
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6">
              {draft.experiences.map((exp) => (
                <div
                  key={exp.id}
                  className="bg-white border border-[#E6E9E2] rounded-2xl p-6 space-y-4 shadow-[0_1px_4px_rgba(38,53,46,0.04)]"
                >
                  <div className="flex items-center justify-between gap-4 border-b border-[#E6E9E2] pb-3">
                    <h3 className="font-display font-semibold text-[18px] text-[#26352E]">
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
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#52745C] hover:bg-[#43614C] text-white text-[12px] font-medium cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteExperience(exp)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-700 text-[12px] font-medium cursor-pointer"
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
                        Destination Photograph (Upload from Device Storage)
                      </label>
                      <div className="flex items-center gap-3 p-2.5 rounded-xl border border-[#E6E9E2] bg-[#FAFAF7]">
                        <div className="w-16 h-12 rounded-lg overflow-hidden border border-[#E6E9E2] bg-[#EDF6F2] shrink-0 relative">
                          {exp.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={exp.image}
                              alt={exp.alt || exp.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : null}
                        </div>
                        <div className="flex-1 min-w-0 flex flex-col gap-1">
                          <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#52745C] hover:bg-[#43614C] text-white text-[12px] font-medium transition-colors cursor-pointer w-fit">
                            <Upload className="w-3.5 h-3.5" />
                            <span>
                              {uploadingSlotId === `exp-${exp.id}`
                                ? 'Uploading...'
                                : 'Upload from Device'}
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
                          <span className="text-[11px] text-[#5A655E] truncate">
                            {exp.image?.startsWith('data:image/')
                              ? 'Synced in Firestore (Device Image)'
                              : 'Synced in Firestore'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
                <h2 className="font-display font-semibold text-[22px] text-[#26352E]">
                  Manage Facilities &amp; Amenities ({draft.facilities.length})
                </h2>
                <p className="text-[14px] text-[#5A655E]">
                  Add, edit, or remove property facilities displayed on the Home and Accommodation pages.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddFacility}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#52745C] hover:bg-[#43614C] text-white text-[13px] font-medium transition-colors cursor-pointer w-fit"
              >
                <Plus className="w-4 h-4" />
                Add Facility
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {draft.facilities.map((fac) => (
                <div
                  key={fac.id}
                  className="bg-white border border-[#E6E9E2] rounded-2xl p-6 space-y-4 shadow-[0_1px_4px_rgba(38,53,46,0.04)]"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-[#E6E9E2] pb-3">
                    <h3 className="font-display font-semibold text-[18px] text-[#26352E]">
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
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#52745C] hover:bg-[#43614C] text-white text-[12px] font-medium cursor-pointer"
                      >
                        <Save className="w-3.5 h-3.5" />
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteFacility(fac)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-red-200 hover:bg-red-50 text-red-700 text-[12px] font-medium cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>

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

        {/* TAB 5: HERO, STORY & BRAND COPY */}
        {activeTab === 'brand' && (
          <section className="space-y-8">
            <div className="bg-white border border-[#E6E9E2] rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between border-b border-[#E6E9E2] pb-4">
                <div>
                  <h2 className="font-display font-semibold text-[21px] text-[#26352E]">
                    Brand Identity &amp; Full-Screen Hero Section
                  </h2>
                  <p className="text-[13px] text-[#5A655E]">
                    Update the villa name, hero headline, description, CTAs, and hero background image.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    persistDraft(draft, 'Saved Hero & Brand copy to Firestore.')
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#52745C] hover:bg-[#43614C] text-white text-[13px] font-medium cursor-pointer"
                >
                  <Save className="w-4 h-4" />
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
                  <label className={labelClass}>Tagline</label>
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
                  <label className={labelClass}>Hero Headline</label>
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
                <label className={labelClass}>Hero Description</label>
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>Primary Button Text</label>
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
                  <label className={labelClass}>Secondary Button Text</label>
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
              </div>

              {/* Multi-Image Hero Slideshow Manager */}
              <div className="pt-4 border-t border-[#E6E9E2] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display font-semibold text-[16px] text-[#26352E]">
                      Hero Background Images ({resolvedHeroImages.length} / 12)
                    </h3>
                    <p className="text-[13px] text-[#5A655E]">
                      Upload images from your device storage to Firestore to serve in the full-screen hero slideshow.
                    </p>
                  </div>
                  <label
                    className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#52745C] hover:bg-[#43614C] text-white text-[13px] font-medium transition-colors w-fit ${
                      resolvedHeroImages.length >= 12 || uploadingSlotId === 'hero-new'
                        ? 'opacity-50 pointer-events-none'
                        : 'cursor-pointer'
                    }`}
                  >
                    <Upload className="w-4 h-4" />
                    <span>
                      {uploadingSlotId === 'hero-new'
                        ? 'Uploading to Firestore...'
                        : 'Upload New Hero Image from Device'}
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

                <div className="space-y-3">
                  {resolvedHeroImages.map((imgUrl, idx) => (
                    <div
                      key={`hero-img-slot-${idx}`}
                      className="flex flex-col sm:flex-row sm:items-center gap-3 p-3.5 rounded-xl border border-[#E6E9E2] bg-[#FAFAF7]"
                    >
                      <div className="w-full sm:w-28 h-20 sm:h-16 rounded-lg overflow-hidden border border-[#E6E9E2] bg-[#EDF6F2] shrink-0 relative">
                        {imgUrl.trim() ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={imgUrl}
                            alt={`Hero slide ${idx + 1} preview`}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[11px] text-[#747D76]">
                            No preview
                          </div>
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="text-[12px] font-semibold text-[#26352E]">
                            Slide #{idx + 1}
                          </span>
                          {idx === 0 && (
                            <span className="text-[11px] font-semibold text-[#52745C]">
                              Primary Cover
                            </span>
                          )}
                          <span className="text-[11px] text-[#5A655E]">
                            ·{' '}
                            {imgUrl.startsWith('data:image/')
                              ? 'Synced in Firestore (Device Image)'
                              : 'Synced in Firestore'}
                          </span>
                        </div>
                        <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white border border-[#E6E9E2] hover:border-[#52745C] text-[#26352E] text-[12px] font-medium transition-colors cursor-pointer w-fit">
                          <Upload className="w-3.5 h-3.5 text-[#52745C]" />
                          <span>
                            {uploadingSlotId === `hero-${idx}`
                              ? 'Uploading to Firestore...'
                              : 'Replace from Device Storage'}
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
                                `Uploaded Full-HD device image for Hero Slide #${idx + 1} to Firestore and synced live.`,
                                { preset: 'hero' }
                              );
                            }}
                            className="sr-only"
                          />
                        </label>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0 sm:self-center">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => void handleMoveHeroImage(idx, idx - 1)}
                          aria-label={`Move slide ${idx + 1} up`}
                          title="Move up"
                          className="h-10 w-9 rounded-lg border border-[#E6E9E2] bg-white hover:border-[#52745C] disabled:opacity-40 text-[#26352E] inline-flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === resolvedHeroImages.length - 1}
                          onClick={() => void handleMoveHeroImage(idx, idx + 1)}
                          aria-label={`Move slide ${idx + 1} down`}
                          title="Move down"
                          className="h-10 w-9 rounded-lg border border-[#E6E9E2] bg-white hover:border-[#52745C] disabled:opacity-40 text-[#26352E] inline-flex items-center justify-center transition-colors cursor-pointer"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={resolvedHeroImages.length <= 1}
                          onClick={() => void handleRemoveHeroImage(idx)}
                          aria-label={`Remove slide ${idx + 1}`}
                          title="Remove hero image"
                          className="h-10 px-3 rounded-lg border border-red-200 bg-white hover:bg-red-50 disabled:opacity-40 text-red-700 inline-flex items-center gap-1 text-[12px] font-medium transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Remove
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* 3-Column Cross Section Cards */}
            <div className="bg-white border border-[#E6E9E2] rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E6E9E2] pb-4">
                <div>
                  <h2 className="font-display font-semibold text-[21px] text-[#26352E]">
                    Hero Cross-Section Cards ({draft.crossSectionItems.length})
                  </h2>
                  <p className="text-[13px] text-[#5A655E]">
                    The horizontal inline subsections between the Hero and the second section.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddCrossCard}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#52745C] hover:bg-[#43614C] text-white text-[13px] font-medium cursor-pointer w-fit"
                >
                  <Plus className="w-4 h-4" />
                  Add Subsection Card
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {draft.crossSectionItems.map((card) => (
                  <div
                    key={card.id}
                    className="border border-[#E6E9E2] rounded-xl p-5 space-y-3 bg-[#FAFAF7]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-[#52745C] uppercase">
                        {card.eyebrow}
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
                    <div>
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
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* TAB 6: CONTACT & FLOATING CHANNELS */}
        {activeTab === 'contact' && (
          <section className="space-y-8">
            {/* Property Contact Details */}
            <div className="bg-white border border-[#E6E9E2] rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between border-b border-[#E6E9E2] pb-4">
                <div>
                  <h2 className="font-display font-semibold text-[21px] text-[#26352E]">
                    Property Contact Information
                  </h2>
                  <p className="text-[13px] text-[#5A655E]">
                    Update phone, WhatsApp, email, address, and Google Maps link.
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
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#52745C] hover:bg-[#43614C] text-white text-[13px] font-medium cursor-pointer"
                >
                  <Save className="w-4 h-4" />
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
                <div>
                  <label className={labelClass}>Street Address</label>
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
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Telephone Number</label>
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
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className={labelClass}>WhatsApp Number</label>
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
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Reservations Email</label>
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
                    className={inputClass}
                  />
                </div>
                <div>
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
            </div>

            {/* Floating Speed-Dial Channels (Airbnb, Booking.com, WhatsApp) */}
            <div className="bg-white border border-[#E6E9E2] rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E6E9E2] pb-4">
                <div>
                  <h2 className="font-display font-semibold text-[21px] text-[#26352E]">
                    Floating Speed-Dial Channels ({draft.floatingChannels.length})
                  </h2>
                  <p className="text-[13px] text-[#5A655E]">
                    Manage the bottom-right floating icons (Airbnb, Booking.com, WhatsApp).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleAddFloatingChannel}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#52745C] hover:bg-[#43614C] text-white text-[13px] font-medium cursor-pointer w-fit"
                >
                  <Plus className="w-4 h-4" />
                  Add Floating Icon
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {draft.floatingChannels.map((ch, idx) => (
                  <div
                    key={`${ch.id}-${idx}`}
                    className="border border-[#E6E9E2] rounded-xl p-5 space-y-3 bg-[#FAFAF7]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[13px] font-semibold text-[#26352E]">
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
                        <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white border border-[#E6E9E2] hover:border-[#52745C] text-[#26352E] text-[12px] font-medium transition-colors cursor-pointer w-full justify-center">
                          <Upload className="w-3.5 h-3.5 text-[#52745C] shrink-0" />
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
