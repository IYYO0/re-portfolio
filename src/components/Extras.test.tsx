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
  it('loses one body part and pokes briefly on each click', () => {
    vi.useFakeTimers();
    const onRestart = vi.fn();
    const { container } = render(<Stickman onRestart={onRestart} phase="idle" />);

    const button = screen.getByRole('button', { name: /say hi to the stickman/i });
    expect(container.querySelectorAll('.stickman__part')).toHaveLength(6);
    expect(container.querySelectorAll('.stickman__part--gone')).toHaveLength(0);
    expect(button).toHaveAttribute('data-parts-left', '6');
    expect(button).not.toHaveClass('stickman--poked');

    act(() => {
      fireEvent.click(button);
    });
    expect(button).toHaveClass('stickman--poked');
    expect(button).toHaveAttribute('data-parts-left', '5');
    expect(container.querySelectorAll('.stickman__part--gone')).toHaveLength(1);
    expect(onRestart).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(650);
    });
    expect(button).not.toHaveClass('stickman--poked');
    expect(onRestart).not.toHaveBeenCalled();
  });

  it('shows hurt reactions instead of a remaining-parts counter', () => {
    const onRestart = vi.fn();
    const { container } = render(<Stickman onRestart={onRestart} phase="idle" />);
    const button = screen.getByRole('button', { name: /say hi to the stickman/i });
    const note = container.querySelector('.stickman__note');
    const reactions = [
      'say hi!',
      'ouch!',
      'aakh!',
      'ow ow!',
      'stop it!',
      'not the head!',
      'from zero',
    ];

    reactions.forEach((reaction) => {
      expect(note).toHaveTextContent(reaction);
      fireEvent.click(button);
    });
  });

  it('triggers the loop restart on the last part and restores itself when idle', () => {
    const onRestart = vi.fn();
    const { container, rerender } = render(
      <Stickman onRestart={onRestart} phase="idle" />,
    );
    const button = screen.getByRole('button', { name: /say hi to the stickman/i });
    const partCount = container.querySelectorAll('.stickman__part').length;
    const head = container.querySelector('.stickman__part[data-part="head"]');

    for (let i = 0; i < partCount - 1; i++) {
      fireEvent.click(button);
    }

    expect(head).not.toHaveClass('stickman__part--gone');
    expect(container.querySelectorAll('.stickman__part--gone')).toHaveLength(partCount - 1);
    expect(onRestart).not.toHaveBeenCalled();

    fireEvent.click(button);

    expect(head).toHaveClass('stickman__part--gone');
    expect(container.querySelectorAll('.stickman__part--gone')).toHaveLength(partCount);
    expect(button).toHaveAttribute('data-parts-left', '0');
    expect(onRestart).toHaveBeenCalledTimes(1);

    rerender(<Stickman onRestart={onRestart} phase="dying" />);
    expect(button).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(button);
    expect(onRestart).toHaveBeenCalledTimes(1);

    rerender(<Stickman onRestart={onRestart} phase="rewinding" />);
    rerender(<Stickman onRestart={onRestart} phase="idle" />);

    expect(container.querySelectorAll('.stickman__part--gone')).toHaveLength(0);
    expect(button).toHaveAttribute('data-parts-left', String(partCount));
    expect(button).not.toHaveAttribute('aria-disabled');
  });
});
