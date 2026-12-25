import { profile } from '../data/profile';

function safeHref(href?: string): string | undefined {
  return href && href.startsWith('https://') ? href : undefined;
}

export function Archive() {
  const repositories = profile.repositories.filter((repo) => safeHref(repo.href));

  if (repositories.length === 0) return null;

  return (
    <section id="archive" className="section archive" aria-labelledby="archive-title">
      <div className="section__inner">
        <div className="archive__head">
          <div className="section__heading">
            <h2 id="archive-title" className="section__title">
              Archive
            </h2>
          </div>
          <p className="archive__lead">
            Smaller builds and earlier experiments, kept public on GitHub.
          </p>
        </div>

        <ul className="archive__list">
          {repositories.map((repo) => {
            const href = safeHref(repo.href)!;
            const live = safeHref(repo.live);

            return (
              <li key={repo.title} className="archive__item">
                <div className="archive__main">
                  <h3 className="archive__title">
                    <a href={href} target="_blank" rel="noreferrer noopener">
                      {repo.title}
                    </a>
                  </h3>
                  <p className="archive__desc">{repo.description}</p>
                </div>

                <div className="archive__meta">
                  <span className="archive__lang">{repo.language}</span>
                  {live ? (
                    <a
                      className="archive__live"
                      href={live}
                      target="_blank"
                      rel="noreferrer noopener"
                    >
                      Live site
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
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
