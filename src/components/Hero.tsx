import { useRef } from 'react';
import { profile } from '../data/profile';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { canUseVisualMotion } from '../lib/env';
import { gsap, useGSAP } from '../lib/gsap';
import { ThemeToggle } from './ThemeToggle';

export function Hero() {
  const heroRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  const [bioLead = profile.bio, ...bioRestParts] = profile.bio.split('. ');
  const bioRest = bioRestParts.join('. ');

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
          <span className="hero__meta-sep" aria-hidden="true">
            ·
          </span>
          <ThemeToggle />
        </div>

        <div className="hero__actions hero__reveal">
          <a className="btn btn--primary" href="#projects">
            {profile.projects.length > 0 ? 'View selected work' : 'See upcoming work'}
          </a>
          <a className="btn btn--ghost" href="#contact">
            Say hi
          </a>
        </div>
      </div>
    </section>
  );
}
