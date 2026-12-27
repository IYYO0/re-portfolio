import { describe, expect, it } from 'vitest';
import {
  CALENDAR_DAYS,
  GITHUB_SNAPSHOT,
  buildCalendarCells,
  contributionLevel,
  monthLabelColumns,
} from './github';

describe('GitHub contribution snapshot', () => {
  it('tracks the real public snapshot totals', () => {
    expect(GITHUB_SNAPSHOT.username).toBe('IYYO0');
    expect(GITHUB_SNAPSHOT.capturedAt).toBe('2026-12-27');
    const counts: readonly number[] = GITHUB_SNAPSHOT.counts;
    expect(counts).toHaveLength(365);
    expect(counts.reduce((sum, count) => sum + count, 0)).toBe(82);
    expect(counts.filter((count) => count > 0)).toHaveLength(23);
    expect(counts.reduce((max, count) => Math.max(max, count), 0)).toBe(14);
  });

  it('builds a 53-week calendar with honest out-of-snapshot days', () => {
    const cells = buildCalendarCells();

    expect(CALENDAR_DAYS).toBe(371);
    expect(cells).toHaveLength(371);
    expect(cells[0].date).toBe('2025-12-28');
    expect(cells[364].date).toBe('2026-12-27');
    expect(cells[370].date).toBe('2027-01-02');
    expect(cells.filter((cell) => cell.inSnapshot)).toHaveLength(365);
    expect(cells.filter((cell) => !cell.inSnapshot)).toHaveLength(6);
    expect(cells.filter((cell) => !cell.inSnapshot).every((cell) => cell.count === 0)).toBe(true);
    expect(cells.reduce((sum, cell) => sum + cell.count, 0)).toBe(82);
    expect(cells.filter((cell) => cell.count > 0)).toHaveLength(23);
    expect(cells.every((cell) => cell.level === contributionLevel(cell.count))).toBe(true);
  });

  it('maps counts onto five intensity steps', () => {
    expect([0, 1, 2, 3, 4, 6, 7, 14].map(contributionLevel)).toEqual([0, 1, 2, 2, 3, 3, 4, 4]);
  });

  it('aligns month labels to the 2026 week columns', () => {
    expect(monthLabelColumns()).toEqual([
      { label: 'Jan', week: 0 },
      { label: 'Feb', week: 5 },
      { label: 'Mar', week: 9 },
      { label: 'Apr', week: 13 },
      { label: 'May', week: 17 },
      { label: 'Jun', week: 22 },
      { label: 'Jul', week: 26 },
      { label: 'Aug', week: 30 },
      { label: 'Sep', week: 35 },
      { label: 'Oct', week: 39 },
      { label: 'Nov', week: 44 },
      { label: 'Dec', week: 48 },
    ]);
  });
});
