import { createElement, useEffect, useRef, useState, type ReactNode, type Ref } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

interface RevealProps {
  children: ReactNode;
  delay?: number;
  as?: 'div' | 'li' | 'section';
  className?: string;
}

export function Reveal({ children, delay = 0, as: Tag = 'div', className }: RevealProps) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [revealed, setRevealed] = useState(false);
  const nodeRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (prefersReducedMotion) return;

    const node = nodeRef.current;
    if (!node) return;

    if (typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0, rootMargin: '0px 0px -40px 0px' },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  if (prefersReducedMotion) {
    return createElement(Tag, { className }, children);
  }

  const classes = ['reveal', revealed ? 'reveal--visible' : '', className]
    .filter(Boolean)
    .join(' ');

  return createElement(
    Tag,
    {
      ref: nodeRef as Ref<HTMLElement>,
      className: classes,
      'data-revealed': revealed ? 'true' : 'false',
      style: { transitionDelay: `${delay}ms` },
    },
    children,
  );
}
