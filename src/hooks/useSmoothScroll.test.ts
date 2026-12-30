import { renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { canUseVisualMotion } from '../lib/env';
import { scrollToPageTop, useSmoothScroll } from './useSmoothScroll';

const mocks = vi.hoisted(() => {
  type Instance = {
    options: Record<string, unknown>;
    on: ReturnType<typeof vi.fn>;
    off: ReturnType<typeof vi.fn>;
    raf: ReturnType<typeof vi.fn>;
    scrollTo: ReturnType<typeof vi.fn>;
    destroy: ReturnType<typeof vi.fn>;
  };

  return {
    instances: [] as Instance[],
    tickerAdd: vi.fn(),
    tickerRemove: vi.fn(),
    lagSmoothing: vi.fn(),
    scrollTriggerUpdate: vi.fn(),
  };
});

vi.mock('lenis', () => ({
  default: class MockLenis {
    options: Record<string, unknown>;
    on = vi.fn();
    off = vi.fn();
    raf = vi.fn();
    scrollTo = vi.fn();
    destroy = vi.fn();

    constructor(options: Record<string, unknown>) {
      this.options = options;
      mocks.instances.push(this);
    }
  },
}));

vi.mock('../lib/gsap', () => ({
  gsap: {
    ticker: {
      add: mocks.tickerAdd,
      remove: mocks.tickerRemove,
      lagSmoothing: mocks.lagSmoothing,
    },
  },
  ScrollTrigger: {
    update: mocks.scrollTriggerUpdate,
  },
}));

vi.mock('../lib/env', () => ({
  canUseVisualMotion: vi.fn(() => true),
}));

beforeEach(() => {
  vi.clearAllMocks();
  mocks.instances.length = 0;
  vi.mocked(canUseVisualMotion).mockReturnValue(true);
  document.body.innerHTML = '';
  window.history.replaceState(null, '', '/');
});

afterEach(() => {
  document.body.innerHTML = '';
});

describe('useSmoothScroll', () => {
  it('stays off when disabled or visual motion is unavailable', () => {
    const { rerender } = renderHook(({ enabled }) => useSmoothScroll(enabled), {
      initialProps: { enabled: false },
    });
    expect(mocks.instances).toHaveLength(0);

    vi.mocked(canUseVisualMotion).mockReturnValue(false);
    rerender({ enabled: true });
    expect(mocks.instances).toHaveLength(0);
  });

  it('drives Lenis from GSAP and disposes everything on cleanup', () => {
    const { unmount } = renderHook(() => useSmoothScroll(true));

    expect(mocks.instances).toHaveLength(1);
    const lenis = mocks.instances[0];
    expect(lenis.options).toMatchObject({
      autoRaf: false,
      smoothWheel: true,
      lerp: 0.085,
      wheelMultiplier: 1,
      anchors: false,
      respectReducedMotion: true,
    });
    expect(mocks.tickerAdd).toHaveBeenCalledTimes(1);
    expect(mocks.lagSmoothing).toHaveBeenCalledWith(0);

    const scrollListener = lenis.on.mock.calls.find(([event]) => event === 'scroll')?.[1];
    expect(scrollListener).toBeTypeOf('function');
    scrollListener();
    expect(mocks.scrollTriggerUpdate).toHaveBeenCalled();

    const tick = mocks.tickerAdd.mock.calls[0][0] as (time: number) => void;
    tick(2.5);
    expect(lenis.raf).toHaveBeenCalledWith(2500);

    unmount();
    expect(lenis.off).toHaveBeenCalledWith('scroll', scrollListener);
    expect(mocks.tickerRemove).toHaveBeenCalledWith(tick);
    expect(mocks.lagSmoothing).toHaveBeenLastCalledWith(500, 33);
    expect(lenis.destroy).toHaveBeenCalled();
  });

  it('smooth-scrolls internal anchors and keeps the hash in sync', () => {
    document.body.innerHTML = `
      <a id="nav-link" href="#about"><span id="label">About</span></a>
      <section id="about"></section>
    `;
    const pushState = vi.spyOn(window.history, 'pushState');
    renderHook(() => useSmoothScroll(true));

    const click = new MouseEvent('click', { bubbles: true, cancelable: true, button: 0 });
    document.getElementById('label')!.dispatchEvent(click);

    expect(click.defaultPrevented).toBe(true);
    expect(mocks.instances[0].scrollTo).toHaveBeenCalledWith(
      document.getElementById('about'),
      {
        duration: 1.15,
        easing: expect.any(Function),
      },
    );
    const easing = mocks.instances[0].scrollTo.mock.calls[0][1].easing as (
      t: number,
    ) => number;
    expect(easing(0)).toBe(0);
    expect(easing(0.5)).toBe(0.5);
    expect(easing(1)).toBe(1);
    expect(pushState).toHaveBeenCalledWith(null, '', '#about');
  });

  it('returns to the page top through Lenis when active, then falls back natively', () => {
    const { unmount } = renderHook(() => useSmoothScroll(true));
    const lenis = mocks.instances[0];
    const nativeScroll = vi.spyOn(window, 'scrollTo').mockImplementation(() => {});

    scrollToPageTop(false);
    expect(lenis.scrollTo).toHaveBeenLastCalledWith(0, {
      immediate: false,
      duration: 1.15,
      easing: expect.any(Function),
    });
    scrollToPageTop(true);
    expect(lenis.scrollTo).toHaveBeenLastCalledWith(0, {
      immediate: true,
    });

    unmount();
    scrollToPageTop(false);
    expect(nativeScroll).toHaveBeenLastCalledWith({ top: 0, behavior: 'smooth' });
    scrollToPageTop(true);
    expect(nativeScroll).toHaveBeenLastCalledWith({ top: 0, behavior: 'auto' });
  });
});
