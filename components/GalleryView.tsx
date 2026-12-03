'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import Image from 'next/image';
import {
  X,
  Expand,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  GALLERY_CATEGORIES,
  GalleryCategory,
  GalleryItem,
  filterGalleryItems,
} from '@/lib/propertyConfig';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { PropertyPhotoPlaceholder } from '@/components/PropertyPhotoPlaceholder';
import { useVilla } from '@/components/VillaProvider';
import { getGsap, GSAP_EASE, useGsapReveal } from '@/lib/gsap';
import { isValidCmsImageSrc } from '@/lib/imageUpload';

const MASONRY_ASPECTS = [
  'aspect-[4/3]',
  'aspect-[4/5]',
  'aspect-[16/10]',
  'aspect-[3/4]',
  'aspect-[4/3]',
  'aspect-[16/11]',
];

export function GalleryView() {
  const { siteContent } = useVilla();
  const GALLERY_ITEMS = siteContent.galleryItems;
  const PROPERTY_BRAND = siteContent.brand;

  const [selectedCategory, setSelectedCategory] = useState<GalleryCategory>('All');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);

  const headerRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);

  const visibleItems = useMemo(
    () => filterGalleryItems(GALLERY_ITEMS, selectedCategory),
    [GALLERY_ITEMS, selectedCategory]
  );

  // Items that have an actual uploaded Firestore image for lightbox cycling
  const lightboxEligibleItems = useMemo(
    () => visibleItems.filter((item) => isValidCmsImageSrc(item.image)),
    [visibleItems]
  );

  useGsapReveal(headerRef, GALLERY_ITEMS.length);

  useEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const { gsap } = getGsap();
    const ctx = gsap.context(() => {
      const cards = grid.querySelectorAll<HTMLElement>('[data-gallery-card]');
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.05,
            ease: GSAP_EASE.editorial,
          }
        );
      }
    }, grid);
    return () => ctx.revert();
  }, [visibleItems.length, selectedCategory]);

  useEffect(() => {
    if (!lightboxItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxItem(null);
        setIsZoomed(false);
      } else if (e.key === 'ArrowRight' && lightboxEligibleItems.length > 1) {
        const idx = lightboxEligibleItems.findIndex((i) => i.id === lightboxItem.id);
        const next = lightboxEligibleItems[(idx + 1) % lightboxEligibleItems.length];
        if (next) {
          setLightboxItem(next);
          setIsZoomed(false);
        }
      } else if (e.key === 'ArrowLeft' && lightboxEligibleItems.length > 1) {
        const idx = lightboxEligibleItems.findIndex((i) => i.id === lightboxItem.id);
        const prev =
          lightboxEligibleItems[
            (idx - 1 + lightboxEligibleItems.length) % lightboxEligibleItems.length
          ];
        if (prev) {
          setLightboxItem(prev);
          setIsZoomed(false);
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxItem, lightboxEligibleItems]);

  const navigateLightbox = (dir: -1 | 1) => {
    if (!lightboxItem || lightboxEligibleItems.length <= 1) return;
    const idx = lightboxEligibleItems.findIndex((i) => i.id === lightboxItem.id);
    const nextIdx =
      (idx + dir + lightboxEligibleItems.length) % lightboxEligibleItems.length;
    setLightboxItem(lightboxEligibleItems[nextIdx]);
    setIsZoomed(false);
  };

  return (
    <div className="min-h-screen bg-[#F7F3EA] text-[#30312C] flex flex-col">
      <Navbar variant="solid" />

      <main className="flex-1">
        {/* Editorial Header & Category Filter Bar */}
        <section
          ref={headerRef}
          className="max-w-[1260px] mx-auto px-6 pt-14 pb-10 md:pt-20 md:pb-12"
        >
          <div className="max-w-[760px]">
            <p
              data-gsap="hero-item"
              className="text-[11px] font-semibold text-[#D0A878] tracking-[0.22em] uppercase mb-2.5"
            >
              Visual Sanctuary · Curated Portfolio
            </p>
            <h1
              data-gsap="hero-item"
              className="font-display font-semibold text-[40px] sm:text-[50px] md:text-[56px] leading-[1.08] tracking-[-0.015em] text-[#183D35] text-balance"
            >
              {PROPERTY_BRAND.gallerySection.heading}
            </h1>
            <p
              data-gsap="hero-item"
              className="text-[15px] md:text-[17px] text-[#30312C]/80 leading-[1.78] mt-4"
            >
              {PROPERTY_BRAND.gallerySection.description}
            </p>
          </div>

          {/* Category Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter gallery by category"
            className="mt-10 flex flex-wrap items-center gap-2.5"
          >
            {GALLERY_CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              const count =
                category === 'All'
                  ? GALLERY_ITEMS.length
                  : GALLERY_ITEMS.filter((item) => item.category === category).length;

              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2.5 rounded-lg text-[12px] font-semibold tracking-[0.08em] uppercase transition-all cursor-pointer inline-flex items-center gap-2 ${
                    isActive
                      ? 'bg-[#183D35] text-[#F7F3EA] shadow-[0_4px_14px_rgba(24,61,53,0.2)]'
                      : 'bg-white border border-[#D0A878]/40 text-[#30312C] hover:border-[#183D35] hover:text-[#183D35]'
                  }`}
                >
                  <span>{category}</span>
                  <span
                    className={`text-[11px] tabular-nums ${
                      isActive ? 'text-[#D0A878]' : 'text-[#30312C]/55'
                    }`}
                  >
                    ({count})
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Responsive Masonry Gallery Layout */}
        <section className="w-full bg-white border-t border-[#D0A878]/25 py-16 md:py-24 px-6">
          <div className="max-w-[1260px] mx-auto">
            {visibleItems.length === 0 ? (
              <div className="bg-[#F7F3EA] border border-[#D0A878]/35 rounded-2xl p-12 text-center">
                <p className="font-display text-[24px] font-semibold text-[#183D35]">
                  No photographs in this category yet
                </p>
                <p className="text-[14px] text-[#30312C]/75 mt-2">
                  Select another category above to explore more views of {PROPERTY_BRAND.name}.
                </p>
              </div>
            ) : (
              <div
                ref={gridRef}
                className="columns-1 sm:columns-2 lg:columns-3 gap-7 space-y-7"
              >
                {visibleItems.map((item, idx) => {
                  const aspectClass =
                    MASONRY_ASPECTS[idx % MASONRY_ASPECTS.length] || 'aspect-[4/3]';
                  const hasValidImage = isValidCmsImageSrc(item.image);

                  return (
                    <article
                      key={item.id}
                      data-gallery-card
                      className="break-inside-avoid group bg-[#F7F3EA] border border-[#D0A878]/35 rounded-2xl overflow-hidden flex flex-col shadow-[0_8px_28px_rgba(24,61,53,0.06)] hover:border-[#183D35]/60 transition-all duration-300"
                    >
                      <div
                        className={`relative ${aspectClass} w-full overflow-hidden bg-[#183D35] border-b border-[#D0A878]/25 resort-photo-frame`}
                      >
                        {hasValidImage ? (
                          <button
                            type="button"
                            onClick={() => {
                              setLightboxItem(item);
                              setIsZoomed(false);
                            }}
                            aria-label={`Inspect ${item.title}`}
                            className="block w-full h-full relative text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D0A878]"
                          >
                            <Image
                              src={item.image!}
                              alt={item.alt}
                              fill
                              loading="lazy"
                              referrerPolicy="no-referrer"
                              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                              className="object-cover resort-photo-vivid transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                            />
                            <span className="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-lg bg-[#183D35]/85 border border-[#D0A878]/45 text-[#F7F3EA] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
                              <Expand className="w-4 h-4" />
                            </span>
                          </button>
                        ) : (
                          <PropertyPhotoPlaceholder
                            label={item.title}
                            compact
                          />
                        )}
                      </div>

                      <div className="p-6 flex flex-col gap-1.5">
                        <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#D0A878]">
                          {item.category}
                        </p>
                        <h2 className="font-display font-semibold text-[22px] text-[#183D35] leading-snug">
                          {item.title}
                        </h2>
                        <p className="text-[13px] text-[#30312C]/80 leading-relaxed mt-0.5">
                          {item.caption}
                        </p>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      </main>

      <Footer />

      {/* Full-Screen Lightbox Modal with Image Zoom & Prev/Next Controls */}
      <AnimatePresence>
        {lightboxItem && isValidCmsImageSrc(lightboxItem.image) && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={lightboxItem.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setLightboxItem(null);
              setIsZoomed(false);
            }}
            className="fixed inset-0 z-50 bg-[#183D35]/92 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[1000px] bg-[#F7F3EA] border border-[#D0A878]/45 rounded-2xl overflow-hidden shadow-2xl"
            >
              {/* Top Right Zoom & Close Controls */}
              <div className="absolute top-4 right-4 z-20 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setIsZoomed((z) => !z)}
                  aria-label={isZoomed ? 'Zoom out photograph' : 'Zoom in photograph'}
                  className="w-10 h-10 rounded-lg bg-[#183D35]/85 border border-[#D0A878]/45 text-[#F7F3EA] hover:bg-[#183D35] inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  {isZoomed ? <ZoomOut className="w-5 h-5" /> : <ZoomIn className="w-5 h-5" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLightboxItem(null);
                    setIsZoomed(false);
                  }}
                  aria-label="Close photograph lightbox"
                  className="w-10 h-10 rounded-lg bg-[#183D35]/85 border border-[#D0A878]/45 text-[#F7F3EA] hover:bg-[#183D35] inline-flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Prev / Next Controls */}
              {lightboxEligibleItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => navigateLightbox(-1)}
                    aria-label="Previous gallery photograph"
                    className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#183D35]/85 border border-[#D0A878]/45 text-[#F7F3EA] hover:bg-[#183D35] inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateLightbox(1)}
                    aria-label="Next gallery photograph"
                    className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#183D35]/85 border border-[#D0A878]/45 text-[#F7F3EA] hover:bg-[#183D35] inline-flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}

              <div className="relative w-full aspect-[16/10] bg-[#183D35] overflow-hidden resort-photo-frame">
                <Image
                  src={lightboxItem.image}
                  alt={lightboxItem.alt}
                  fill
                  referrerPolicy="no-referrer"
                  sizes="1000px"
                  onClick={() => setIsZoomed((z) => !z)}
                  className={`object-cover resort-photo-vivid transition-transform duration-500 ${
                    isZoomed ? 'scale-150 cursor-zoom-out' : 'scale-100 cursor-zoom-in'
                  }`}
                />
              </div>

              <div className="px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-[#F7F3EA]">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.18em] uppercase text-[#D0A878]">
                    {lightboxItem.category}
                  </p>
                  <p className="font-display font-semibold text-[22px] text-[#183D35] mt-0.5">
                    {lightboxItem.title}
                  </p>
                </div>
                <p className="text-[13px] text-[#30312C]/80 max-w-[440px]">
                  {lightboxItem.caption}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
