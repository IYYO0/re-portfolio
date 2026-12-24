import { useEffect, useState } from 'react';
import { motion, useMotionValue } from 'motion/react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

const FINE_POINTER_QUERY = '(hover: hover) and (pointer: fine)';

function getFinePointerPreference(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(FINE_POINTER_QUERY).matches;
}

export function CursorSigil() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [finePointer, setFinePointer] = useState(getFinePointerPreference);
  const x = useMotionValue(-240);
  const y = useMotionValue(-240);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;

    const media = window.matchMedia(FINE_POINTER_QUERY);
    setFinePointer(media.matches);

    const onChange = (event: MediaQueryListEvent) => setFinePointer(event.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion || !finePointer) return;

    const handlePointerMove = (event: PointerEvent) => {
      x.set(event.clientX);
      y.set(event.clientY);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', handlePointerMove);
  }, [finePointer, prefersReducedMotion, x, y]);

  if (prefersReducedMotion || !finePointer) return null;

  return <motion.div className="cursor-sigil" style={{ x, y }} aria-hidden="true" />;
}
