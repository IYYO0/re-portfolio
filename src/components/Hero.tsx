import { useRef } from 'react';
import type { Easing } from 'motion/react';
import { profile } from '../data/profile';
import { useDocumentTheme } from '../hooks/useDocumentTheme';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { canUseVisualMotion } from '../lib/env';
import { gsap, useGSAP } from '../lib/gsap';
import LightRays from './reactbits/LightRays/LightRays';
import Noise from './reactbits/Noise/Noise';
import { TextReveal } from './TextReveal';
import { ThemeToggle } from './ThemeToggle';

const HERO_REVEAL_EASE: Easing = [0.25, 0.1, 0.25, 1];

export function Hero() {
  const heroRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const theme = useDocumentTheme();
  const showAtmosphere = !prefersReducedMotion && canUseVisualMotion();

  const [bioLead = profile.bio, ...bioRestParts] = profile.bio.split('. ');
  const bioRest = bioRestParts.join('. ');
  const introLead = `${bioLead}${bioRest ? '.' : ''}`;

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
            '.hero__reveal',
            {
              y: 20,
              autoAlpha: 0,
              duration: 1,
              stagger: 0.13,
            },
            0.35,
          )
          .from('.hero__hand', { autoAlpha: 0, duration: 0.65, stagger: 0.1 }, 0.55);

        return () => intro.kill();
      });

      return () => mm.revert();
    },
    { scope: heroRef, dependencies: [prefersReducedMotion], revertOnUpdate: true },
  );

  return (
    <section id="top" className="hero" aria-labelledby="hero-title" ref={heroRef}>
      {showAtmosphere ? (
        <>
          <div className="hero__rays" aria-hidden="true">
            <LightRays
              raysOrigin="top-right"
              raysColor={theme === 'dark' ? '#f5c163' : '#f08a24'}
              raysSpeed={0.55}
              lightSpread={0.68}
              rayLength={1.35}
              rayDensity={0.7}
              tilt={-10}
              raySharpness={0.3}
              glow={0.42}
              haze={0.22}
              atmosphere={0}
              intensity={theme === 'dark' ? 0.5 : 0.58}
              fadeDistance={1.15}
              saturation={0.75}
              followMouse
              mouseInfluence={0.07}
              cursorShadow={false}
              clickPulse
              intro
              lightMode={theme === 'light'}
              opacity={theme === 'dark' ? 0.5 : 0.62}
            />
          </div>
          <Noise
            className="hero__noise"
            opacity={theme === 'dark' ? 0.05 : 0.045}
            size={1}
            fps={8}
            blendMode="overlay"
            contrast={0.55}
            dust={0}
            scratches={0}
            scanlines={0}
            flicker={0}
          />
        </>
      ) : null}
      <div className="hero__inner">
        <div className="hero__identity">
          <img
            className="hero__avatar"
            src={profile.portrait.src}
            alt=""
            width={profile.portrait.width}
            height={profile.portrait.height}
            decoding="async"
          />
          <div className="hero__who">
            <TextReveal
              as="h1"
              id="hero-title"
              className="hero__name"
              text={profile.name}
              suffix="."
              trigger="load"
              animateBy="letters"
              delay={65}
              stepDuration={1.2}
              blur={9}
              distance={11}
              ease={HERO_REVEAL_EASE}
            />
            <p className="hero__role">{profile.role}</p>
          </div>
          <span className="hero__hand hero__hand--identity" aria-hidden="true">
            from zero, always.
          </span>
        </div>

        <div className="hero__intro">
          <TextReveal
            as="span"
            className="hero__intro-lead"
            text={introLead}
            trigger="load"
            delay={70}
            stepDuration={1.15}
            blur={10}
            distance={13}
            ease={HERO_REVEAL_EASE}
          />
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
