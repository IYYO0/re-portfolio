import { useEffect } from 'react';
import Lenis from 'lenis';
import { canUseVisualMotion } from '../lib/env';
import { gsap, ScrollTrigger } from '../lib/gsap';

let activeLenis: Lenis | null = null;

const SCROLL_DURATION = 1.15;
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const PROGRAMMATIC_SCROLL = {
  duration: SCROLL_DURATION,
  easing: easeInOutCubic,
};

/**
 * Smooth wheel scrolling with native touch and keyboard behavior. The hook is
 * only active when visual motion is allowed, and destroys itself if the
 * visitor switches to reduced motion.
 */
export function useSmoothScroll(enabled: boolean) {
  useEffect(() => {
    if (!enabled || !canUseVisualMotion()) return;

    const lenis = new Lenis({
      autoRaf: false,
      // Damped inertia keeps wheel/trackpad motion continuous. Programmatic
      // navigation uses its own eased curve below.
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 1,
      anchors: false,
      respectReducedMotion: true,
      stopInertiaOnNavigate: true,
    });

    activeLenis = lenis;

    const updateScrollTrigger = () => ScrollTrigger.update();
    lenis.on('scroll', updateScrollTrigger);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const handleAnchorClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target instanceof Element ? event.target : null;
      const anchor = target?.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor || anchor.hasAttribute('download')) return;

      const targetName = anchor.getAttribute('target');
      if (targetName && targetName !== '_self') return;

      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;

      let id = href.slice(1);
      try {
        id = decodeURIComponent(id);
      } catch {
        // Keep the raw fragment when it is not valid percent-encoding.
      }

      const destination = document.getElementById(id);
      if (!destination) return;

      event.preventDefault();
      lenis.scrollTo(destination, PROGRAMMATIC_SCROLL);
      if (window.location.hash !== href) {
        window.history.pushState(null, '', href);
      }
    };

    document.addEventListener('click', handleAnchorClick);

    return () => {
      document.removeEventListener('click', handleAnchorClick);
      lenis.off('scroll', updateScrollTrigger);
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
      if (activeLenis === lenis) activeLenis = null;
    };
  }, [enabled]);
}

export function scrollToPageTop(prefersReducedMotion: boolean) {
  if (activeLenis) {
    activeLenis.scrollTo(0, {
      immediate: prefersReducedMotion,
      ...(prefersReducedMotion
        ? {}
        : PROGRAMMATIC_SCROLL),
    });
    return;
  }

  window.scrollTo({
    top: 0,
    behavior: prefersReducedMotion ? 'auto' : 'smooth',
  });
}
