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
import {
  doc,
  onSnapshot,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { ContactCallbackModal } from '@/components/ContactCallbackModal';
import { LegalModal } from '@/components/LegalModal';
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

interface VillaContextValue {
  siteContent: SiteContent;
  saveSiteContent: (nextContent: SiteContent) => Promise<void>;
  resetSiteContentToDefaults: () => Promise<void>;
  isSyncingFirestore: boolean;
  lastSyncedAt: string | null;
  savedIds: string[];
  isSaved: (id: string) => boolean;
  toggleSaved: (id: string) => void;
  openInquiryModal: (accommodationName?: string | null) => void;
  closeInquiryModal: () => void;
  openLegalModal: (doc: 'terms' | 'privacy') => void;
  closeLegalModal: () => void;
}

const VillaContext = createContext<VillaContextValue | null>(null);

const STORAGE_SAVED_KEY = 'talalla_shortlist_v1';
const STORAGE_CMS_CACHE_KEY = 'talalla_cms_cache_v1';
const STORAGE_CMS_LOCAL_TS_KEY = 'talalla_cms_local_ts_v1';
const STORE_EVENT = 'talalla-shortlist-update';
const EMPTY_SAVED_RAW = '[]';
const SITE_CONTENT_PATH = 'site_content';
const SITE_CONTENT_DOC_ID = 'main';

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

export function VillaProvider({ children }: { children: React.ReactNode }) {
  useSmoothScroll();

  const [siteContent, setSiteContent] = useState<SiteContent>(() =>
    getDefaultSiteContent()
  );
  const [isSyncingFirestore, setIsSyncingFirestore] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const savedRaw = useSyncExternalStore(
    subscribeStorage,
    getSavedSnapshot,
    () => EMPTY_SAVED_RAW
  );

  const savedIds = useMemo(() => parseSavedIds(savedRaw), [savedRaw]);

  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryAccommodation, setInquiryAccommodation] = useState<string | null>(null);
  const [legalDoc, setLegalDoc] = useState<'terms' | 'privacy' | null>(null);
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);
  const lastSnapshotJsonRef = useRef<string | null>(null);

  useEffect(() => {
    const onQuotaExceeded = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  // Attach live Firestore onSnapshot listener and cross-tab storage sync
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
    };
    window.addEventListener('storage', onStorageSync);

    const docRef = doc(db, SITE_CONTENT_PATH, SITE_CONTENT_DOC_ID);
    const fullPath = `${SITE_CONTENT_PATH}/${SITE_CONTENT_DOC_ID}`;

    const unsubscribe = onSnapshot(
      docRef,
      (snapshot) => {
        if (snapshot.exists()) {
          if (snapshot.metadata.hasPendingWrites) {
            return;
          }
          const rawData = snapshot.data() as Partial<SiteContent> & {
            updatedAt?: { toMillis?: () => number };
          };
          const serverMillis =
            typeof rawData?.updatedAt?.toMillis === 'function'
              ? rawData.updatedAt.toMillis()
              : 0;
          let localMillis = 0;
          try {
            localMillis = Number(
              window.localStorage.getItem(STORAGE_CMS_LOCAL_TS_KEY) || '0'
            );
          } catch {
            localMillis = 0;
          }
          // If local admin changes are newer than the server snapshot (e.g. while daily write quota is exhausted), preserve newer local state
          if (localMillis > 0 && serverMillis > 0 && localMillis > serverMillis + 2000) {
            return;
          }
          const sanitized = sanitizeSiteContent(rawData);
          const serialized = JSON.stringify(sanitized);
          if (serialized === lastSnapshotJsonRef.current) {
            return;
          }
          lastSnapshotJsonRef.current = serialized;
          setSiteContent(sanitized);
          setLastSyncedAt(new Date().toLocaleTimeString());
          try {
            window.localStorage.setItem(STORAGE_CMS_CACHE_KEY, serialized);
          } catch {
            // Ignore localStorage quota issue
          }
        }
      },
      (error) => {
        try {
          handleFirestoreError(error, OperationType.GET, fullPath);
        } catch {
          // Logged by handleFirestoreError; continue rendering defaults/cache gracefully
        }
      }
    );

    return () => {
      window.removeEventListener('storage', onStorageSync);
      unsubscribe();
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
      window.localStorage.setItem(STORAGE_CMS_LOCAL_TS_KEY, String(Date.now()));
    } catch {
      // Ignore storage error
    }

    // Deduplicate hero.heroImage in Firestore payload when heroImages[0] is already stored
    const compactBrand = {
      ...sanitized.brand,
      hero: {
        ...sanitized.brand.hero,
        heroImage:
          sanitized.brand.hero.heroImages.length > 0 &&
          sanitized.brand.hero.heroImages[0]?.startsWith('data:image/')
            ? '/images/srilanka/coastal-hero.jpg'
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

  const openInquiryModal = useCallback((accommodationName?: string | null) => {
    setInquiryAccommodation(accommodationName ?? null);
    setInquiryOpen(true);
  }, []);

  const closeInquiryModal = useCallback(() => {
    setInquiryOpen(false);
  }, []);

  const openLegalModal = useCallback((docType: 'terms' | 'privacy') => {
    setLegalDoc(docType);
  }, []);

  const closeLegalModal = useCallback(() => {
    setLegalDoc(null);
  }, []);

  const contextValue = useMemo<VillaContextValue>(
    () => ({
      siteContent,
      saveSiteContent,
      resetSiteContentToDefaults,
      isSyncingFirestore,
      lastSyncedAt,
      savedIds,
      isSaved,
      toggleSaved,
      openInquiryModal,
      closeInquiryModal,
      openLegalModal,
      closeLegalModal,
    }),
    [
      siteContent,
      saveSiteContent,
      resetSiteContentToDefaults,
      isSyncingFirestore,
      lastSyncedAt,
      savedIds,
      isSaved,
      toggleSaved,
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
      {inquiryOpen && (
        <ContactCallbackModal
          isOpen={inquiryOpen}
          accommodationName={inquiryAccommodation}
          onClose={closeInquiryModal}
        />
      )}
      {legalDoc && <LegalModal doc={legalDoc} onClose={closeLegalModal} />}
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
