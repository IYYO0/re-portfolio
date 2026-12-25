import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from './App';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('App', () => {
  it('renders the portfolio brand', () => {
    render(<App />);
    expect(screen.getByText(/Re:Portfolio/i)).toBeInTheDocument();
  });

  it('runs the death loop, increments the counter, and unlocks the secret after 3 loops', () => {
    vi.useFakeTimers();
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    render(<App />);

    const portrait = screen.getByRole('button', { name: /restart the loop/i });

    act(() => {
      fireEvent.click(portrait);
    });
    expect(
      within(screen.getByRole('alert')).getByText(/FROM ZERO/i),
    ).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1350);
    });
    expect(screen.getByText(/LOOP 02/i)).toBeInTheDocument();
    expect(screen.queryByText(/MEMORY ECHO\s*\/\//i)).not.toBeInTheDocument();

    for (let i = 0; i < 2; i++) {
      act(() => {
        fireEvent.click(portrait);
      });
      act(() => {
        vi.advanceTimersByTime(1350);
      });
    }

    expect(screen.getByText(/LOOP 04/i)).toBeInTheDocument();
    expect(screen.getByText(/MEMORY ECHO\s*\/\//i)).toBeInTheDocument();
  });

  it('keeps the loop working with instant auto scroll when reduced motion is requested', () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches: query.includes('prefers-reduced-motion'),
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    );
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    render(<App />);

    const portrait = screen.getByRole('button', { name: /restart the loop/i });
    act(() => {
      fireEvent.click(portrait);
    });
    act(() => {
      vi.runAllTimers();
    });

    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'auto' });
    expect(screen.getByText(/LOOP 02/i)).toBeInTheDocument();
  });

  it('ignores rapid double clicks during an active death sequence', () => {
    vi.useFakeTimers();
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    render(<App />);

    const portrait = screen.getByRole('button', { name: /restart the loop/i });
    act(() => {
      fireEvent.click(portrait);
      fireEvent.click(portrait);
    });
    act(() => {
      vi.advanceTimersByTime(1350);
    });

    expect(screen.getByText(/LOOP 02/i)).toBeInTheDocument();
    expect(screen.queryByText(/LOOP 03/i)).not.toBeInTheDocument();
  });
});
