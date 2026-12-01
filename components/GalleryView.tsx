'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { X, Expand } from 'lucide-react';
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

export function GalleryView() {
  const { siteContent } = useVilla();
  const GALLERY_ITEMS = siteContent.galleryItems;
  const PROPERTY_BRAND = siteContent.brand;
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('All');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);

  const visibleItems = filterGalleryItems(GALLERY_ITEMS, activeCategory);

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
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.06,
            ease: GSAP_EASE.editorial,
          }
        );
      }
    }, grid);
    return () => ctx.revert();
  }, [activeCategory]);

  useEffect(() => {
    if (!lightboxItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxItem(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxItem]);

  return (
    <div className="min-h-screen bg-[#FFFEFA] text-[#14332A] flex flex-col">
      <Navbar variant="solid" />

      <main className="flex-1">
        {/* Header */}
        <section
          ref={headerRef}
          className="max-w-[1220px] mx-auto px-6 pt-14 pb-10 md:pt-20 md:pb-12"
        >
          <div className="max-w-[740px]">
            <p
              data-gsap="hero-item"
              className="text-[13px] font-semibold text-[#178563] tracking-[0.05em] mb-2"
            >
              Gallery
            </p>
            <h1
              data-gsap="hero-item"
              className="font-display font-semibold text-[34px] sm:text-[42px] md:text-[46px] leading-[1.14] tracking-[-0.02em] text-[#14332A] text-balance"
            >
              {PROPERTY_BRAND.gallerySection.heading}
            </h1>
            <p
              data-gsap="hero-item"
              className="text-[15px] md:text-[16px] text-[#415F55] leading-[1.75] mt-4"
            >
              {PROPERTY_BRAND.gallerySection.description}
            </p>
          </div>

          {/* Category Filter Bar */}
          <div
            role="tablist"
            aria-label="Gallery categories"
            className="mt-8 flex flex-wrap items-center gap-2"
          >
            {GALLERY_CATEGORIES.map((category) => {
              const selected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveCategory(category)}
                  className={`text-[13px] sm:text-[14px] font-medium px-4 py-2 rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-[#178563] text-white border-[#178563] shadow-[0_3px_10px_rgba(23,133,99,0.22)]'
                      : 'bg-white text-[#415F55] border-[#D5EAE0] hover:border-[#178563] hover:text-[#14332A]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </section>

        {/* Gallery Grid */}
        <section className="w-full bg-[#EDF6F2] border-y border-[#D5EAE0] py-16 md:py-24 px-6">
          <div className="max-w-[1220px] mx-auto">
            <div ref={gridRef} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
              {visibleItems.map((item) => (
                <article
                  key={item.id}
                  data-gallery-card
                  className="group bg-white border border-[#D5EAE0] rounded-xl overflow-hidden flex flex-col shadow-[0_2px_10px_rgba(20,51,42,0.05)] hover:border-[#178563]/50 transition-colors"
                >
                  <div className="relative aspect-[3/2] w-full overflow-hidden bg-[#EDF6F2] border-b border-[#D5EAE0]">
                    {item.image ? (
                      <button
                        type="button"
                        onClick={() => setLightboxItem(item)}
                        aria-label={`Inspect ${item.title}`}
                        className="block w-full h-full relative text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#178563]"
                      >
                        <Image
                          src={item.image}
                          alt={item.alt}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                          className="object-cover brightness-[1.1] saturate-[1.24] contrast-[1.04] transition-all duration-500 ease-out group-hover:scale-[1.03] group-hover:brightness-[1.14] group-hover:saturate-[1.3]"
                        />
                        <span className="absolute top-3.5 right-3.5 w-9 h-9 rounded-lg bg-white/95 border border-[#D5EAE0] text-[#14332A] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-sm">
                          <Expand className="w-4 h-4" />
                        </span>
                      </button>
                    ) : (
                      <PropertyPhotoPlaceholder
                        label={item.title}
                        replaceHint={item.replacePathHint}
                        compact
                      />
                    )}
                  </div>

                  <div className="p-5 flex flex-col gap-1">
                    <p className="text-[12px] font-semibold text-[#178563]">
                      {item.category}
                    </p>
                    <h2 className="font-display font-semibold text-[18px] text-[#14332A] leading-snug">
                      {item.title}
                    </h2>
                    <p className="text-[13px] text-[#415F55] leading-relaxed mt-0.5">
                      {item.caption}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* Lightbox Modal for Photographs */}
      <AnimatePresence>
        {lightboxItem && lightboxItem.image && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={lightboxItem.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxItem(null)}
            className="fixed inset-0 z-50 bg-[#0E2E26]/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-[920px] bg-white border border-[#D5EAE0] rounded-2xl overflow-hidden shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                aria-label="Close photograph lightbox"
                className="absolute top-4 right-4 z-20 w-10 h-10 rounded-lg bg-white/95 border border-[#D5EAE0] text-[#14332A] hover:bg-[#EDF6F2] inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="relative w-full aspect-[16/10] bg-[#EDF6F2]">
                <Image
                  src={lightboxItem.image}
                  alt={lightboxItem.alt}
                  fill
                  sizes="920px"
                  className="object-cover brightness-[1.1] saturate-[1.24] contrast-[1.04]"
                />
              </div>
              <div className="px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-[12px] font-semibold text-[#178563]">
                    {lightboxItem.category}
                  </p>
                  <p className="font-display font-semibold text-[20px] text-[#14332A] mt-0.5">
                    {lightboxItem.title}
                  </p>
                </div>
                <p className="text-[13px] text-[#415F55] max-w-[420px]">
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
