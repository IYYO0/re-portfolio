import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

const POKE_DURATION_MS = 650;
const DESKTOP_QUERY = '(min-width: 900px)';
const BASE_OFFSET = 10;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function Stickman() {
  const [poked, setPoked] = useState(false);
  const timerRef = useRef<number | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );

  useEffect(() => {
    if (prefersReducedMotion) return;
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const node = buttonRef.current;
    if (!node) return;

    const desktop = window.matchMedia(DESKTOP_QUERY);
    let raf = 0;
    let running = false;
    let currentY = BASE_OFFSET;
    let currentRotation = 0;
    let targetY = BASE_OFFSET;
    let targetRotation = 0;

    const render = () => {
      node.style.transform = `translate3d(0, ${currentY.toFixed(2)}px, 0) rotate(${currentRotation.toFixed(2)}deg)`;
    };

    const updateTarget = () => {
      if (!desktop.matches) {
        targetY = 0;
        targetRotation = 0;
        return;
      }
      const scrollY = window.scrollY || 0;
      const height = window.innerHeight || 900;
      const travel = Math.min(scrollY / 280, 1);
      const floatY = 0.26 * height + Math.sin(scrollY / 520) * height * 0.08;
      targetY = BASE_OFFSET + floatY * travel;
      targetRotation = Math.sin(scrollY / 420) * 5;
    };

    const tick = () => {
      currentY += (targetY - currentY) * 0.12;
      currentRotation += (targetRotation - currentRotation) * 0.12;
      const settled =
        Math.abs(targetY - currentY) < 0.05 &&
        Math.abs(targetRotation - currentRotation) < 0.03;
      if (settled) {
        currentY = targetY;
        currentRotation = targetRotation;
        render();
        running = false;
        return;
      }
      render();
      raf = window.requestAnimationFrame(tick);
    };

    const schedule = () => {
      if (!desktop.matches) {
        if (raf) window.cancelAnimationFrame(raf);
        running = false;
        currentY = 0;
        currentRotation = 0;
        node.style.transform = '';
        return;
      }
      updateTarget();
      if (!running) {
        running = true;
        raf = window.requestAnimationFrame(tick);
      }
    };

    updateTarget();
    currentY = targetY;
    currentRotation = clamp(targetRotation, -5, 5);
    render();

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    desktop.addEventListener?.('change', schedule);

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      desktop.removeEventListener?.('change', schedule);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [prefersReducedMotion]);

  const handlePoke = () => {
    setPoked(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setPoked(false);
      timerRef.current = null;
    }, POKE_DURATION_MS);
  };

  return (
    <button
      ref={buttonRef}
      type="button"
      className={`stickman${poked ? ' stickman--poked' : ''}`}
      onClick={handlePoke}
      aria-label="Poke the stickman"
      title="Poke the stickman"
    >
      <span className="stickman__note" aria-hidden="true">
        poke me
      </span>
      <svg className="stickman__figure" viewBox="0 0 48 60" fill="none" aria-hidden="true">
        <circle cx="24" cy="12" r="7.5" stroke="currentColor" strokeWidth="2.2" />
        <path
          d="M21 10.5h.01M27 10.5h.01"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <path
          d="M21.2 14.6c1.7 1.4 3.9 1.4 5.6 0"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path
          d="M24 19.5v20"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M24 25.5l-8.5 6.5M24 25.5l8.5-5.5"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <path
          d="M24 39.5l-7 12M24 39.5l7 12"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </button>
  );
}
