/**
 * Visual motion (GSAP timelines, ScrollTrigger, WebGL) needs a real browser
 * with layout and rendering. jsdom reports matchMedia support but cannot
 * measure or paint, so it is excluded explicitly.
 */
export function canUseVisualMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  if (typeof navigator !== 'undefined' && /jsdom/i.test(navigator.userAgent)) {
    return false;
  }
  return true;
}
