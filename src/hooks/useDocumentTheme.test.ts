import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { useDocumentTheme } from './useDocumentTheme';

function resetDocumentTheme() {
  document.documentElement.classList.remove('light', 'dark');
}

beforeEach(resetDocumentTheme);
afterEach(resetDocumentTheme);

describe('useDocumentTheme', () => {
  it('defaults to light when the root has no theme class', () => {
    const { result } = renderHook(() => useDocumentTheme());
    expect(result.current).toBe('light');
  });

  it('follows root theme class changes with a MutationObserver', async () => {
    document.documentElement.classList.add('dark');
    const { result, unmount } = renderHook(() => useDocumentTheme());
    expect(result.current).toBe('dark');

    await act(async () => {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
      await Promise.resolve();
    });
    expect(result.current).toBe('light');

    await act(async () => {
      document.documentElement.classList.add('dark');
      await Promise.resolve();
    });
    expect(result.current).toBe('dark');

    unmount();
  });
});
