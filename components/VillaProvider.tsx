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
  const lastSnapshotJsonRef = useRef<string | null>(null);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  // Attach live Firestore onSnapshot listener for site_content/main and reservations
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const cached = window.localStorage.getItem(STORAGE_CMS_CACHE_KEY);
        if (cached) {
          const parsed = sanitizeSiteContent(JSON.parse(cached) as Partial<SiteContent>);
          const serialized = JSON.stringify(parsed);
          lastSnapshotJsonRef.current = serialized;
          setSiteContent(parsed);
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
          const serialized = JSON.stringify(parsed);
          if (serialized !== lastSnapshotJsonRef.current) {
            lastSnapshotJsonRef.current = serialized;
            setSiteContent(parsed);
            setLastSyncedAt(new Date().toLocaleTimeString());
          }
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

    const docRef = doc(db, SITE_CONTENT_PATH, SITE_CONTENT_DOC_ID);
    const fullPath = `${SITE_CONTENT_PATH}/${SITE_CONTENT_DOC_ID}`;

    const unsubscribeSiteContent = onSnapshot(
      docRef,
      (snapshot) => {
        setIsFirestoreLoaded(true);
        if (snapshot.exists()) {
          const rawData = snapshot.data() as Partial<SiteContent>;
          const sanitized = sanitizeSiteContent(rawData);
          const serialized = JSON.stringify(sanitized);
          if (serialized !== lastSnapshotJsonRef.current) {
            lastSnapshotJsonRef.current = serialized;
            setSiteContent(sanitized);
            setLastSyncedAt(new Date().toLocaleTimeString());
            try {
              window.localStorage.setItem(STORAGE_CMS_CACHE_KEY, serialized);
            } catch {
              // Ignore localStorage quota issue
            }
          }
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
      unsubscribeSiteContent();
      unsubscribeReservations();
    };
  }, []);

  const saveSiteContent = useCallback(async (nextContent: SiteContent) => {
    const sanitized = sanitizeSiteContent(nextContent);
    const serialized = JSON.stringify(sanitized);
    lastSnapshotJsonRef.current = serialized;
    setSiteContent(sanitized);
    setIsSyncingFirestore(true);

    try {
      window.localStorage.setItem(STORAGE_CMS_CACHE_KEY, serialized);
    } catch {
      // Ignore storage error
    }

    const compactBrand = {
      ...sanitized.brand,
      hero: {
        ...sanitized.brand.hero,
        heroImage:
          sanitized.brand.hero.heroImages.length > 0 &&
          sanitized.brand.hero.heroImages[0]?.startsWith('data:image/')
            ? ''
            : sanitized.brand.hero.heroImage,
      },
    };

    const payload = {
      brand: compactBrand,
      contact: sanitized.contact,
      crossSectionItems: sanitized.crossSectionItems,
      floatingChannels: sanitized.floatingChannels,
      accommodations: sanitized.accommodations,
      facilities: sanitized.facilities,
      experiences: sanitized.experiences,
      galleryItems: sanitized.galleryItems,
      adminEmail: ADMIN_EMAIL,
      adminAccessKey: ADMIN_PASSWORD,
      updatedAt: serverTimestamp(),
    };

    const fullPath = `${SITE_CONTENT_PATH}/${SITE_CONTENT_DOC_ID}`;

    try {
      await Promise.race([
        setDoc(doc(db, SITE_CONTENT_PATH, SITE_CONTENT_DOC_ID), payload),
        new Promise<never>((_, reject) =>
          window.setTimeout(
            () =>
              reject(
                new Error(
                  'Quota exceeded. Free daily write units per project (free tier database) limit reached for today.'
                )
              ),
            6500
          )
        ),
      ]);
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

      // Optimistically update local reservations state and localStorage cache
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
      try {
        await setDoc(doc(db, RESERVATIONS_PATH, reservationId), {
          ...record,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, docPath);
      }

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
