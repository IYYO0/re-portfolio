import { useEffect, useId, useRef, useState } from 'react';
import { profile, type Project } from '../data/profile';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { canUseVisualMotion } from '../lib/env';
import { gsap } from '../lib/gsap';
import { TextReveal } from './TextReveal';

function safeProjectHref(href?: string): string | undefined {
  return href && href.startsWith('https://') ? href : undefined;
}

function displayHost(href?: string): string {
  if (!href) return '';
  try {
    return new URL(href).hostname.replace(/^www\./, '');
  } catch {
    return href;
  }
}

function isSourceLink(href?: string): boolean {
  if (!href) return false;
  try {
    return new URL(href).hostname.replace(/^www\./, '') === 'github.com';
  } catch {
    return false;
  }
}

function ProjectPreview({ project, href }: { project: Project; href?: string }) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();
  const preview = project.preview;
  const sourceLink = isSourceLink(href);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || !preview) return;
    if (prefersReducedMotion || !canUseVisualMotion()) return;

    const resetFrame = () => {
      gsap.to(frame, {
        rotationX: 0,
        rotationY: 0,
        x: 0,
        y: 0,
        scale: 1,
        duration: 0.7,
        ease: 'power3.out',
        overwrite: 'auto',
      });
      frame.style.setProperty('--glare-x', '50%');
      frame.style.setProperty('--glare-y', '0%');
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType && event.pointerType !== 'mouse') return;
      const rect = frame.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const nx = gsap.utils.clamp(-1, 1, ((event.clientX - rect.left) / rect.width) * 2 - 1);
      const ny = gsap.utils.clamp(-1, 1, ((event.clientY - rect.top) / rect.height) * 2 - 1);

      gsap.to(frame, {
        rotationX: -ny * 3.5,
        rotationY: nx * 4.5,
        x: nx * 4,
        y: ny * 3,
        scale: 1.008,
        duration: 0.55,
        ease: 'power3.out',
        overwrite: 'auto',
      });
      frame.style.setProperty('--glare-x', `${((nx + 1) * 50).toFixed(1)}%`);
      frame.style.setProperty('--glare-y', `${((ny + 1) * 50).toFixed(1)}%`);
    };

    frame.addEventListener('pointermove', handlePointerMove);
    frame.addEventListener('pointerleave', resetFrame);

    return () => {
      frame.removeEventListener('pointermove', handlePointerMove);
      frame.removeEventListener('pointerleave', resetFrame);
      gsap.killTweensOf(frame);
      gsap.set(frame, { clearProps: 'transform' });
    };
  }, [prefersReducedMotion, preview]);

  if (!preview) return null;

  const image = (
    <img
      className="project__preview"
      src={preview.src}
      alt={preview.alt}
      width={1920}
      height={1200}
      loading="lazy"
      decoding="async"
    />
  );

  return (
    <div className="project__preview-stage">
      <div className="project__window" ref={frameRef}>
        <div className="project__window-bar" aria-hidden="true">
          <span className="project__window-dots">
            <span />
            <span />
            <span />
          </span>
          <span className="project__window-url">{displayHost(href)}</span>
          <span className="project__window-live">{sourceLink ? 'Source' : 'Live'}</span>
        </div>

        {href ? (
          <a
            className="project__shot"
            href={href}
            target="_blank"
            rel="noreferrer noopener"
            aria-label={
              sourceLink
                ? `Open ${project.title} source on GitHub in a new tab`
                : `Open ${project.title} live app in a new tab`
            }
          >
            {image}
            <span className="project__shot-cta" aria-hidden="true">
              {sourceLink ? 'View source' : 'Open live app'}
              <svg viewBox="0 0 16 16" fill="none">
                <path
                  d="M4.5 11.5L11.5 4.5M6 4.5h5.5V10"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
          </a>
        ) : (
          <div className="project__shot">{image}</div>
        )}
      </div>
    </div>
  );
}

interface ProjectsProps {
  projects?: Project[];
}

export function Projects({ projects = profile.projects }: ProjectsProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const baseId = useId();
  const github = profile.socials.find(
    (social) => social.label.toLowerCase() === 'github' && social.href.startsWith('https://'),
  );

  return (
    <section id="projects" className="section projects" aria-labelledby="projects-title">
      <div className="section__inner">
        <div className="projects__head">
          <div className="section__heading">
            <TextReveal
              as="h2"
              id="projects-title"
              className="section__title"
              text="Trials"
              suffix="."
            />
          </div>
          <p className="projects__lead">
            Projects I've built, with notes on how they work.
          </p>
        </div>

        {projects.length === 0 ? (
          <div className="projects__empty">
            <p className="projects__empty-title">New trials are still being written.</p>
            <p className="projects__empty-copy">
              Projects are on the way. Check back soon
              {github ? (
                <>
                  {' '}
                  — or follow along on{' '}
                  <a
                    className="projects__empty-link"
                    href={github.href}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    GitHub
                  </a>
                </>
              ) : null}
              .
            </p>
          </div>
        ) : (
          <div className="projects__list">
            {projects.map((project) => {
              const isExpanded = expandedId === project.id;
              const detailId = `${baseId}-${project.id}`;
              const href = safeProjectHref(project.href);
              const sourceHref = safeProjectHref(project.sourceHref);
              const sourceLink = isSourceLink(href);

              return (
                <article
                  key={project.id}
                  className={`project${isExpanded ? ' project--open' : ''}`}
                >
                  <div className="project__media">
                    <ProjectPreview project={project} href={href} />
                  </div>

                  <div className="project__info">
                    <div className="project__heading">
                      <h3 className="project__title">{project.title}</h3>
                      <p className="project__summary">{project.summary}</p>
                    </div>

                    <ul className="project__tags" aria-label={`${project.title} tags`}>
                      {project.tags.map((tag) => (
                        <li key={tag}>{tag}</li>
                      ))}
                    </ul>

                    {isExpanded ? (
                      <div id={detailId} className="project__detail">
                        <p>{project.detail}</p>
                      </div>
                    ) : null}

                    <div className="project__actions">
                      {href ? (
                        <a
                          className="project__link project__link--primary"
                          href={href}
                          target="_blank"
                          rel="noreferrer noopener"
                        >
                          {sourceLink ? 'View source' : 'Open project'}
                          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                            <path
                              d="M4.5 11.5L11.5 4.5M6 4.5h5.5V10"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </a>
                      ) : null}

                      {sourceHref ? (
                        <a
                          className="project__link project__link--source"
                          href={sourceHref}
                          target="_blank"
                          rel="noreferrer noopener"
                          aria-label={`View source for ${project.title} on GitHub in a new tab`}
                        >
                          View source
                          <svg viewBox="0 0 16 16" fill="none" aria-hidden="true">
                            <path
                              d="M4.5 11.5L11.5 4.5M6 4.5h5.5V10"
                              stroke="currentColor"
                              strokeWidth="1.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        </a>
                      ) : null}

                      <button
                        type="button"
                        className="project__toggle"
                        aria-expanded={isExpanded}
                        aria-controls={detailId}
                        onClick={() => setExpandedId(isExpanded ? null : project.id)}
                      >
                        {isExpanded ? 'Hide details' : 'View details'}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
