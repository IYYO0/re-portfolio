import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useReturnByDeath } from './useReturnByDeath';

afterEach(() => vi.useRealTimers());

describe('useReturnByDeath', () => {
  it('moves through dying -> rewinding -> idle and increments once', () => {
    vi.useFakeTimers();
    const onCheckpoint = vi.fn();
    const { result } = renderHook(() => useReturnByDeath({ onCheckpoint }));

    act(() => result.current.triggerDeath());
    expect(result.current.phase).toBe('dying');
    expect(onCheckpoint).not.toHaveBeenCalled();

    act(() => vi.advanceTimersByTime(2000));
    expect(onCheckpoint).toHaveBeenCalledTimes(1);
    expect(result.current.phase).toBe('rewinding');
    expect(result.current.loopCount).toBe(0);

    act(() => vi.advanceTimersByTime(1000));
    expect(result.current.phase).toBe('idle');
    expect(result.current.loopCount).toBe(1);
  });

  it('ignores a second trigger during an active death sequence', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useReturnByDeath());

    act(() => {
      result.current.triggerDeath();
      result.current.triggerDeath();
    });
    act(() => vi.advanceTimersByTime(3000));
    expect(result.current.loopCount).toBe(1);
  });

  it('unlocks the secret after 3 completed loops', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useReturnByDeath());

    for (let i = 0; i < 3; i++) {
      act(() => result.current.triggerDeath());
      act(() => vi.advanceTimersByTime(3000));
    }

    expect(result.current.loopCount).toBe(3);
    expect(result.current.secretUnlocked).toBe(true);
  });

  it('cleans up pending timers on unmount', () => {
    vi.useFakeTimers();
    const { result, unmount } = renderHook(() => useReturnByDeath());
    act(() => result.current.triggerDeath());
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
