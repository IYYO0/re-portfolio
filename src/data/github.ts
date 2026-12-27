// Static snapshot of IYYO0's public GitHub data captured on 2026-12-27.
// Nothing is fetched at runtime; the contribution calendar is rendered from
// this public snapshot.

export const GITHUB_SNAPSHOT = {
  username: 'IYYO0',
  capturedAt: '2026-12-27',
  publicRepos: 9,
  stars: 3,
  contributions: 82,
  commits: 74,
  pullRequests: 1,
  activeDays: 23,
  busiestDay: 14,
  startDate: '2025-12-28',
  counts: [
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 6, 0, 0, 0, 0, 0, 0, 0, 5, 0, 1, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 5, 2, 1, 0, 0, 0, 3, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 0, 3, 1, 0, 0, 0, 0, 0, 2, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 0, 14, 2, 4, 2, 10, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 0, 0, 0, 1, 1, 3, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
    0, 0, 0, 4, 0, 0, 0, 0, 0, 0, 4, 0, 0, 2, 0, 0, 0, 0, 0, 0,
    0, 3, 0, 0, 0,
  ],
} as const;

export const CALENDAR_WEEKS = 53;
export const CALENDAR_DAYS = CALENDAR_WEEKS * 7;
export const MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export type ContributionLevel = 0 | 1 | 2 | 3 | 4;

export interface CalendarCell {
  index: number;
  date: string;
  count: number;
  level: ContributionLevel;
  inSnapshot: boolean;
}

export interface MonthLabel {
  label: (typeof MONTH_NAMES)[number];
  week: number;
}

export function contributionLevel(count: number): ContributionLevel {
  if (!Number.isFinite(count) || count <= 0) return 0;
  if (count === 1) return 1;
  if (count <= 3) return 2;
  if (count <= 6) return 3;
  return 4;
}

// The snapshot starts on Sunday 28 Dec 2025, so 53 full weeks starting there
// line up with the 2026 calendar and leave 6 trailing out-of-snapshot days.
export function buildCalendarCells(): CalendarCell[] {
  const start = new Date(`${GITHUB_SNAPSHOT.startDate}T00:00:00Z`);
  const cells: CalendarCell[] = [];

  for (let index = 0; index < CALENDAR_DAYS; index += 1) {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + index);
    const inSnapshot = index < GITHUB_SNAPSHOT.counts.length;
    const count = inSnapshot ? GITHUB_SNAPSHOT.counts[index] : 0;
    cells.push({
      index,
      date: date.toISOString().slice(0, 10),
      count,
      level: contributionLevel(count),
      inSnapshot,
    });
  }

  return cells;
}

export function monthLabelColumns(): MonthLabel[] {
  const start = new Date(`${GITHUB_SNAPSHOT.startDate}T00:00:00Z`);
  const year = Number(GITHUB_SNAPSHOT.capturedAt.slice(0, 4));

  return MONTH_NAMES.map((label, month) => {
    const firstOfMonth = new Date(Date.UTC(year, month, 1));
    const offsetDays = Math.round((firstOfMonth.getTime() - start.getTime()) / 86400000);
    return {
      label,
      week: Math.floor(offsetDays / 7),
    };
  });
}
