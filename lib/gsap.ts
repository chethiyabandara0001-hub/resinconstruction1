'use client';

import { useEffect, RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

let isRegistered = false;
let activeLenis: Lenis | null = null;
let refreshTimerId: number | null = null;

export function getGsap() {
  if (typeof window !== 'undefined' && !isRegistered) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({
      ignoreMobileResize: true,
      limitCallbacks: true,
    });
    isRegistered = true;
  }
  return { gsap, ScrollTrigger };
}

function scheduleScrollTriggerRefresh() {
  if (typeof window === 'undefined') return;
  if (refreshTimerId !== null) {
    window.clearTimeout(refreshTimerId);
  }
  refreshTimerId = window.setTimeout(() => {
    refreshTimerId = null;
    const { ScrollTrigger: ST } = getGsap();
    ST.refresh();
  }, 160);
}

export function getActiveLenis(): Lenis | null {
  return activeLenis;
}

export function smoothScrollTo(target: string | HTMLElement, offset = 0) {
  if (typeof window === 'undefined') return;
  if (activeLenis) {
    activeLenis.scrollTo(target, {
      offset,
      duration: 1.5,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });
    return;
  }
  const el =
    typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
  if (el) {
    el.scrollIntoView({ behavior: 'smooth' });
  }
}

export const GSAP_EASE = {
  editorial: 'power3.out',
  luxury: 'power3.out',
  hairline: 'power2.inOut',
  smooth: 'power2.out',
} as const;

/**
 * Ultra-smooth, silky Lenis inertial scrolling synchronized with GSAP ScrollTrigger.
 * Uses Lenis native autoRaf for exact high-precision frame timing and deep inertial glide.
 */
export function useSmoothScroll() {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const { ScrollTrigger: ST } = getGsap();

    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.065,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      syncTouch: true,
      touchMultiplier: 1.4,
      infinite: false,
    });

    activeLenis = lenis;
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;

    lenis.on('scroll', ST.update);

    const handleAnchorClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const hash = anchor.getAttribute('href');
      if (!hash || hash === '#') return;
      const dest = document.querySelector<HTMLElement>(hash);
      if (dest) {
        e.preventDefault();
        lenis.scrollTo(dest, {
          duration: 1.5,
          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        });
      }
    };

    document.addEventListener('click', handleAnchorClick);
    scheduleScrollTriggerRefresh();

    return () => {
      document.removeEventListener('click', handleAnchorClick);
      lenis.destroy();
      if (activeLenis === lenis) {
        activeLenis = null;
      }
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
    };
  }, []);
}

/**
 * High-performance GPU-composited GSAP + ScrollTrigger reveal hook.
 * Animates only transform and opacity, uses once:true with clearProps:'transform'
 * so GPU layers and ScrollTriggers are released cleanly after entrance.
 */
export function useGsapReveal(
  containerRef: RefObject<HTMLElement | null>,
  refreshKey?: string | number
) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const { gsap: g } = getGsap();

    const ctx = g.context(() => {
      // 1. Page header / hero staggered entrance (GPU transform + opacity only)
      const heroItems = container.querySelectorAll<HTMLElement>('[data-gsap="hero-item"]');
      if (heroItems.length > 0) {
        g.fromTo(
          heroItems,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            stagger: 0.08,
            ease: GSAP_EASE.luxury,
            force3D: true,
            clearProps: 'transform',
          }
        );
      }

      // 2. Luxury heading reveal with crisp vertical lift
      const luxuryTitles = container.querySelectorAll<HTMLElement>(
        '[data-gsap="luxury-title"], h1, h2'
      );
      luxuryTitles.forEach((title) => {
        if (
          title.hasAttribute('data-hero-reveal') ||
          title.getAttribute('data-gsap') === 'hero-item' ||
          title.getAttribute('data-gsap') === 'stagger-item' ||
          title.closest('[data-gsap="slide-from-left"]') ||
          title.closest('[data-gsap="slide-from-right"]') ||
          title.closest('[data-gsap="stagger-item"]') ||
          title.closest('[data-gsap="fade-up"]')
        ) {
          return;
        }
        g.fromTo(
          title,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            ease: GSAP_EASE.luxury,
            force3D: true,
            clearProps: 'transform',
            scrollTrigger: {
              trigger: title,
              start: 'top 90%',
              once: true,
            },
          }
        );
      });

      // 2b. Pure horizontal alternating card entrance (left -> right -> left)
      const horizontalSlideRows = container.querySelectorAll<HTMLElement>(
        '[data-gsap="slide-from-left"], [data-gsap="slide-from-right"]'
      );
      horizontalSlideRows.forEach((row) => {
        const fromLeft = row.getAttribute('data-gsap') === 'slide-from-left';
        g.fromTo(
          row,
          {
            opacity: 0,
            x: fromLeft ? -120 : 120,
          },
          {
            opacity: 1,
            x: 0,
            duration: 0.85,
            ease: GSAP_EASE.luxury,
            force3D: true,
            clearProps: 'transform',
            scrollTrigger: {
              trigger: row,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });

      // 3. Individual scroll-triggered fade-up blocks
      const fadeItems = container.querySelectorAll<HTMLElement>('[data-gsap="fade-up"]');
      fadeItems.forEach((el) => {
        g.fromTo(
          el,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: GSAP_EASE.luxury,
            force3D: true,
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
          }
        );
      });

      // 4. Staggered card / grid groups with smooth cascade
      const staggerGroups = container.querySelectorAll<HTMLElement>(
        '[data-gsap="stagger-group"]'
      );
      staggerGroups.forEach((group) => {
        const children = group.querySelectorAll<HTMLElement>('[data-gsap="stagger-item"]');
        if (children.length === 0) return;
        g.fromTo(
          children,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.7,
            stagger: 0.08,
            ease: GSAP_EASE.luxury,
            force3D: true,
            clearProps: 'transform',
            scrollTrigger: {
              trigger: group,
              start: 'top 90%',
              once: true,
            },
          }
        );
      });

      // 5. Horizontal architectural baseline hairlines
      const hairlines = container.querySelectorAll<HTMLElement>(
        '[data-gsap="hairline"], [data-gsap="border-draw-h"]'
      );
      hairlines.forEach((line) => {
        const isCenter = line.getAttribute('data-gsap') === 'border-draw-h';
        g.fromTo(
          line,
          { scaleX: 0, transformOrigin: isCenter ? 'center center' : 'left center' },
          {
            scaleX: 1,
            duration: 0.85,
            ease: GSAP_EASE.hairline,
            force3D: true,
            scrollTrigger: {
              trigger: line,
              start: 'top 92%',
              once: true,
            },
          }
        );
      });

      // 6. Vertical architectural dividers drawing top-to-bottom
      const verticalBorders = container.querySelectorAll<HTMLElement>(
        '[data-gsap="border-draw-v"]'
      );
      verticalBorders.forEach((vline, idx) => {
        g.fromTo(
          vline,
          { scaleY: 0, transformOrigin: 'top center' },
          {
            scaleY: 1,
            duration: 0.85,
            delay: idx * 0.08,
            ease: GSAP_EASE.luxury,
            force3D: true,
            scrollTrigger: {
              trigger: vline,
              start: 'top 92%',
              once: true,
            },
          }
        );
      });

      // 7. Clean GPU-composited media reveal (no clipPath repaints or scroll-scrubbed parallax)
      const curtains = container.querySelectorAll<HTMLElement>('[data-gsap="media-curtain"]');
      curtains.forEach((frame) => {
        g.fromTo(
          frame,
          { opacity: 0, y: 24, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.8,
            ease: GSAP_EASE.luxury,
            force3D: true,
            clearProps: 'transform',
            scrollTrigger: {
              trigger: frame,
              start: 'top 90%',
              once: true,
            },
          }
        );
      });
    }, container);

    scheduleScrollTriggerRefresh();

    return () => {
      ctx.revert();
    };
  }, [containerRef, refreshKey]);
}
