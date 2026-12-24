import { useId, useState } from 'react';
import { profile } from '../data/profile';

function safeProjectHref(href?: string): string | undefined {
  return href && href.startsWith('https://') ? href : undefined;
}

export function Projects() {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const baseId = useId();

  return (
    <section id="projects" className="section projects" aria-labelledby="projects-title">
      <div className="section__inner">
        <div className="projects__head">
          <h2 id="projects-title" className="section__title">
            Trials
          </h2>
          <p className="projects__lead">
            A few selected builds. Open a trial to read the decision behind it.
          </p>
        </div>

        <div className="projects__list">
          {profile.projects.map((project) => {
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
      </div>
    </section>
  );
}
