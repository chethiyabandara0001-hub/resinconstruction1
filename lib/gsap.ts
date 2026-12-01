'use client';

import { useEffect, RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

let isRegistered = false;
let activeLenis: Lenis | null = null;

export function getGsap() {
  if (typeof window !== 'undefined' && !isRegistered) {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });
    isRegistered = true;
  }
  return { gsap, ScrollTrigger };
}

export function getActiveLenis(): Lenis | null {
  return activeLenis;
}

export function smoothScrollTo(target: string | HTMLElement, offset = 0) {
  if (typeof window === 'undefined') return;
  if (activeLenis) {
    activeLenis.scrollTo(target, {
      offset,
      duration: 1.45,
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
  luxury: 'expo.out',
  hairline: 'expo.inOut',
  smooth: 'power2.out',
} as const;

/**
 * Global Lenis + GSAP ScrollTrigger smooth scroll synchronization hook.
 * Provides ultra-smooth inertial wheel, trackpad, and programmatic scrolling
 * locked to GSAP's animation ticker on every frame.
 */
export function useSmoothScroll() {
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const { gsap: g, ScrollTrigger: ST } = getGsap();

    const lenis = new Lenis({
      duration: 1.35,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.5,
      infinite: false,
    });

    activeLenis = lenis;
    (window as unknown as { __lenis?: Lenis }).__lenis = lenis;

    lenis.on('scroll', ST.update);

    const updateTicker = (time: number) => {
      lenis.raf(time * 1000);
    };

    g.ticker.add(updateTicker);
    g.ticker.lagSmoothing(0);

    // Intercept same-page hash links for silky smooth anchor scrolling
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
          duration: 1.45,
          easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        });
      }
    };

    document.addEventListener('click', handleAnchorClick);

    const refreshTimeout = window.setTimeout(() => {
      lenis.resize();
      ST.refresh();
    }, 220);

    return () => {
      window.clearTimeout(refreshTimeout);
      document.removeEventListener('click', handleAnchorClick);
      g.ticker.remove(updateTicker);
      lenis.destroy();
      if (activeLenis === lenis) {
        activeLenis = null;
      }
      delete (window as unknown as { __lenis?: Lenis }).__lenis;
    };
  }, []);
}

/**
 * Reusable Luxury GSAP + ScrollTrigger choreography hook for Talalla Beliatte Villa.
 * Runs unconditionally on all devices/OS settings so animations always execute reliably,
 * and uses reversible ScrollTrigger actions + scroll-scrubbed 3D flyover flight paths.
 */
export function useGsapReveal(
  containerRef: RefObject<HTMLElement | null>,
  refreshKey?: string | number
) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const { gsap: g, ScrollTrigger: ST } = getGsap();
    const cleanupListeners: Array<() => void> = [];

    const ctx = g.context(() => {
      // 1. Page header / hero staggered entrance
      const heroItems = container.querySelectorAll<HTMLElement>('[data-gsap="hero-item"]');
      if (heroItems.length > 0) {
        g.fromTo(
          heroItems,
          { opacity: 0, y: 36, filter: 'blur(4px)' },
          {
            opacity: 1,
            y: 0,
            filter: 'blur(0px)',
            duration: 1.1,
            stagger: 0.12,
            ease: GSAP_EASE.luxury,
            clearProps: 'filter',
          }
        );
      }

      // 2. Luxury heading reveal with vertical lift
      const luxuryTitles = container.querySelectorAll<HTMLElement>(
        '[data-gsap="luxury-title"], h1, h2'
      );
      luxuryTitles.forEach((title) => {
        if (
          title.hasAttribute('data-hero-reveal') ||
          title.getAttribute('data-gsap') === 'hero-item' ||
          title.getAttribute('data-gsap') === 'stagger-item' ||
          title.closest('[data-gsap="flyover-stage"]') ||
          title.closest('[data-gsap="flyover-row"]') ||
          title.closest('[data-gsap="stagger-item"]') ||
          title.closest('[data-gsap="fade-up"]')
        ) {
          return;
        }
        g.fromTo(
          title,
          { opacity: 0, y: 34 },
          {
            opacity: 1,
            y: 0,
            duration: 1.05,
            ease: GSAP_EASE.luxury,
            scrollTrigger: {
              trigger: title,
              start: 'top 90%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });

      // 2b. Scroll-scrubbed 3D Flyover ("coming from flying when scrolls") choreography
      const flyoverStages = container.querySelectorAll<HTMLElement>(
        '[data-gsap="flyover-stage"]'
      );
      flyoverStages.forEach((stage) => {
        g.fromTo(
          stage,
          {
            y: -85,
            scale: 0.91,
            rotateX: 11,
            transformPerspective: 1600,
            transformOrigin: 'center top',
          },
          {
            y: 0,
            scale: 1,
            rotateX: 0,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: stage,
              start: 'top 95%',
              end: 'top 35%',
              scrub: 1.05,
            },
          }
        );
      });

      const flyoverRows = container.querySelectorAll<HTMLElement>(
        '[data-gsap="flyover-row"]'
      );
      flyoverRows.forEach((row) => {
        const leftWing = row.querySelector<HTMLElement>('[data-gsap="flyover-left"]');
        const rightWing = row.querySelector<HTMLElement>('[data-gsap="flyover-right"]');

        if (leftWing) {
          g.fromTo(
            leftWing,
            {
              opacity: 0,
              x: -165,
              y: -115,
              z: 140,
              rotateY: 24,
              rotateX: 16,
              rotateZ: -4.5,
              scale: 0.84,
              transformPerspective: 1600,
              transformOrigin: 'center center',
            },
            {
              opacity: 1,
              x: 0,
              y: 0,
              z: 0,
              rotateY: 0,
              rotateX: 0,
              rotateZ: 0,
              scale: 1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: row,
                start: 'top 95%',
                end: 'top 32%',
                scrub: 0.95,
              },
            }
          );
        }

        if (rightWing) {
          g.fromTo(
            rightWing,
            {
              opacity: 0,
              x: 165,
              y: -115,
              z: 140,
              rotateY: -24,
              rotateX: 16,
              rotateZ: 4.5,
              scale: 0.84,
              transformPerspective: 1600,
              transformOrigin: 'center center',
            },
            {
              opacity: 1,
              x: 0,
              y: 0,
              z: 0,
              rotateY: 0,
              rotateX: 0,
              rotateZ: 0,
              scale: 1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: row,
                start: 'top 95%',
                end: 'top 32%',
                scrub: 0.95,
              },
            }
          );
        }

        const parallaxImg = row.querySelector<HTMLElement>('[data-gsap="parallax-img"]');
        if (parallaxImg) {
          g.fromTo(
            parallaxImg,
            { scale: 1.18, yPercent: -8 },
            {
              scale: 1.02,
              yPercent: 8,
              ease: 'none',
              scrollTrigger: {
                trigger: row,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.0,
              },
            }
          );
        }
      });

      // 3. Individual scroll-triggered fade-up blocks
      const fadeItems = container.querySelectorAll<HTMLElement>('[data-gsap="fade-up"]');
      fadeItems.forEach((el) => {
        g.fromTo(
          el,
          { opacity: 0, y: 44 },
          {
            opacity: 1,
            y: 0,
            duration: 1.05,
            ease: GSAP_EASE.luxury,
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });

      // 4. Staggered card / grid groups with luxury cascade
      const staggerGroups = container.querySelectorAll<HTMLElement>(
        '[data-gsap="stagger-group"]'
      );
      staggerGroups.forEach((group) => {
        const children = group.querySelectorAll<HTMLElement>('[data-gsap="stagger-item"]');
        if (children.length === 0) return;
        g.fromTo(
          children,
          { opacity: 0, y: 42, scale: 0.96 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 1.0,
            stagger: 0.13,
            ease: GSAP_EASE.luxury,
            scrollTrigger: {
              trigger: group,
              start: 'top 90%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });

      // 5. Horizontal architectural baseline hairlines & fading top borders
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
            duration: 1.25,
            ease: GSAP_EASE.hairline,
            scrollTrigger: {
              trigger: line,
              start: 'top 92%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });

      // 6. Vertical architectural fading borders drawing top-to-bottom
      const verticalBorders = container.querySelectorAll<HTMLElement>(
        '[data-gsap="border-draw-v"]'
      );
      verticalBorders.forEach((vline, idx) => {
        g.fromTo(
          vline,
          { scaleY: 0, transformOrigin: 'top center' },
          {
            scaleY: 1,
            duration: 1.3,
            delay: idx * 0.1,
            ease: GSAP_EASE.luxury,
            scrollTrigger: {
              trigger: vline,
              start: 'top 92%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      });

      // 7. Cinematic luxury media curtain + deep scroll-scrubbed parallax on photographs
      const curtains = container.querySelectorAll<HTMLElement>('[data-gsap="media-curtain"]');
      curtains.forEach((frame) => {
        g.fromTo(
          frame,
          {
            opacity: 0,
            clipPath: 'inset(14% 4% 14% 4% round 16px)',
            y: 36,
          },
          {
            opacity: 1,
            clipPath: 'inset(0% 0% 0% 0% round 12px)',
            y: 0,
            duration: 1.3,
            ease: GSAP_EASE.luxury,
            scrollTrigger: {
              trigger: frame,
              start: 'top 89%',
              toggleActions: 'play none none reverse',
            },
          }
        );

        const parallaxImg = frame.querySelector<HTMLElement>('[data-gsap="parallax-img"]');
        if (parallaxImg) {
          g.fromTo(
            parallaxImg,
            { scale: 1.16, yPercent: -7 },
            {
              scale: 1.02,
              yPercent: 7,
              ease: 'none',
              scrollTrigger: {
                trigger: frame,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.95,
              },
            }
          );
        }
      });

      // 8. Interactive magnetic pull on [data-gsap="magnetic"] elements
      const magneticEls = container.querySelectorAll<HTMLElement>('[data-gsap="magnetic"]');
      magneticEls.forEach((el) => {
        const xTo = g.quickTo(el, 'x', { duration: 0.45, ease: 'power3.out' });
        const yTo = g.quickTo(el, 'y', { duration: 0.45, ease: 'power3.out' });

        const onMove = (e: MouseEvent) => {
          const rect = el.getBoundingClientRect();
          const relX = e.clientX - (rect.left + rect.width / 2);
          const relY = e.clientY - (rect.top + rect.height / 2);
          xTo(relX * 0.2);
          yTo(relY * 0.2);
        };

        const onLeave = () => {
          g.to(el, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' });
        };

        el.addEventListener('mousemove', onMove);
        el.addEventListener('mouseleave', onLeave);
        cleanupListeners.push(() => {
          el.removeEventListener('mousemove', onMove);
          el.removeEventListener('mouseleave', onLeave);
        });
      });
    }, container);

    const rafId = window.requestAnimationFrame(() => {
      ST.refresh();
    });
    const refreshTimer = window.setTimeout(() => {
      ST.refresh();
    }, 280);

    const onLoad = () => ST.refresh();
    window.addEventListener('load', onLoad);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(refreshTimer);
      window.removeEventListener('load', onLoad);
      cleanupListeners.forEach((fn) => fn());
      ctx.revert();
    };
  }, [containerRef, refreshKey]);
}
