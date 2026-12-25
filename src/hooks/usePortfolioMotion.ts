import type { RefObject } from 'react';
import { canUseVisualMotion } from '../lib/env';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';

/**
 * Scroll choreography for the chapter sections. Content is never pre-hidden:
 * each entrance timeline is created at the moment its trigger enters, so the
 * page remains readable without JS, under reduced motion, or in a static crawl.
 */
export function usePortfolioMotion(
  scopeRef: RefObject<HTMLElement | null>,
  prefersReducedMotion: boolean,
) {
  useGSAP(
    () => {
      if (prefersReducedMotion || !canUseVisualMotion()) return;
      const root = scopeRef.current;
      if (!root) return;

      const mm = gsap.matchMedia();

      mm.add('(prefers-reduced-motion: no-preference)', (context) => {
        const nav = root.querySelector<HTMLElement>('.checkpoint-nav');
        if (nav) {
          gsap.fromTo(
            nav,
            { '--scroll-progress': 0 },
            {
              '--scroll-progress': 1,
              ease: 'none',
              scrollTrigger: { start: 0, end: 'max', scrub: 0.25 },
            },
          );
        }

        const sections = gsap.utils.toArray<HTMLElement>('.section', root);

        sections.forEach((section) => {
          ScrollTrigger.create({
            trigger: section,
            start: 'top 82%',
            once: true,
            onEnter: () => {
              if (context.isReverted) return;

              context.add(() => {
                const headings = section.querySelectorAll<HTMLElement>('.section__title');
                if (headings.length > 0) {
                  gsap.from(headings, {
                    y: 42,
                    autoAlpha: 0,
                    duration: 0.9,
                    ease: 'power3.out',
                    stagger: 0.08,
                    clearProps: 'visibility',
                  });
                }

                const leads = section.querySelectorAll<HTMLElement>(
                  '.section__lead, .projects__lead, .skills__lead, .about__lead, .contact__lead, .approach__lead, .archive__lead, .now__lead',
                );
                if (leads.length > 0) {
                  gsap.from(leads, {
                    y: 22,
                    autoAlpha: 0,
                    duration: 0.75,
                    ease: 'power3.out',
                    delay: 0.12,
                    stagger: 0.08,
                    clearProps: 'visibility',
                  });
                }

                const facts = section.querySelectorAll<HTMLElement>('.about__fact');
                if (facts.length > 0) {
                  gsap.from(facts, {
                    x: 18,
                    autoAlpha: 0,
                    duration: 0.65,
                    ease: 'power3.out',
                    delay: 0.2,
                    stagger: 0.07,
                    clearProps: 'visibility',
                  });
                }

                const projects = section.querySelectorAll<HTMLElement>('.project');
                if (projects.length > 0) {
                  gsap.from(projects, {
                    y: 28,
                    autoAlpha: 0,
                    duration: 0.85,
                    ease: 'power3.out',
                    delay: 0.15,
                    stagger: 0.1,
                    clearProps: 'visibility',
                  });
                }

                const groups = section.querySelectorAll<HTMLElement>('.skill-group');
                if (groups.length > 0) {
                  gsap.from(groups, {
                    y: 26,
                    autoAlpha: 0,
                    duration: 0.75,
                    ease: 'power3.out',
                    delay: 0.12,
                    stagger: 0.09,
                    clearProps: 'visibility',
                  });
                }

                const rows = section.querySelectorAll<HTMLElement>(
                  '.approach__item, .archive__item, .now__item',
                );
                if (rows.length > 0) {
                  gsap.from(rows, {
                    y: 22,
                    autoAlpha: 0,
                    duration: 0.7,
                    ease: 'power3.out',
                    delay: 0.12,
                    stagger: 0.07,
                    clearProps: 'visibility',
                  });
                }

                const contactTargets = section.querySelectorAll<HTMLElement>(
                  '.contact__email-row, .contact__socials, .site-footer',
                );
                if (contactTargets.length > 0) {
                  gsap.from(contactTargets, {
                    y: 22,
                    autoAlpha: 0,
                    duration: 0.75,
                    ease: 'power3.out',
                    delay: 0.18,
                    stagger: 0.08,
                    clearProps: 'visibility',
                  });
                }
              });
            },
          });
        });

        let cancelled = false;
        if (typeof document !== 'undefined' && 'fonts' in document) {
          document.fonts.ready.then(() => {
            if (!cancelled) ScrollTrigger.refresh();
          });
        }

        return () => {
          cancelled = true;
        };
      });

      return () => mm.revert();
    },
    {
      scope: scopeRef,
      dependencies: [prefersReducedMotion],
      revertOnUpdate: true,
    },
  );
}
