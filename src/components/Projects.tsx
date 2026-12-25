import { useId, useState } from 'react';
import { profile, type Project } from '../data/profile';

function safeProjectHref(href?: string): string | undefined {
  return href && href.startsWith('https://') ? href : undefined;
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
            <h2 id="projects-title" className="section__title">
              Trials
            </h2>
          </div>
          <p className="projects__lead">
            Selected builds, with the decisions behind each one.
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

              return (
                <article
                  key={project.id}
                  className={`project${isExpanded ? ' project--open' : ''}`}
                >
                  <div className="project__body">
                    <div className="project__heading">
                      <h3 className="project__title">{project.title}</h3>
                      <p className="project__summary">{project.summary}</p>
                    </div>

                    <ul className="project__tags" aria-label={`${project.title} tags`}>
                      {project.tags.map((tag) => (
                        <li key={tag}>{tag}</li>
                      ))}
                    </ul>

                    {project.preview ? (
                      <img
                        className="project__preview"
                        src={project.preview.src}
                        alt={project.preview.alt}
                        width={1920}
                        height={1200}
                        loading="lazy"
                        decoding="async"
                      />
                    ) : null}

                    {isExpanded ? (
                      <div id={detailId} className="project__detail">
                        <p>{project.detail}</p>
                      </div>
                    ) : null}
                  </div>

                  <div className="project__side">
                    <button
                      type="button"
                      className="project__toggle"
                      aria-expanded={isExpanded}
                      aria-controls={detailId}
                      onClick={() => setExpandedId(isExpanded ? null : project.id)}
                    >
                      {isExpanded ? 'Hide details' : 'View details'}
                    </button>

                    {href ? (
                      <a
                        className="project__link"
                        href={href}
                        target="_blank"
                        rel="noreferrer noopener"
                      >
                        Open project
                      </a>
                    ) : null}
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
