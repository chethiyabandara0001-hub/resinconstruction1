'use client';

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
} from 'react';
import { useRouter } from 'next/navigation';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { FloatingBookingSpeedDial } from '@/components/FloatingBookingSpeedDial';
import { useSmoothScroll } from '@/lib/gsap';
import {
  db,
  handleFirestoreError,
  OperationType,
} from '@/lib/firebase';
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  getDefaultSiteContent,
  sanitizeSiteContent,
  SiteContent,
} from '@/lib/cms';
import {
  BookingInquiryInput,
  ReservationRecord,
  ReservationStatus,
  sanitizeReservationRecord,
} from '@/lib/booking';
import {
  computeFirestoreMediaId,
  FIRESTORE_MEDIA_PREFIX,
} from '@/lib/imageUpload';

interface VillaContextValue {
  siteContent: SiteContent;
  isFirestoreLoaded: boolean;
  saveSiteContent: (nextContent: SiteContent) => Promise<void>;
  resetSiteContentToDefaults: () => Promise<void>;
  isSyncingFirestore: boolean;
  lastSyncedAt: string | null;
  reservations: ReservationRecord[];
  submitReservation: (
    input: BookingInquiryInput,
    nights: number
  ) => Promise<ReservationRecord>;
  updateReservation: (
    id: string,
    patch: { status?: ReservationStatus; adminNotes?: string }
  ) => Promise<void>;
  deleteReservation: (id: string) => Promise<void>;
  savedIds: string[];
  isSaved: (id: string) => boolean;
  toggleSaved: (id: string) => void;
  inquiryAccommodation: string | null;
  openInquiryModal: (accommodationName?: string | null) => void;
  closeInquiryModal: () => void;
  openLegalModal: (doc: 'terms' | 'privacy') => void;
  closeLegalModal: () => void;
}

const VillaContext = createContext<VillaContextValue | null>(null);

const STORAGE_SAVED_KEY = 'talalla_shortlist_v1';
const STORAGE_CMS_CACHE_KEY = 'talalla_cms_cache_v1';
const STORAGE_RESERVATIONS_CACHE_KEY = 'talalla_reservations_cache_v1';
const STORE_EVENT = 'talalla-shortlist-update';
const EMPTY_SAVED_RAW = '[]';
const SITE_CONTENT_PATH = 'site_content';
const SITE_CONTENT_DOC_ID = 'main';
const SITE_MEDIA_PATH = 'site_media';
const RESERVATIONS_PATH = 'reservations';

function subscribeStorage(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener(STORE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(STORE_EVENT, callback);
  };
}

function getSavedSnapshot(): string {
  try {
    return window.localStorage.getItem(STORAGE_SAVED_KEY) ?? EMPTY_SAVED_RAW;
  } catch {
    return EMPTY_SAVED_RAW;
  }
}

function parseSavedIds(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === 'string')
      : [];
  } catch {
    return [];
  }
}

function sortReservationsNewestFirst(list: ReservationRecord[]): ReservationRecord[] {
  return [...list].sort((a, b) =>
    b.createdAtIso.localeCompare(a.createdAtIso)
  );
}

/**
* Hydrates any `firestore-media://{mediaId}` pointers in a SiteContent tree
* back into their actual `data:image/...` strings loaded from `/site_media`.
*/
function hydrateSiteContentMedia(
  content: SiteContent,
  mediaMap: Record<string, string>
): SiteContent {
  const resolveRef = (val: string | null | undefined): string => {
    if (!val || typeof val !== 'string') return '';
    const trimmed = val.trim();
    if (trimmed.startsWith(FIRESTORE_MEDIA_PREFIX)) {
      const mediaId = trimmed.slice(FIRESTORE_MEDIA_PREFIX.length);
      return mediaMap[mediaId] ?? trimmed;
    }
    return trimmed;
  };

  const resolvedHeroImages = content.brand.hero.heroImages
    .map((img) => resolveRef(img))
    .filter(Boolean);
  const resolvedPrimaryHero =
    resolveRef(content.brand.hero.heroImage) || resolvedHeroImages[0] || '';

  return {
    ...content,
    brand: {
      ...content.brand,
      hero: {
        ...content.brand.hero,
        heroImages:
          resolvedHeroImages.length > 0
            ? resolvedHeroImages
            : resolvedPrimaryHero
              ? [resolvedPrimaryHero]
              : [],
        heroImage: resolvedPrimaryHero,
      },
      sectionImages: {
        homeStoryImage: resolveRef(content.brand.sectionImages.homeStoryImage),
        homeAccommodationImage: resolveRef(
          content.brand.sectionImages.homeAccommodationImage
        ),
        homeExperiencesImage: resolveRef(
          content.brand.sectionImages.homeExperiencesImage
        ),
        homeContactImage: resolveRef(content.brand.sectionImages.homeContactImage),
        aboutStoryImage: resolveRef(content.brand.sectionImages.aboutStoryImage),
        aboutCoastlineImage: resolveRef(
          content.brand.sectionImages.aboutCoastlineImage
        ),
      },
    },
    floatingChannels: content.floatingChannels.map((ch) => ({
      ...ch,
      logoSrc: resolveRef(ch.logoSrc) || ch.logoSrc,
    })),
    accommodations: content.accommodations.map((acc) => {
      const resolvedPrimary = resolveRef(acc.photoUrl);
      const resolvedPhotos = Array.isArray(acc.photos)
        ? acc.photos.map((p) => resolveRef(p)).filter(Boolean)
        : [];
      return {
        ...acc,
        photoUrl: resolvedPrimary || resolvedPhotos[0] || null,
        photos: resolvedPhotos,
      };
    }),
    experiences: content.experiences.map((exp) => ({
      ...exp,
      image: resolveRef(exp.image),
    })),
    galleryItems: content.galleryItems.map((gal) => {
      const resolved = resolveRef(gal.image);
      return {
        ...gal,
        image: resolved || null,
      };
    }),
  };
}

/**
* Extracts all `data:image/...` strings from a SiteContent object into a media dictionary
* and replaces them with compact `firestore-media://{mediaId}` references so `site_content/main`
* never exceeds a few kilobytes regardless of how many Full-HD hero or gallery images are added.
*/
function dehydrateSiteContentMedia(content: SiteContent): {
  compactContent: SiteContent;
  extractedMedia: Record<string, string>;
} {
  const extractedMedia: Record<string, string> = {};

  const toPointer = (val: string | null | undefined): string => {
    if (!val || typeof val !== 'string') return '';
    const trimmed = val.trim();
    if (trimmed.startsWith('data:image/')) {
      const mediaId = computeFirestoreMediaId(trimmed);
      extractedMedia[mediaId] = trimmed;
      return `${FIRESTORE_MEDIA_PREFIX}${mediaId}`;
    }
    return trimmed;
  };

  const heroPointers = content.brand.hero.heroImages
    .map((img) => toPointer(img))
    .filter(Boolean);
  const primaryHeroPointer =
    heroPointers[0] || toPointer(content.brand.hero.heroImage) || '';

  const compactContent: SiteContent = {
    ...content,
    brand: {
      ...content.brand,
      hero: {
        ...content.brand.hero,
        heroImages: heroPointers,
        heroImage: primaryHeroPointer,
      },
      sectionImages: {
        homeStoryImage: toPointer(content.brand.sectionImages.homeStoryImage),
        homeAccommodationImage: toPointer(
          content.brand.sectionImages.homeAccommodationImage
        ),
        homeExperiencesImage: toPointer(
          content.brand.sectionImages.homeExperiencesImage
        ),
        homeContactImage: toPointer(content.brand.sectionImages.homeContactImage),
        aboutStoryImage: toPointer(content.brand.sectionImages.aboutStoryImage),
        aboutCoastlineImage: toPointer(
          content.brand.sectionImages.aboutCoastlineImage
        ),
      },
    },
    floatingChannels: content.floatingChannels.map((ch) => ({
      ...ch,
      logoSrc: toPointer(ch.logoSrc) || ch.logoSrc,
    })),
    accommodations: content.accommodations.map((acc) => {
      const ptr = toPointer(acc.photoUrl);
      const photoPtrs = Array.isArray(acc.photos)
        ? acc.photos.map((p) => toPointer(p)).filter(Boolean)
        : [];
      return {
        ...acc,
        photoUrl: ptr || photoPtrs[0] || null,
        photos: photoPtrs,
      };
    }),
    experiences: content.experiences.map((exp) => ({
      ...exp,
      image: toPointer(exp.image),
    })),
    galleryItems: content.galleryItems.map((gal) => {
      const ptr = toPointer(gal.image);
      return {
        ...gal,
        image: ptr || null,
      };
    }),
  };

  return { compactContent, extractedMedia };
}

export function VillaProvider({ children }: { children: React.ReactNode }) {
  useSmoothScroll();
  const router = useRouter();

  const [siteContent, setSiteContent] = useState<SiteContent>(() =>
    getDefaultSiteContent()
  );
  const [isFirestoreLoaded, setIsFirestoreLoaded] = useState(false);
  const [isSyncingFirestore, setIsSyncingFirestore] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [reservations, setReservations] = useState<ReservationRecord[]>([]);

  const savedRaw = useSyncExternalStore(
    subscribeStorage,
    getSavedSnapshot,
    () => EMPTY_SAVED_RAW
  );

  const savedIds = useMemo(() => parseSavedIds(savedRaw), [savedRaw]);

  const [inquiryAccommodation, setInquiryAccommodation] = useState<string | null>(null);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  const rawFirestoreContentRef = useRef<SiteContent | null>(null);
  const mediaMapRef = useRef<Record<string, string>>({});
  const uploadedMediaIdsRef = useRef<Set<string>>(new Set());
  const lastSnapshotSignatureRef = useRef<string | null>(null);

  const syncHydratedState = useCallback(() => {
    const base = rawFirestoreContentRef.current;
    if (!base) return;
    const compactSerialized = JSON.stringify(base);
    const mediaKeysSig = Object.keys(mediaMapRef.current).sort().join(',');
    const signature = `${compactSerialized}::${mediaKeysSig}`;
    if (signature === lastSnapshotSignatureRef.current) return;
    lastSnapshotSignatureRef.current = signature;

    const hydrated = hydrateSiteContentMedia(base, mediaMapRef.current);
    setSiteContent(hydrated);
    setLastSyncedAt(new Date().toLocaleTimeString());
    try {
      window.localStorage.setItem(STORAGE_CMS_CACHE_KEY, compactSerialized);
    } catch {
      // Ignore localStorage quota error
    }
  }, []);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  // Attach live Firestore onSnapshot listeners for site_media, site_content/main, and reservations
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const cached = window.localStorage.getItem(STORAGE_CMS_CACHE_KEY);
        if (cached) {
          const parsed = sanitizeSiteContent(JSON.parse(cached) as Partial<SiteContent>);
          rawFirestoreContentRef.current = parsed;
          const hydrated = hydrateSiteContentMedia(parsed, mediaMapRef.current);
          setSiteContent(hydrated);
        }
      } catch {
        // Ignore cache parse issues
      }

      try {
        const cachedRes = window.localStorage.getItem(STORAGE_RESERVATIONS_CACHE_KEY);
        if (cachedRes) {
          const rawList = JSON.parse(cachedRes);
          if (Array.isArray(rawList)) {
            const cleaned = rawList
              .map((item) => sanitizeReservationRecord(item))
              .filter((item): item is ReservationRecord => item !== null);
            setReservations(sortReservationsNewestFirst(cleaned));
          }
        }
      } catch {
        // Ignore reservation cache parse issues
      }
    });

    const onStorageSync = (e: StorageEvent) => {
      if (e.key === STORAGE_CMS_CACHE_KEY && e.newValue) {
        try {
          const parsed = sanitizeSiteContent(
            JSON.parse(e.newValue) as Partial<SiteContent>
          );
          rawFirestoreContentRef.current = parsed;
          syncHydratedState();
        } catch {
          // Ignore storage parse issues
        }
      }
      if (e.key === STORAGE_RESERVATIONS_CACHE_KEY && e.newValue) {
        try {
          const rawList = JSON.parse(e.newValue);
          if (Array.isArray(rawList)) {
            const cleaned = rawList
              .map((item) => sanitizeReservationRecord(item))
              .filter((item): item is ReservationRecord => item !== null);
            setReservations(sortReservationsNewestFirst(cleaned));
          }
        } catch {
          // Ignore storage parse issues
        }
      }
    };
    window.addEventListener('storage', onStorageSync);

    // 1. Listen to /site_media documents so high-resolution photos are always ready
    const mediaQuery = query(
      collection(db, SITE_MEDIA_PATH),
      where('adminAccessKey', '==', ADMIN_PASSWORD)
    );

    const unsubscribeMedia = onSnapshot(
      mediaQuery,
      (snapshot) => {
        const nextMedia: Record<string, string> = { ...mediaMapRef.current };
        snapshot.forEach((docSnap) => {
          const data = docSnap.data() as { id?: string; dataUrl?: string };
          if (typeof data?.dataUrl === 'string' && data.dataUrl.startsWith('data:image/')) {
            nextMedia[docSnap.id] = data.dataUrl;
            uploadedMediaIdsRef.current.add(docSnap.id);
          }
        });
        mediaMapRef.current = nextMedia;
        syncHydratedState();
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, SITE_MEDIA_PATH);
        } catch {
          // Logged by handleFirestoreError
        }
      }
    );

    // 2. Listen to /site_content/main
    const docRef = doc(db, SITE_CONTENT_PATH, SITE_CONTENT_DOC_ID);
    const fullPath = `${SITE_CONTENT_PATH}/${SITE_CONTENT_DOC_ID}`;

    const unsubscribeSiteContent = onSnapshot(
      docRef,
      (snapshot) => {
        setIsFirestoreLoaded(true);
        if (snapshot.exists()) {
          const rawData = snapshot.data() as Partial<SiteContent>;
          const sanitized = sanitizeSiteContent(rawData);
          rawFirestoreContentRef.current = sanitized;
          syncHydratedState();
        }
      },
      (error) => {
        setIsFirestoreLoaded(true);
        try {
          handleFirestoreError(error, OperationType.GET, fullPath);
        } catch {
          // Logged by handleFirestoreError; continue rendering defaults/cache gracefully
        }
      }
    );

    // 3. Listen to /reservations
    const reservationsQuery = query(
      collection(db, RESERVATIONS_PATH),
      where('adminKey', '==', ADMIN_PASSWORD)
    );

    const unsubscribeReservations = onSnapshot(
      reservationsQuery,
      (snapshot) => {
        const docs: ReservationRecord[] = [];
        snapshot.forEach((docSnap) => {
          const rec = sanitizeReservationRecord({
            ...(docSnap.data() as Partial<ReservationRecord>),
            id: docSnap.id,
          });
          if (rec) {
            docs.push(rec);
          }
        });
        const sorted = sortReservationsNewestFirst(docs);
        setReservations(sorted);
        try {
          window.localStorage.setItem(
            STORAGE_RESERVATIONS_CACHE_KEY,
            JSON.stringify(sorted)
          );
        } catch {
          // Ignore localStorage quota issue
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.LIST, RESERVATIONS_PATH);
        } catch {
          // Logged by handleFirestoreError; fall back to cached reservations gracefully
        }
      }
    );

    return () => {
      window.removeEventListener('storage', onStorageSync);
      unsubscribeMedia();
      unsubscribeSiteContent();
      unsubscribeReservations();
    };
  }, [syncHydratedState]);

  const saveSiteContent = useCallback(async (nextContent: SiteContent) => {
    const sanitized = sanitizeSiteContent(nextContent);

    // Separate large data:image/* strings into individual /site_media/{mediaId} documents
    // so site_content/main stays tiny (~15KB) and never hits the 1 MiB document size limit
    const { compactContent, extractedMedia } = dehydrateSiteContentMedia(sanitized);

    // Update local in-memory media dictionary and hydrated React state immediately
    mediaMapRef.current = {
      ...mediaMapRef.current,
      ...extractedMedia,
    };
    rawFirestoreContentRef.current = compactContent;
    const compactSerialized = JSON.stringify(compactContent);
    const mediaKeysSig = Object.keys(mediaMapRef.current).sort().join(',');
    lastSnapshotSignatureRef.current = `${compactSerialized}::${mediaKeysSig}`;
    const hydrated = hydrateSiteContentMedia(compactContent, mediaMapRef.current);
    setSiteContent(hydrated);
    setIsSyncingFirestore(true);

    try {
      window.localStorage.setItem(STORAGE_CMS_CACHE_KEY, compactSerialized);
    } catch {
      // Ignore localStorage quota error
    }

    // 1. Save each new image asset into its own /site_media/{mediaId} Firestore document
    const mediaEntries = Object.entries(extractedMedia);
    for (const [mediaId, dataUrl] of mediaEntries) {
      if (uploadedMediaIdsRef.current.has(mediaId)) {
        continue;
      }
      const mediaPath = `${SITE_MEDIA_PATH}/${mediaId}`;
      try {
        await setDoc(doc(db, SITE_MEDIA_PATH, mediaId), {
          id: mediaId,
          dataUrl,
          adminEmail: ADMIN_EMAIL,
          adminAccessKey: ADMIN_PASSWORD,
          updatedAt: serverTimestamp(),
        });
        uploadedMediaIdsRef.current.add(mediaId);
      } catch (error) {
        setIsSyncingFirestore(false);
        handleFirestoreError(error, OperationType.WRITE, mediaPath);
      }
    }

    // 2. Save the lightweight site_content/main document referencing the media IDs
    const payload = {
      brand: compactContent.brand,
      contact: compactContent.contact,
      crossSectionItems: compactContent.crossSectionItems,
      floatingChannels: compactContent.floatingChannels,
      accommodations: compactContent.accommodations,
      facilities: compactContent.facilities,
      experiences: compactContent.experiences,
      galleryItems: compactContent.galleryItems,
      adminEmail: ADMIN_EMAIL,
      adminAccessKey: ADMIN_PASSWORD,
      updatedAt: serverTimestamp(),
    };

    const fullPath = `${SITE_CONTENT_PATH}/${SITE_CONTENT_DOC_ID}`;

    try {
      await setDoc(doc(db, SITE_CONTENT_PATH, SITE_CONTENT_DOC_ID), payload);
      setLastSyncedAt(new Date().toLocaleTimeString());
    } catch (error) {
      setIsSyncingFirestore(false);
      handleFirestoreError(error, OperationType.WRITE, fullPath);
    }

    setIsSyncingFirestore(false);
  }, []);

  const resetSiteContentToDefaults = useCallback(async () => {
    const defaults = getDefaultSiteContent();
    await saveSiteContent(defaults);
  }, [saveSiteContent]);

  const submitReservation = useCallback(
    async (
      input: BookingInquiryInput,
      nights: number
    ): Promise<ReservationRecord> => {
      const matchedRoom =
        siteContent.accommodations.find(
          (room) =>
            room.id === input.accommodationId ||
            room.name === input.accommodationName ||
            room.slug === input.accommodationId
        ) ?? null;

      const reservationId = `res_${Date.now()}_${Math.random()
        .toString(36)
        .slice(2, 7)}`;
      const createdAtIso = new Date().toISOString();

      const record: ReservationRecord = {
        id: reservationId,
        fullName: input.fullName.trim().slice(0, 120),
        email: input.email.trim().slice(0, 120),
        contactNumber: input.contactNumber.trim().slice(0, 40),
        checkIn: input.checkIn.trim().slice(0, 10),
        checkOut: input.checkOut.trim().slice(0, 10),
        nights: Math.max(1, Math.min(365, Math.round(nights || 1))),
        guests: Math.max(1, Math.min(20, Math.round(Number(input.guests) || 2))),
        accommodationId: matchedRoom
          ? matchedRoom.id.slice(0, 128)
          : (input.accommodationId || 'general').slice(0, 128),
        accommodationName: matchedRoom
          ? matchedRoom.name.slice(0, 160)
          : (input.accommodationName?.trim() || 'General Availability Enquiry').slice(
              0,
              160
            ),
        nightlyPrice: matchedRoom
          ? (matchedRoom.nightlyPrice || 'Rate on enquiry').slice(0, 80)
          : (input.nightlyPrice?.trim() || 'Rate on enquiry').slice(0, 80),
        specialRequests: input.specialRequests.trim().slice(0, 1500),
        status: 'pending',
        adminNotes: '',
        adminKey: ADMIN_PASSWORD,
        createdAtIso,
      };

      setReservations((prev) => {
        const next = sortReservationsNewestFirst([
          record,
          ...prev.filter((r) => r.id !== record.id),
        ]);
        try {
          window.localStorage.setItem(
            STORAGE_RESERVATIONS_CACHE_KEY,
            JSON.stringify(next)
          );
        } catch {
          // Ignore storage quota issues
        }
        return next;
      });

      const docPath = `${RESERVATIONS_PATH}/${reservationId}`;
      const writePromise = setDoc(doc(db, RESERVATIONS_PATH, reservationId), {
        ...record,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      }).catch((error) => {
        handleFirestoreError(error, OperationType.CREATE, docPath);
      });

      await Promise.race([
        writePromise,
        new Promise<void>((resolve) => window.setTimeout(resolve, 350)),
      ]);

      return record;
    },
    [siteContent.accommodations]
  );

  const updateReservation = useCallback(
    async (
      id: string,
      patch: { status?: ReservationStatus; adminNotes?: string }
    ) => {
      setReservations((prev) => {
        const next = prev.map((item) =>
          item.id === id
            ? {
                ...item,
                ...(patch.status ? { status: patch.status } : {}),
                ...(typeof patch.adminNotes === 'string'
                  ? { adminNotes: patch.adminNotes.slice(0, 1000) }
                  : {}),
              }
            : item
        );
        try {
          window.localStorage.setItem(
            STORAGE_RESERVATIONS_CACHE_KEY,
            JSON.stringify(next)
          );
        } catch {
          // Ignore storage quota issues
        }
        return next;
      });

      const current = reservations.find((r) => r.id === id);
      const nextStatus: ReservationStatus =
        patch.status ?? current?.status ?? 'pending';
      const nextNotes =
        typeof patch.adminNotes === 'string'
          ? patch.adminNotes.slice(0, 1000)
          : current?.adminNotes ?? '';

      const docPath = `${RESERVATIONS_PATH}/${id}`;
      try {
        await updateDoc(doc(db, RESERVATIONS_PATH, id), {
          status: nextStatus,
          adminNotes: nextNotes,
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, docPath);
      }
    },
    [reservations]
  );

  const deleteReservation = useCallback(async (id: string) => {
    setReservations((prev) => {
      const next = prev.filter((item) => item.id !== id);
      try {
        window.localStorage.setItem(
          STORAGE_RESERVATIONS_CACHE_KEY,
          JSON.stringify(next)
        );
      } catch {
        // Ignore storage quota issues
      }
      return next;
    });

    const docPath = `${RESERVATIONS_PATH}/${id}`;
    try {
      await deleteDoc(doc(db, RESERVATIONS_PATH, id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
  }, []);

  const isSaved = useCallback((id: string) => savedIds.includes(id), [savedIds]);

  const toggleSaved = useCallback(
    (id: string) => {
      try {
        const current = parseSavedIds(getSavedSnapshot());
        const validIds = new Set([
          ...siteContent.accommodations.map((a) => a.id),
          ...siteContent.experiences.map((e) => e.id),
        ]);
        if (!validIds.has(id)) return;
        const next = current.includes(id)
          ? current.filter((item) => item !== id)
          : [...current, id];
        window.localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(next));
        window.dispatchEvent(new Event(STORE_EVENT));
      } catch {
        // Ignore storage write issues
      }
    },
    [siteContent.accommodations, siteContent.experiences]
  );

  const openInquiryModal = useCallback(
    (accommodationName?: string | null) => {
      const nextRoom = accommodationName ?? null;
      setInquiryAccommodation(nextRoom);
      if (nextRoom) {
        router.push(`/booking?room=${encodeURIComponent(nextRoom)}`);
      } else {
        router.push('/booking');
      }
    },
    [router]
  );

  const closeInquiryModal = useCallback(() => {
    router.push('/');
  }, [router]);

  const openLegalModal = useCallback(
    (docType: 'terms' | 'privacy') => {
      router.push(docType === 'terms' ? '/terms' : '/privacy');
    },
    [router]
  );

  const closeLegalModal = useCallback(() => {
    router.push('/');
  }, [router]);

  const contextValue = useMemo<VillaContextValue>(
    () => ({
      siteContent,
      isFirestoreLoaded,
      saveSiteContent,
      resetSiteContentToDefaults,
      isSyncingFirestore,
      lastSyncedAt,
      reservations,
      submitReservation,
      updateReservation,
      deleteReservation,
      savedIds,
      isSaved,
      toggleSaved,
      inquiryAccommodation,
      openInquiryModal,
      closeInquiryModal,
      openLegalModal,
      closeLegalModal,
    }),
    [
      siteContent,
      isFirestoreLoaded,
      saveSiteContent,
      resetSiteContentToDefaults,
      isSyncingFirestore,
      lastSyncedAt,
      reservations,
      submitReservation,
      updateReservation,
      deleteReservation,
      savedIds,
      isSaved,
      toggleSaved,
      inquiryAccommodation,
      openInquiryModal,
      closeInquiryModal,
      openLegalModal,
      closeLegalModal,
    ]
  );

  return (
    <VillaContext.Provider value={contextValue}>
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      {children}
      <FloatingBookingSpeedDial />
    </VillaContext.Provider>
  );
}

export function useVilla() {
  const ctx = useContext(VillaContext);
  if (!ctx) {
    throw new Error('useVilla must be used within VillaProvider');
  }
  return ctx;
}
