import { useRef } from 'react';
import { HERO_LOOP_LINES, profile } from '../data/profile';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import type { LoopPhase } from '../hooks/useReturnByDeath';
import { canUseVisualMotion } from '../lib/env';
import { gsap, useGSAP } from '../lib/gsap';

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
  const prefersReducedMotion = usePrefersReducedMotion();

  const loopLine = HERO_LOOP_LINES[Math.min(loopCount, HERO_LOOP_LINES.length - 1)];
  const loopLabel = String(loopCount + 1).padStart(2, '0');
  const [bioLead = profile.bio, ...bioRestParts] = profile.bio.split('. ');
  const bioRest = bioRestParts.join('. ');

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
          .from('.hero__reveal', {
            y: 18,
            autoAlpha: 0,
            duration: 0.75,
            stagger: 0.09,
          })
          .from(
            '.hero__portrait-frame',
            { scale: 0.94, rotation: -1.5, autoAlpha: 0, duration: 0.85, ease: 'power2.out' },
            '-=0.5',
          )
          .from('.hero__hand', { autoAlpha: 0, duration: 0.4, stagger: 0.08 }, '-=0.45');

        return () => intro.kill();
      });

      return () => mm.revert();
    },
    { scope: heroRef, dependencies: [prefersReducedMotion], revertOnUpdate: true },
  );

  return (
    <section id="top" className="hero" aria-labelledby="hero-title" ref={heroRef}>
      <div className="hero__inner">
        <div className="hero__identity hero__reveal">
          <img
            className="hero__avatar"
            src={profile.portrait.src}
            alt=""
            width={profile.portrait.width}
            height={profile.portrait.height}
            decoding="async"
          />
          <div className="hero__who">
            <h1 id="hero-title" className="hero__name">
              {profile.name}
            </h1>
            <p className="hero__role">{profile.role}</p>
          </div>
          <span className="hero__hand hero__hand--identity" aria-hidden="true">
            from zero, always.
          </span>
        </div>

        <div className="hero__intro hero__reveal">
          <span className="hero__intro-lead">
            {bioLead}
            {bioRest ? '.' : null}
          </span>
          {bioRest ? <span className="hero__intro-body">{bioRest}</span> : null}
        </div>

        <p className="hero__tagline hero__reveal">{profile.tagline}</p>

        <div className="hero__meta hero__reveal">
          <span className="hero__status">
            <span className="hero__status-dot" aria-hidden="true" />
            {profile.location}
          </span>
          <span className="hero__meta-sep" aria-hidden="true">
            ·
          </span>
          <a className="hero__meta-link" href="#contact">
            say hi <span aria-hidden="true">↓</span>
          </a>
        </div>

        <div
          className={`hero__card hero__reveal${secretUnlocked ? ' hero__card--unlocked' : ''}`}
        >
          <div className="hero__portrait-stage">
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
            <span className="hero__hand hero__hand--poke" aria-hidden="true">
              poke me ↺
            </span>
          </div>

          <div className="hero__loop">
            <div className="hero__loop-head">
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

            <p className="hero__loop-line" key={loopCount}>
              {loopLine}
            </p>
            <p className="hero__hint">
              Tap the portrait to restart. Three loops wake an echo.
            </p>

            {secretUnlocked ? (
              <p className="hero__echo">
                MEMORY ECHO // You kept going. The loop remembers you.
              </p>
            ) : null}
          </div>

          <div className="hero__actions">
            <a className="btn btn--primary" href="#projects">
              {profile.projects.length > 0 ? 'View selected work' : 'See upcoming work'}
            </a>
            <a className="btn btn--ghost" href="#contact">
              Say hi
            </a>
          </div>

          <p className="sr-only" role="status" aria-live="polite">
            {status}
          </p>
        </div>
      </div>
    </section>
  );
}
