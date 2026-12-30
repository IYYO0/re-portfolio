import { useEffect, useState } from 'react';
import type { Theme } from './useTheme';

function readDocumentTheme(): Theme {
  if (typeof document === 'undefined') return 'light';
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

/**
 * Follows the root theme class written by useTheme / ThemeToggle without
 * creating a second source of truth. Used by decorative effects that need a
 * palette or blend mode tuned for the active surface.
 */
export function useDocumentTheme(): Theme {
  const [theme, setTheme] = useState<Theme>(readDocumentTheme);

  useEffect(() => {
    const root = document.documentElement;
    setTheme(readDocumentTheme());
    if (typeof MutationObserver === 'undefined') return;

    const observer = new MutationObserver(() => setTheme(readDocumentTheme()));
    observer.observe(root, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  return theme;
}
