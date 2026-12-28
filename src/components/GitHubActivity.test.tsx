import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { GitHubActivity } from './GitHubActivity';

describe('GitHubActivity', () => {
  it('renders the real 53-week contribution grid and summary', () => {
    const { container } = render(<GitHubActivity />);
    const cells = [...container.querySelectorAll<HTMLElement>('.gh-cell')];

    expect(cells).toHaveLength(371);
    expect(cells.filter((cell) => cell.dataset.outside === 'true')).toHaveLength(6);
    expect(cells.filter((cell) => Number(cell.dataset.count) > 0)).toHaveLength(23);
    expect(cells.reduce((sum, cell) => sum + Number(cell.dataset.count), 0)).toBe(82);
    expect(Math.max(...cells.map((cell) => Number(cell.dataset.count)))).toBe(14);
    expect(cells.some((cell) => cell.title.includes('14 contributions'))).toBe(true);

    const summary = screen.getByText(/contributions in the last year on/i);
    expect(summary.textContent?.replace(/\s+/g, ' ')).toBe(
      '82 contributions in the last year on @IYYO0',
    );
    const handle = screen.getByRole('link', { name: '@IYYO0' });
    expect(handle).toHaveAttribute('href', 'https://github.com/IYYO0');
    expect(handle).toHaveAttribute('target', '_blank');
    expect(handle.getAttribute('rel')).toContain('noopener');
    expect(handle.getAttribute('rel')).toContain('noreferrer');

    const heatmap = screen.getByRole('img', { name: /contribution heatmap/i });
    expect(heatmap).toHaveAttribute(
      'aria-label',
      expect.stringContaining('82 contributions across 23 active days'),
    );
  });

  it('renders month labels and the legend without a work CTA', () => {
    const { container } = render(<GitHubActivity />);
    const months = [...container.querySelectorAll<HTMLElement>('.gh-month')];

    expect(months.map((month) => month.textContent)).toEqual([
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
    ]);
    expect(months[0].style.gridColumn).toBe('1 / span 4');
    expect(months[1].style.gridColumn).toBe('6 / span 4');
    expect(months[11].style.gridColumn).toBe('49 / span 4');

    const legend = container.querySelector('.gh-legend')!;
    expect(legend.querySelectorAll('i')).toHaveLength(5);
    expect(legend.textContent).toContain('less');
    expect(legend.textContent).toContain('more');

    expect(screen.queryByText("Building something? Let's talk.")).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /book an intro call/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /send an email/i })).not.toBeInTheDocument();
    expect(screen.getAllByRole('link')).toHaveLength(1);
  });
});
