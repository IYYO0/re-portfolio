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
  const portraitWrapRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const loopLine = HERO_LOOP_LINES[Math.min(loopCount, HERO_LOOP_LINES.length - 1)];
  const loopLabel = String(loopCount + 1).padStart(2, '0');
  const status =
    loopCount === 0
      ? 'Loop zero. The page is at the top.'
      : secretUnlocked
        ? `Loop ${loopCount} complete. Memory echo unlocked.`
        : `Loop ${loopCount} complete. Back at the top.`;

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
            '.hero__portrait-card',
            { y: 36, scale: 0.95, rotation: 1, autoAlpha: 0, duration: 0.95 },
            '-=0.82',
          )
          .from(
            '.hero__portrait-img',
            { scale: 1.16, autoAlpha: 0, duration: 1.1, ease: 'power2.out' },
            '-=0.7',
          );

        const scrollTrigger = {
          trigger: hero,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        };

        gsap.to('.hero__copy', { yPercent: -9, ease: 'none', scrollTrigger });
        gsap.to('.hero__portrait-card', { yPercent: -14, ease: 'none', scrollTrigger });
        gsap.to('.hero__scene', { yPercent: 12, ease: 'none', scrollTrigger });

        const wrap = portraitWrapRef.current;
        const magnet = wrap?.querySelector<HTMLElement>('.hero__portrait-magnet');
        const frame = wrap?.querySelector<HTMLElement>('.hero__portrait-frame');
        const finePointer =
          typeof window.matchMedia === 'function' &&
          window.matchMedia('(hover: hover) and (pointer: fine)').matches;

        if (!wrap || !magnet || !frame || !finePointer) return;

        const xTo = gsap.quickTo(magnet, 'x', { duration: 0.5, ease: 'power3.out' });
        const yTo = gsap.quickTo(magnet, 'y', { duration: 0.5, ease: 'power3.out' });
        const clamp = gsap.utils.clamp(-9, 9);

        const onMove = (event: PointerEvent) => {
          const rect = wrap.getBoundingClientRect();
          if (rect.width === 0 || rect.height === 0) return;
          const relX = event.clientX - (rect.left + rect.width / 2);
          const relY = event.clientY - (rect.top + rect.height / 2);
          xTo(clamp(relX * 0.12));
          yTo(clamp(relY * 0.12));
          frame.style.setProperty(
            '--glare-x',
            `${(((relX / rect.width) + 0.5) * 100).toFixed(1)}%`,
          );
          frame.style.setProperty(
            '--glare-y',
            `${(((relY / rect.height) + 0.5) * 100).toFixed(1)}%`,
          );
        };

        const onLeave = () => {
          xTo(0);
          yTo(0);
          frame.style.setProperty('--glare-x', '50%');
          frame.style.setProperty('--glare-y', '18%');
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
                MEMORY ECHO // You kept going. The loop remembers you.
              </p>
            ) : null}
          </div>

          <aside
            className={`hero__portrait-card${secretUnlocked ? ' hero__portrait-card--unlocked' : ''}`}
            aria-label="Dario's portrait"
          >
            <div className="hero__portrait-head">
              <span className="hero__portrait-name">{profile.name}</span>
              <span className="hero__portrait-loc">{profile.location}</span>
            </div>

            <div className="hero__portrait-stage" ref={portraitWrapRef}>
              <div className="hero__portrait-magnet">
                <div className="hero__portrait-frame">
                  <button
                    type="button"
                    className="hero__portrait"
                    onClick={onTriggerDeath}
                    aria-label="Restart the loop from the top"
                    aria-disabled={phase !== 'idle' ? true : undefined}
                  >
                    <img
                      className="hero__portrait-img"
                      src={profile.portrait.src}
                      alt=""
                      width={profile.portrait.width}
                      height={profile.portrait.height}
                      decoding="async"
                    />
                    <span className="hero__portrait-scan" aria-hidden="true" />
                    <span className="hero__portrait-sweep" aria-hidden="true" />
                    <span className="hero__portrait-caption" aria-hidden="true">
                      <svg viewBox="0 0 16 16" fill="none">
                        <path
                          d="M13 8a5 5 0 1 1-1.6-3.67M13 2.8v2.9h-2.9"
                          stroke="currentColor"
                          strokeWidth="1.4"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      Restart loop
                    </span>
                  </button>
                </div>
              </div>
            </div>

            <div className="hero__counter">
              <span className="hero__counter-caption">Loop</span>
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

            <p className="hero__hint">Tap the portrait to restart. Three loops wake an echo.</p>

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
