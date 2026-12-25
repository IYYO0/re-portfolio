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
              '.death-overlay__rings',
              { scale: 1.12, rotation: -8, autoAlpha: 0, duration: 1.05, ease: 'power2.out' },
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
              '.death-overlay__rings',
              { rotation: 5, scale: 1.05, duration: 0.45, ease: 'power2.in' },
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
        className="death-overlay__rings"
        viewBox="0 0 640 640"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="320" cy="320" r="300" stroke="currentColor" strokeOpacity="0.16" />
        <circle
          cx="320"
          cy="320"
          r="264"
          stroke="currentColor"
          strokeOpacity="0.3"
          strokeDasharray="2 12"
        />
        <circle
          cx="320"
          cy="320"
          r="214"
          stroke="currentColor"
          strokeOpacity="0.26"
          strokeDasharray="64 22 12 22"
        />
        <circle cx="320" cy="320" r="150" stroke="currentColor" strokeOpacity="0.16" />
        <path
          d="M320 20v44M320 576v44M20 320h44M576 320h44M108 108l31 31M501 501l31 31M532 108l-31 31M139 501l-31 31"
          stroke="currentColor"
          strokeOpacity="0.4"
          strokeLinecap="round"
        />
        <path
          d="M320 64l16 240 240 16-240 16-16 240-16-240-240-16 240-16z"
          stroke="currentColor"
          strokeOpacity="0.14"
        />
      </svg>

      <div className="death-overlay__content">
        <p className="death-overlay__kicker">{isDying ? 'Rewinding' : 'One more pass'}</p>
        <p className="death-overlay__title" data-text="FROM ZERO.">
          FROM ZERO.
        </p>
        <p className="death-overlay__meta">Back to the top</p>
      </div>

      <span className="death-overlay__loop" aria-hidden="true">
        LOOP {loopLabel}
      </span>
    </div>
  );
}
