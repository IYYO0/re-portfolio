import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ThemeToggle } from './ThemeToggle';

afterEach(() => {
  document.documentElement.className = '';
  document.documentElement.style.cssText = '';
  window.localStorage.clear();
  Reflect.deleteProperty(document, 'startViewTransition');
  vi.restoreAllMocks();
});

describe('ThemeToggle', () => {
  it('starts the circle reveal from the button before the snapshot is taken', async () => {
    const user = userEvent.setup();
    let finishTransition: () => void = () => {};
    const finished = new Promise<void>((resolve) => {
      finishTransition = resolve;
    });
    const transition = {
      ready: Promise.resolve(),
      finished,
      skipTransition: vi.fn(),
    };
    const startViewTransition = vi.fn((update: () => void) => {
      expect(document.documentElement).toHaveClass('theme-transitioning');
      expect(document.documentElement.style.getPropertyValue('--theme-origin-x')).toBe('125px');
      expect(document.documentElement.style.getPropertyValue('--theme-origin-y')).toBe('65px');
      expect(document.documentElement.style.getPropertyValue('--theme-reveal-radius')).toMatch(
        /^\d+px$/,
      );
      update();
      return transition;
    });
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      value: startViewTransition,
    });

    render(<ThemeToggle />);
    const toggle = screen.getByRole('switch');
    vi.spyOn(toggle, 'getBoundingClientRect').mockReturnValue({
      x: 100,
      y: 50,
      left: 100,
      top: 50,
      right: 150,
      bottom: 80,
      width: 50,
      height: 30,
      toJSON: () => ({}),
    });

    await user.click(toggle);

    expect(startViewTransition).toHaveBeenCalledTimes(1);
    expect(toggle).toHaveTextContent('lights on');
    expect(toggle).toHaveAttribute('aria-checked', 'true');
    expect(document.documentElement).toHaveClass('dark', 'theme-transitioning');
    expect(document.documentElement.style.getPropertyValue('--theme-origin-y')).toBe('65px');

    await act(async () => {
      finishTransition();
      await finished;
    });

    await waitFor(() => {
      expect(document.documentElement).not.toHaveClass('theme-transitioning');
    });
    expect(document.documentElement.style.getPropertyValue('--theme-origin-x')).toBe('');
  });

  it('toggles immediately when view transitions are unavailable', async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);
    const toggle = screen.getByRole('switch');

    await user.click(toggle);

    expect(toggle).toHaveTextContent('lights on');
    expect(document.documentElement).toHaveClass('dark');
  });
});
