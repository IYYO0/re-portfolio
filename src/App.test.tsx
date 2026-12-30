import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

beforeEach(() => {
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
});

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
      vi.advanceTimersByTime(3000);
    });
    expect(screen.getByText(/LOOP 02/i)).toBeInTheDocument();
    expect(screen.queryByText(/MEMORY ECHO\s*\/\//i)).not.toBeInTheDocument();

    for (let i = 0; i < 2; i++) {
      act(() => {
        fireEvent.click(portrait);
      });
      act(() => {
        vi.advanceTimersByTime(3000);
      });
    }

    expect(screen.getByText(/LOOP 04/i)).toBeInTheDocument();
    expect(screen.getByText(/MEMORY ECHO\s*\/\//i)).toBeInTheDocument();
  });

  it('holds the FROM ZERO overlay longer before rewinding', () => {
    vi.useFakeTimers();
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    render(<App />);

    const portrait = screen.getByRole('button', { name: /restart the loop/i });
    act(() => {
      fireEvent.click(portrait);
    });

    act(() => {
      vi.advanceTimersByTime(1900);
    });

    expect(screen.getByRole('alert')).toHaveTextContent(/FROM ZERO/i);
    expect(screen.queryByText(/LOOP 02/i)).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1100);
    });

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByText(/LOOP 02/i)).toBeInTheDocument();
  });

  it('keeps the overlay mounted through the rewind fade before unmounting', () => {
    vi.useFakeTimers();
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    render(<App />);

    const portrait = screen.getByRole('button', { name: /restart the loop/i });
    act(() => {
      fireEvent.click(portrait);
    });

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(screen.getByRole('alert')).toHaveClass('death-overlay--rewinding');

    act(() => {
      vi.advanceTimersByTime(800);
    });
    expect(screen.getByRole('alert')).toHaveClass('death-overlay--rewinding');

    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByText(/LOOP 02/i)).toBeInTheDocument();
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

  it('keeps the loop sound playing after the FROM ZERO overlay ends', () => {
    vi.useFakeTimers();
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    render(<App />);

    const play = vi.mocked(HTMLMediaElement.prototype.play);
    const pause = vi.mocked(HTMLMediaElement.prototype.pause);
    const portrait = screen.getByRole('button', { name: /restart the loop/i });

    act(() => {
      fireEvent.click(portrait);
    });

    expect(play).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('alert')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(pause).not.toHaveBeenCalled();
    expect(document.querySelector('audio')).toHaveAttribute(
      'src',
      '/audio/return-by-death-season-4.mp3',
    );
  });

  it('restarts the loop after the stickman loses all its body parts', () => {
    vi.useFakeTimers();
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
    const { container } = render(<App />);

    const stickman = screen.getByRole('button', { name: /say hi to the stickman/i });
    const partCount = container.querySelectorAll('.stickman__part').length;

    act(() => {
      for (let i = 0; i < partCount; i++) {
        fireEvent.click(stickman);
      }
    });

    expect(container.querySelectorAll('.stickman__part--gone')).toHaveLength(partCount);
    expect(screen.getByRole('alert')).toHaveTextContent(/FROM ZERO/i);

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(screen.getByText(/LOOP 02/i)).toBeInTheDocument();
    expect(container.querySelectorAll('.stickman__part--gone')).toHaveLength(0);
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
      vi.advanceTimersByTime(3000);
    });

    expect(screen.getByText(/LOOP 02/i)).toBeInTheDocument();
    expect(screen.queryByText(/LOOP 03/i)).not.toBeInTheDocument();
  });
});
