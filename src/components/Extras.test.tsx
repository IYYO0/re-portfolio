import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Stickman } from './Stickman';
import { TopMarquee } from './TopMarquee';

afterEach(() => {
  vi.useRealTimers();
});

describe('TopMarquee', () => {
  it('renders a decorative running strip with a readable summary', () => {
    const { container } = render(<TopMarquee />);

    expect(container.querySelector('.top-marquee__track')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    expect(container.querySelectorAll('.top-marquee__group')).toHaveLength(2);
    expect(container.querySelectorAll('.top-marquee__item').length).toBeGreaterThanOrEqual(24);
    expect(container.querySelector('.top-marquee .sr-only')).toHaveTextContent(
      /still building/i,
    );
  });
});

describe('Stickman', () => {
  it('animates briefly when poked', () => {
    vi.useFakeTimers();
    render(<Stickman />);

    const button = screen.getByRole('button', { name: /poke the stickman/i });
    expect(button).not.toHaveClass('stickman--poked');

    act(() => {
      fireEvent.click(button);
    });
    expect(button).toHaveClass('stickman--poked');

    act(() => {
      vi.advanceTimersByTime(650);
    });
    expect(button).not.toHaveClass('stickman--poked');
  });
});
