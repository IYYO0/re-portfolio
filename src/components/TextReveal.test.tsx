import { render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { canUseVisualMotion } from '../lib/env';
import { TextReveal } from './TextReveal';

vi.mock('../lib/env', () => ({
  canUseVisualMotion: vi.fn(() => true),
}));

const observe = vi.fn();
const disconnect = vi.fn();

beforeEach(() => {
  vi.mocked(canUseVisualMotion).mockReturnValue(true);
  observe.mockClear();
  disconnect.mockClear();
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe = observe;
      disconnect = disconnect;
      unobserve = vi.fn();
      takeRecords = () => [];
    },
  );
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('TextReveal', () => {
  it('renders an animated semantic heading with accessible text and suffix', () => {
    render(
      <TextReveal
        as="h2"
        id="about-title"
        className="section__title"
        text="Loop Log"
        suffix="."
      />,
    );

    const heading = screen.getByRole('heading', { name: 'Loop Log.' });
    expect(heading.tagName).toBe('H2');
    expect(heading).toHaveAttribute('id', 'about-title');
    expect(heading).toHaveClass('section__title', 'text-reveal');
    expect(heading.querySelectorAll('[aria-hidden="true"]')).toHaveLength(2);
    expect(heading.querySelector('.text-reveal__suffix')).toHaveTextContent('.');
    expect(observe).toHaveBeenCalledWith(heading);
  });

  it('renders a static fallback that leaves the CSS dot in charge', () => {
    vi.mocked(canUseVisualMotion).mockReturnValue(false);

    const { container } = render(
      <TextReveal
        as="h2"
        id="about-title"
        className="section__title"
        text="Loop Log"
        suffix="."
      />,
    );

    const heading = screen.getByRole('heading', { name: 'Loop Log' });
    expect(heading).toHaveTextContent(/^Loop Log$/);
    expect(heading).toHaveClass('section__title');
    expect(heading).not.toHaveClass('text-reveal');
    expect(container.querySelector('.text-reveal__suffix')).not.toBeInTheDocument();
    expect(observe).not.toHaveBeenCalled();
  });
});
