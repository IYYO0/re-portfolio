import { render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LoopSound } from './LoopSound';

beforeEach(() => {
  vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
  vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('LoopSound', () => {
  it('preloads the hidden loop sound without playing it while idle', () => {
    const { container } = render(<LoopSound phase="idle" />);
    const audio = container.querySelector('audio');

    expect(audio).toHaveAttribute('src', '/audio/return-by-death-season-4.mp3');
    expect(audio).toHaveAttribute('preload', 'auto');
    expect(audio).toHaveAttribute('aria-hidden', 'true');
    expect(vi.mocked(HTMLMediaElement.prototype.play)).not.toHaveBeenCalled();
  });

  it('keeps playing after FROM ZERO and rewind finish', () => {
    const play = vi.mocked(HTMLMediaElement.prototype.play);
    const pause = vi.mocked(HTMLMediaElement.prototype.pause);
    const { container, rerender } = render(<LoopSound phase="idle" />);
    const audio = container.querySelector('audio') as HTMLAudioElement;
    audio.currentTime = 4;

    rerender(<LoopSound phase="dying" />);

    expect(audio.currentTime).toBe(0);
    expect(play).toHaveBeenCalledTimes(1);

    rerender(<LoopSound phase="rewinding" />);
    rerender(<LoopSound phase="idle" />);

    expect(pause).not.toHaveBeenCalled();
    expect(container.querySelector('audio')).toBe(audio);
  });

  it('restarts the sound on a later loop', () => {
    const play = vi.mocked(HTMLMediaElement.prototype.play);
    const { rerender } = render(<LoopSound phase="idle" />);

    rerender(<LoopSound phase="dying" />);
    rerender(<LoopSound phase="rewinding" />);
    rerender(<LoopSound phase="idle" />);
    rerender(<LoopSound phase="dying" />);

    expect(play).toHaveBeenCalledTimes(2);
  });

  it('skips playback when reduced motion is requested', () => {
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

    render(<LoopSound phase="dying" />);

    expect(vi.mocked(HTMLMediaElement.prototype.play)).not.toHaveBeenCalled();
  });
});
