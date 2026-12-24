import { render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CursorSigil } from './CursorSigil';
import { Reveal } from './Reveal';

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

function mockMatchMedia({ reduced, finePointer }: { reduced: boolean; finePointer: boolean }) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn((query: string) => ({
      matches: query.includes('prefers-reduced-motion')
        ? reduced
        : query.includes('hover') && query.includes('pointer: fine')
          ? finePointer
          : false,
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  );
}

class ImmediateIntersectionObserver {
  private callback: IntersectionObserverCallback;
  private readonly reachesThreshold: boolean;
  root = null;
  rootMargin = '';
  thresholds: number[] = [];

  constructor(callback: IntersectionObserverCallback, options?: IntersectionObserverInit) {
    this.callback = callback;
    const rawThreshold = options?.threshold ?? 0;
    const threshold = Array.isArray(rawThreshold)
      ? Math.min(...rawThreshold)
      : rawThreshold;
    this.reachesThreshold = threshold <= 0.01;
    this.thresholds = Array.isArray(rawThreshold) ? rawThreshold : [rawThreshold];
  }

  observe(target: Element) {
    if (!this.reachesThreshold) return;
    this.callback(
      [{ isIntersecting: true, intersectionRatio: 0.01, target } as IntersectionObserverEntry],
      this as unknown as IntersectionObserver,
    );
  }

  unobserve() {}
  disconnect() {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}

describe('Reveal', () => {
  it('renders children immediately and plainly under reduced motion', () => {
    mockMatchMedia({ reduced: true, finePointer: false });
    const { container } = render(
      <Reveal>
        <p>hello</p>
      </Reveal>,
    );

    expect(screen.getByText('hello')).toBeVisible();
    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper.style.opacity).not.toBe('0');
    expect(wrapper.style.transform).not.toContain('translate');
  });

  it('reveals tall content even at a tiny visible intersection ratio', async () => {
    mockMatchMedia({ reduced: false, finePointer: false });
    vi.stubGlobal('IntersectionObserver', ImmediateIntersectionObserver);
    const { container } = render(
      <Reveal>
        <p>hello</p>
      </Reveal>,
    );

    await waitFor(() =>
      expect(container.firstElementChild).toHaveAttribute('data-revealed', 'true'),
    );
  });
});

describe('CursorSigil', () => {
  it('renders purely decorative, non-interactive content on fine-pointer desktops', () => {
    mockMatchMedia({ reduced: false, finePointer: true });
    const { container } = render(<CursorSigil />);

    const sigil = container.firstElementChild;
    expect(sigil).not.toBeNull();
    expect(sigil).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('stays out of the DOM when reduced motion is requested', () => {
    mockMatchMedia({ reduced: true, finePointer: true });
    const { container } = render(<CursorSigil />);
    expect(container).toBeEmptyDOMElement();
  });
});
