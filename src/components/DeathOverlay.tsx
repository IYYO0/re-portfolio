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
            { autoAlpha: 0.2 },
            { autoAlpha: 1, duration: 0.35, ease: 'power1.out' },
            0,
          )
            .from(
              '.death-overlay__rings',
              { scale: 1.16, rotation: -10, autoAlpha: 0, duration: 1.85, ease: 'power2.out' },
              0,
            )
            .from(
              '.death-overlay__title',
              { yPercent: 20, scale: 0.9, autoAlpha: 0, duration: 1.1, ease: 'expo.out' },
              0.12,
            )
            .from(
              ['.death-overlay__kicker', '.death-overlay__meta'],
              { y: 14, autoAlpha: 0, duration: 0.7, stagger: 0.12 },
              0.28,
            )
            .from(
              '.death-overlay__bar',
              { scaleY: 0, duration: 0.9, ease: 'power3.inOut', stagger: 0.08 },
              0,
            )
            .fromTo(
              '.death-overlay__sweep',
              { xPercent: -130, autoAlpha: 0 },
              { xPercent: 130, autoAlpha: 0.8, duration: 1.55, ease: 'power2.inOut' },
              0.15,
            )
            .from(
              '.death-overlay__loop',
              { autoAlpha: 0, x: 22, duration: 0.7 },
              0.35,
            );
        } else {
          tl.to(overlay, { autoAlpha: 0, duration: 0.85, ease: 'power2.inOut' }, 0.1)
            .to(
              '.death-overlay__veil',
              { opacity: 0, duration: 0.85, ease: 'power1.inOut' },
              0.1,
            )
            .to(
              '.death-overlay__content',
              { y: -14, scale: 1.03, duration: 0.85, ease: 'power2.inOut' },
              0,
            )
            .to(
              '.death-overlay__title',
              { scale: 1.08, color: '#f59e47', duration: 0.75, ease: 'power2.out' },
              0,
            )
            .to(
              '.death-overlay__rings',
              { rotation: 8, scale: 1.12, duration: 0.9, ease: 'power2.inOut' },
              0,
            )
            .to(
              ['.death-overlay__kicker', '.death-overlay__meta', '.death-overlay__loop'],
              { autoAlpha: 0, duration: 0.45, ease: 'power1.out' },
              0,
            )
            .to(
              '.death-overlay__bar',
              { scaleY: 0, duration: 0.8, ease: 'power2.inOut', stagger: 0.04 },
              0.1,
            )
            .fromTo(
              '.death-overlay__sweep',
              { xPercent: 130, autoAlpha: 0 },
              { xPercent: -130, autoAlpha: 0.55, duration: 0.85, ease: 'power2.in' },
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
