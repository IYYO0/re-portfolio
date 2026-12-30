import {
  GITHUB_SNAPSHOT,
  buildCalendarCells,
  monthLabelColumns,
} from '../data/github';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { canUseVisualMotion } from '../lib/env';
import CountUp from './reactbits/CountUp/CountUp';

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
  const prefersReducedMotion = usePrefersReducedMotion();
  const animateCount = !prefersReducedMotion && canUseVisualMotion();

  return (
    <section id="activity" className="section activity" aria-labelledby="activity-title">
      <div className="section__inner">
        <div className="gh-card" id="github-card">
          <h2 className="sr-only" id="activity-title">
            GitHub activity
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
              <strong>
                {animateCount ? (
                  <CountUp
                    from={0}
                    to={GITHUB_SNAPSHOT.contributions}
                    duration={1.4}
                    delay={0.1}
                    easing="easeOut"
                    trigger="view"
                  />
                ) : (
                  GITHUB_SNAPSHOT.contributions
                )}
              </strong>{' '}
              contributions in the last year on{' '}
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

        </div>
      </div>
    </section>
  );
}
