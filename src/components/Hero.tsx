import { useRef } from 'react';
import { HERO_LOOP_LINES, profile } from '../data/profile';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import type { LoopPhase } from '../hooks/useReturnByDeath';
import { canUseVisualMotion } from '../lib/env';
import { gsap, useGSAP } from '../lib/gsap';
import { HeroScene } from './HeroScene';

interface HeroProps {
  onTriggerDeath: () => void;
  loopCount: number;
  secretUnlocked: boolean;
  phase?: LoopPhase;
}

export function Hero({
  onTriggerDeath,
  loopCount,
  secretUnlocked,
  phase = 'idle',
}: HeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const sigilWrapRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const loopLine = HERO_LOOP_LINES[Math.min(loopCount, HERO_LOOP_LINES.length - 1)];
  const loopLabel = String(loopCount + 1).padStart(2, '0');
  const status =
    loopCount === 0
      ? 'Checkpoint zero. The loop is quiet.'
      : secretUnlocked
        ? `Loop ${loopCount} complete. Memory echo unlocked.`
        : `Loop ${loopCount} complete. The checkpoint remembers you.`;

  useGSAP(
    () => {
      if (prefersReducedMotion || !canUseVisualMotion()) return;
      const hero = heroRef.current;
      if (!hero) return;

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', () => {
        const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });

        intro
          .from(
            '.hero__name-inner',
            { yPercent: 112, rotation: 2, duration: 1.15, ease: 'expo.out' },
          )
          .from(
            ['.hero__role', '.hero__tagline'],
            { y: 18, autoAlpha: 0, duration: 0.6, stagger: 0.08 },
            '-=0.45',
          )
          .from('.hero__actions', { y: 16, autoAlpha: 0, duration: 0.55 }, '-=0.38')
          .from(
            '.hero__checkpoint',
            { y: 36, scale: 0.94, rotation: 1.2, autoAlpha: 0, duration: 0.95 },
            '-=0.82',
          )
          .from(
            '.hero__sigil-art',
            { scale: 0.78, autoAlpha: 0, duration: 1.1, ease: 'power2.out' },
            '-=0.7',
          );

        const scrollTrigger = {
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        };

        gsap.to('.hero__copy', { yPercent: -9, ease: 'none', scrollTrigger });
        gsap.to('.hero__checkpoint', { yPercent: -17, ease: 'none', scrollTrigger });
        gsap.to('.hero__scene', { yPercent: 12, ease: 'none', scrollTrigger });

        const wrap = sigilWrapRef.current;
        const magnet = wrap?.querySelector<HTMLElement>('.hero__sigil-magnet');
        const finePointer =
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(hover: hover) and (pointer: fine)').matches;

        if (!wrap || !magnet || !finePointer) return;

        const xTo = gsap.quickTo(magnet, 'x', { duration: 0.5, ease: 'power3.out' });
        const yTo = gsap.quickTo(magnet, 'y', { duration: 0.5, ease: 'power3.out' });
        const clamp = gsap.utils.clamp(-12, 12);

        const onMove = (event: PointerEvent) => {
          const rect = wrap.getBoundingClientRect();
          const relX = event.clientX - (rect.left + rect.width / 2);
          const relY = event.clientY - (rect.top + rect.height / 2);
          xTo(clamp(relX * 0.16));
          yTo(clamp(relY * 0.16));
        };

        const onLeave = () => {
          xTo(0);
          yTo(0);
        };

        wrap.addEventListener('pointermove', onMove);
        wrap.addEventListener('pointerleave', onLeave);

        return () => {
          wrap.removeEventListener('pointermove', onMove);
          wrap.removeEventListener('pointerleave', onLeave);
        };
      });

      return () => mm.revert();
    },
    { scope: heroRef, dependencies: [prefersReducedMotion], revertOnUpdate: true },
  );

  return (
    <section id="top" className="hero" aria-labelledby="hero-title" ref={heroRef}>
      <div className="hero__backdrop" aria-hidden="true">
        <svg viewBox="0 0 900 900" fill="none">
          <circle cx="450" cy="450" r="392" stroke="currentColor" strokeOpacity="0.35" />
          <circle
            cx="450"
            cy="450"
            r="326"
            stroke="currentColor"
            strokeOpacity="0.18"
            strokeDasharray="2 12"
          />
          <circle cx="450" cy="450" r="244" stroke="currentColor" strokeOpacity="0.12" />
          <path
            d="M450 58v116M450 726v116M58 450h116M726 450h116M173 173l82 82M645 645l82 82M727 173l-82 82M255 645l-82 82"
            stroke="currentColor"
            strokeOpacity="0.22"
          />
          <path
            d="M450 128l91 322-91 322-91-322z"
            stroke="currentColor"
            strokeOpacity="0.16"
          />
        </svg>
      </div>

      <HeroScene phase={phase} loopCount={loopCount} />

      <div className="hero__inner">
        <div className="hero__grid">
          <div className="hero__copy">
            <h1 id="hero-title" className="hero__name">
              <span className="hero__name-mask">
                <span className="hero__name-inner">
                  {profile.name}
                  <span className="hero__name-dot" aria-hidden="true">
                    .
                  </span>
                </span>
              </span>
            </h1>

            <p className="hero__loop-line" key={loopCount}>
              {loopLine}
            </p>
            <p className="hero__role">{profile.role}</p>
            <p className="hero__tagline">{profile.tagline}</p>

            <div className="hero__actions">
              <a className="btn btn--primary" href="#projects">
                {profile.projects.length > 0 ? 'View selected work' : 'See upcoming work'}
              </a>
              <a className="btn btn--ghost" href="#contact">
                Open a channel
              </a>
            </div>

            {secretUnlocked ? (
              <p className="hero__echo">
                MEMORY ECHO // You kept going. The loop remembers.
              </p>
            ) : null}
          </div>

          <aside className="hero__checkpoint" aria-label="Return by Death checkpoint">
            <div className="hero__checkpoint-head" aria-hidden="true">
              <span className="hero__checkpoint-name">Return by Death</span>
            </div>

            <div className="hero__sigil-wrap" ref={sigilWrapRef}>
              <span className="hero__sigil-burst" aria-hidden="true" />

              <svg className="hero__sigil-art" viewBox="0 0 320 320" fill="none" aria-hidden="true">
                <g className="hero__ring hero__ring--outer">
                  <circle
                    cx="160"
                    cy="160"
                    r="148"
                    stroke="var(--amber)"
                    strokeOpacity="0.5"
                    strokeDasharray="1 10"
                    strokeLinecap="round"
                  />
                </g>
                <g className="hero__ring hero__ring--mid">
                  <circle
                    cx="160"
                    cy="160"
                    r="132"
                    stroke="var(--amber-soft)"
                    strokeOpacity="0.32"
                    strokeDasharray="42 14 8 14"
                  />
                </g>
                <path
                  d="M160 12l30 118 118 30-118 30-30 118-30-118L12 160l118-30z"
                  stroke="var(--amber)"
                  strokeOpacity="0.22"
                />
                <g className="hero__ring hero__ring--inner">
                  <circle
                    cx="160"
                    cy="160"
                    r="112"
                    stroke="var(--amber-soft)"
                    strokeOpacity="0.18"
                  />
                </g>
                <path
                  d="M160 42v34M160 244v34M42 160h34M244 160h34"
                  stroke="var(--amber-soft)"
                  strokeOpacity="0.6"
                  strokeLinecap="round"
                />
              </svg>

              <div className="hero__sigil-magnet">
                <button
                  type="button"
                  className="hero__sigil"
                  onClick={onTriggerDeath}
                  aria-label="Touch the sigil — return by death"
                  aria-disabled={phase !== 'idle' ? true : undefined}
                >
                  <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
                    <path
                      d="M32 7c13.8 0 25 11.2 25 25 0 16-25 27-25 27S7 48 7 32C7 18.2 18.2 7 32 7z"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                    <path
                      d="M32 19v26M20 32h24"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <circle cx="32" cy="32" r="5" fill="currentColor" />
                  </svg>
                  <span className="hero__sigil-label">Touch the sigil</span>
                </button>
              </div>
            </div>

            <div className="hero__counter">
              <span className="hero__counter-caption">Checkpoint</span>
              <div className="hero__counter-right">
                <span className="hero__pips" aria-hidden="true">
                  {[0, 1, 2].map((pip) => (
                    <span
                      key={pip}
                      className={`hero__pip${loopCount > pip ? ' hero__pip--filled' : ''}`}
                    />
                  ))}
                </span>
                <span className="hero__counter-value">LOOP {loopLabel}</span>
              </div>
            </div>

            <p className="hero__hint">Every reset returns you here. Three loops wake an echo.</p>

            <p className="sr-only" role="status" aria-live="polite">
              {status}
            </p>
          </aside>
        </div>

        <div className="hero__foot">
          <a className="hero__scroll" href="#about">
            <span>Continue to Loop Log</span>
            <span className="hero__scroll-arrow" aria-hidden="true">
              ↓
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
