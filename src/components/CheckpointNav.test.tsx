import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { CheckpointNav } from './CheckpointNav';

const observed: Element[] = [];
let observerCallback: IntersectionObserverCallback | undefined;

class SpyIntersectionObserver {
  root = null;
  rootMargin = '';
  thresholds = [];

  constructor(callback: IntersectionObserverCallback) {
    observerCallback = callback;
  }

  observe(target: Element) {
    observed.push(target);
  }

  unobserve() {}
  disconnect() {}
  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }
}

afterEach(() => {
  vi.unstubAllGlobals();
  observed.length = 0;
  observerCallback = undefined;
});

function renderNavWithSections() {
  return render(
    <>
      <CheckpointNav />
      <main>
        {['top', 'about', 'projects', 'activity', 'skills', 'approach', 'now', 'contact'].map((id) => (
          <section key={id} id={id}>
            {id}
          </section>
        ))}
      </main>
    </>,
  );
}

describe('CheckpointNav', () => {
  it('marks the hero brand as current initially and observes every section', () => {
    vi.stubGlobal('IntersectionObserver', SpyIntersectionObserver);
    renderNavWithSections();

    expect(screen.getByRole('link', { name: /re:portfolio/i })).toHaveAttribute(
      'aria-current',
      'location',
    );
    expect(screen.getByRole('link', { name: 'About' })).not.toHaveAttribute('aria-current');
    expect(observed.map((element) => element.id)).toEqual([
      'top',
      'about',
      'projects',
      'activity',
      'skills',
      'approach',
      'now',
      'contact',
    ]);
  });

  it('moves the active highlight to the section entering the viewport', () => {
    vi.stubGlobal('IntersectionObserver', SpyIntersectionObserver);
    renderNavWithSections();

    const projects = document.getElementById('projects')!;
    act(() => {
      observerCallback?.(
        [{ target: projects, isIntersecting: true, intersectionRatio: 0.4 } as unknown as IntersectionObserverEntry],
        {} as IntersectionObserver,
      );
    });

    const projectsLink = screen.getByRole('link', { name: 'Projects' });
    expect(projectsLink).toHaveAttribute('aria-current', 'location');
    expect(projectsLink).toHaveClass('checkpoint-nav__link--active');
    expect(screen.getByRole('link', { name: /re:portfolio/i })).not.toHaveAttribute(
      'aria-current',
    );
  });
});
