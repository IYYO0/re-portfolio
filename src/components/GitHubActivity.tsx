import { profile } from '../data/profile';
import {
  GITHUB_SNAPSHOT,
  buildCalendarCells,
  monthLabelColumns,
} from '../data/github';

const CELLS = buildCalendarCells();
const MONTHS = monthLabelColumns();

function formatSnapshotDate(isoDate: string) {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

const snapshotEnd = (() => {
  const end = new Date(`${GITHUB_SNAPSHOT.startDate}T00:00:00Z`);
  end.setUTCDate(end.getUTCDate() + GITHUB_SNAPSHOT.counts.length - 1);
  return end.toISOString().slice(0, 10);
})();

const heatmapLabel = `Contribution heatmap for ${GITHUB_SNAPSHOT.username}: ${GITHUB_SNAPSHOT.contributions} contributions across ${GITHUB_SNAPSHOT.activeDays} active days, from ${formatSnapshotDate(GITHUB_SNAPSHOT.startDate)} to ${formatSnapshotDate(snapshotEnd)} (snapshot ${formatSnapshotDate(GITHUB_SNAPSHOT.capturedAt)}).`;

export function GitHubActivity() {
  return (
    <section id="activity" className="section activity" aria-labelledby="activity-title">
      <div className="section__inner">
        <div className="gh-card" id="github-card">
          <h2 className="sr-only" id="activity-title">
            GitHub activity and contact
          </h2>

          <div className="gh-card__calendar">
            <div
              className="gh-calendar-scroll"
              tabIndex={0}
              role="group"
              aria-label="Scrollable contribution calendar"
            >
              <div className="gh-calendar-inner">
                <div className="gh-months" id="heatmap-months" aria-hidden="true">
                  {MONTHS.map(({ label, week }) => (
                    <span
                      key={label}
                      className="gh-month"
                      style={{ gridColumn: `${week + 1} / span 4` }}
                    >
                      {label}
                    </span>
                  ))}
                </div>
                <div className="gh-heatmap" id="heatmap" role="img" aria-label={heatmapLabel}>
                  {CELLS.map(({ index, date, count, level, inSnapshot }) => (
                    <span
                      key={date}
                      className={`gh-cell lvl-${level}`}
                      data-index={index}
                      data-level={level}
                      data-count={count}
                      data-date={date}
                      data-outside={inSnapshot ? undefined : 'true'}
                      title={
                        inSnapshot
                          ? `${formatSnapshotDate(date)} — ${count} contribution${count === 1 ? '' : 's'}`
                          : undefined
                      }
                      aria-hidden="true"
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="gh-card__summary">
            <p className="gh-contributions">
              <strong>{GITHUB_SNAPSHOT.contributions}</strong> contributions in the last year on{' '}
              <a
                className="gh-handle"
                href={`https://github.com/${GITHUB_SNAPSHOT.username}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                @{GITHUB_SNAPSHOT.username}
              </a>
            </p>
            <div className="gh-legend" aria-hidden="true">
              <span>less</span>
              <i className="lvl-0" />
              <i className="lvl-1" />
              <i className="lvl-2" />
              <i className="lvl-3" />
              <i className="lvl-4" />
              <span>more</span>
            </div>
          </div>

          <div className="gh-divider" aria-hidden="true" />

          <div className="gh-card__cta">
            <p className="gh-cta__text">Building something? Let&apos;s talk.</p>
            <div className="gh-cta__actions">
              <a
                className="gh-btn gh-btn--primary"
                href={`mailto:${profile.email}?subject=Intro%20call`}
              >
                <svg className="gh-btn__icon" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3.25" y="5" width="17.5" height="16" rx="2.5" />
                  <path d="M8 3v4M16 3v4M3.25 10h17.5" />
                </svg>
                Book an intro call
              </a>
              <a className="gh-btn gh-btn--ghost" href={`mailto:${profile.email}`}>
                <svg className="gh-btn__icon" viewBox="0 0 24 24" aria-hidden="true">
                  <rect x="3.25" y="5.25" width="17.5" height="13.5" rx="2.5" />
                  <path d="m4 7 8 6 8-6" />
                </svg>
                Send an email
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
