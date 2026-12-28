import type { MouseEvent } from 'react';
import { flushSync } from 'react-dom';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { useTheme } from '../hooks/useTheme';

interface ViewTransition {
  ready: Promise<void>;
  finished: Promise<void>;
  skipTransition?: () => void;
}

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void | Promise<void>) => ViewTransition;
};

let activeTransition: ViewTransition | null = null;

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const prefersReducedMotion = usePrefersReducedMotion();
  const isDark = theme === 'dark';
  const label = isDark ? 'Switch to light theme' : 'Switch to dark theme';

  const handleToggle = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const doc = document as ViewTransitionDocument;

    if (prefersReducedMotion || typeof doc.startViewTransition !== 'function') {
      toggleTheme();
      return;
    }

    const root = document.documentElement;
    const radius = Math.ceil(
      Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      ),
    );

    activeTransition?.skipTransition?.();
    root.style.setProperty('--theme-origin-x', `${x}px`);
    root.style.setProperty('--theme-origin-y', `${y}px`);
    root.style.setProperty('--theme-reveal-radius', `${radius}px`);
    root.classList.add('theme-transitioning');

    const applyTheme = () => {
      flushSync(() => toggleTheme());
    };

    const cleanup = () => {
      root.classList.remove('theme-transitioning');
      root.style.removeProperty('--theme-origin-x');
      root.style.removeProperty('--theme-origin-y');
      root.style.removeProperty('--theme-reveal-radius');
    };

    let transition: ViewTransition;
    try {
      transition = doc.startViewTransition(applyTheme);
    } catch {
      cleanup();
      toggleTheme();
      return;
    }
    activeTransition = transition;

    transition.finished
      .finally(() => {
        if (activeTransition === transition) {
          activeTransition = null;
          cleanup();
        }
      })
      .catch(() => {});
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      className="theme-toggle"
      onClick={handleToggle}
      aria-label={label}
      title={label}
    >
      {isDark ? 'lights on' : 'lights off'}
    </button>
  );
}
