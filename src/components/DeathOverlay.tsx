import { useRef } from 'react';
import type { LoopPhase } from '../hooks/useReturnByDeath';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { canUseVisualMotion } from '../lib/env';
import { gsap, useGSAP } from '../lib/gsap';

interface DeathOverlayProps {
  phase: LoopPhase;
  loopCount: number;
}

export function DeathOverlay({ phase, loopCount }: DeathOverlayProps) {
  const overlayRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useGSAP(
    () => {
      if (phase === 'idle' || prefersReducedMotion || !canUseVisualMotion()) return;
      const overlay = overlayRef.current;
      if (!overlay) return;

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

        if (phase === 'dying') {
          tl.fromTo(
            overlay,
            { autoAlpha: 0.25 },
            { autoAlpha: 1, duration: 0.18, ease: 'power1.out' },
            0,
          )
            .from(
              '.death-overlay__hand',
              { scale: 1.12, rotation: -3, autoAlpha: 0, duration: 1.05, ease: 'power2.out' },
              0,
            )
            .from(
              '.death-overlay__title',
              { yPercent: 16, scale: 0.94, autoAlpha: 0, duration: 0.55, ease: 'expo.out' },
              0.08,
            )
            .from(
              ['.death-overlay__kicker', '.death-overlay__meta'],
              { y: 12, autoAlpha: 0, duration: 0.4, stagger: 0.06 },
              0.16,
            )
            .from(
              '.death-overlay__bar',
              { scaleY: 0, duration: 0.5, ease: 'power3.inOut', stagger: 0.05 },
              0,
            )
            .fromTo(
              '.death-overlay__sweep',
              { xPercent: -130, autoAlpha: 0 },
              { xPercent: 130, autoAlpha: 0.8, duration: 0.85, ease: 'power2.inOut' },
              0.08,
            )
            .from(
              '.death-overlay__loop',
              { autoAlpha: 0, x: 18, duration: 0.4 },
              0.2,
            );
        } else {
          tl.to(overlay, { autoAlpha: 0.94, duration: 0.36, ease: 'power1.out' }, 0)
            .to(
              '.death-overlay__title',
              { scale: 1.06, color: '#f4b25a', duration: 0.45, ease: 'power2.out' },
              0,
            )
            .to(
              '.death-overlay__hand',
              { rotation: 2.5, scale: 1.06, duration: 0.45, ease: 'power2.in' },
              0,
            )
            .to(
              ['.death-overlay__kicker', '.death-overlay__meta', '.death-overlay__loop'],
              { autoAlpha: 0, duration: 0.24 },
              0,
            )
            .fromTo(
              '.death-overlay__sweep',
              { xPercent: 130, autoAlpha: 0 },
              { xPercent: -130, autoAlpha: 0.55, duration: 0.45, ease: 'power2.in' },
              0,
            );
        }

        return () => tl.kill();
      });

      return () => mm.revert();
    },
    {
      scope: overlayRef,
      dependencies: [phase, prefersReducedMotion],
      revertOnUpdate: true,
    },
  );

  if (phase === 'idle') return null;

  const isDying = phase === 'dying';
  const loopLabel = String(loopCount + 1).padStart(2, '0');

  return (
    <div
      ref={overlayRef}
      className={`death-overlay death-overlay--${phase}`}
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    >
      <div className="death-overlay__veil" aria-hidden="true" />
      <div className="death-overlay__bar death-overlay__bar--top" aria-hidden="true" />
      <div className="death-overlay__bar death-overlay__bar--bottom" aria-hidden="true" />
      <div className="death-overlay__sweep" aria-hidden="true" />

      <svg
        className="death-overlay__hand"
        viewBox="0 0 420 520"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="210" cy="250" r="194" stroke="currentColor" strokeOpacity="0.16" />
        <circle
          cx="210"
          cy="250"
          r="168"
          stroke="currentColor"
          strokeOpacity="0.22"
          strokeDasharray="2 10"
        />
        <circle
          cx="210"
          cy="250"
          r="132"
          stroke="currentColor"
          strokeOpacity="0.32"
          strokeDasharray="3 9"
        />
        <path
          d="M210 20v46M210 434v46M-8 250h46M372 250h46M70 110l32 32M318 358l32 32M350 110l-32 32M102 358l-32 32"
          stroke="currentColor"
          strokeOpacity="0.4"
          strokeLinecap="round"
        />
        <path
          d="M183 350V222c0-11 7-19 17-19s17 8 17 19v-52c0-11 7-19 17-19s17 8 17 19v58c6-14 17-22 28-17 11 5 13 18 8 31l-27 71c-9 25-30 45-66 45-43 0-74-30-74-78v-42c0-11 7-19 17-19s17 8 17 19v38"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="210" cy="250" r="88" stroke="currentColor" strokeOpacity="0.14" />
        <circle
          cx="210"
          cy="250"
          r="58"
          stroke="currentColor"
          strokeOpacity="0.3"
          strokeDasharray="1 6"
          strokeLinecap="round"
        />
      </svg>

      <div className="death-overlay__content">
        <p className="death-overlay__kicker">
          {isDying ? 'The world stops' : 'Checkpoint restored'}
        </p>
        <p className="death-overlay__title" data-text="RETURN BY DEATH">
          RETURN BY DEATH
        </p>
        <p className="death-overlay__meta">
          {isDying ? 'Rewinding the moment' : 'Returning to the beginning'}
        </p>
      </div>

      <span className="death-overlay__loop" aria-hidden="true">
        LOOP {loopLabel}
      </span>
    </div>
  );
}
