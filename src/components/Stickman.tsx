import { useEffect, useRef, useState } from 'react';
import type { LoopPhase } from '../hooks/useReturnByDeath';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

const POKE_DURATION_MS = 650;
const BASE_OFFSET = 10;

type StickmanPart = 'head' | 'arm-left' | 'arm-right' | 'leg-left' | 'leg-right' | 'torso';

const PART_ORDER: StickmanPart[] = [
  'arm-left',
  'arm-right',
  'leg-left',
  'leg-right',
  'torso',
  'head',
];
const PART_COUNT = PART_ORDER.length;

const NOTE_BY_PARTS_LEFT = [
  'from zero',
  'not the head!',
  'stop it!',
  'ow ow!',
  'aakh!',
  'ouch!',
  'say hi!',
] as const;

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

interface StickmanProps {
  onRestart: () => void;
  phase?: LoopPhase;
}

export function Stickman({ onRestart, phase = 'idle' }: StickmanProps) {
  const [removedCount, setRemovedCount] = useState(0);
  const [poked, setPoked] = useState(false);
  const removedCountRef = useRef(0);
  const previousPhaseRef = useRef<LoopPhase>(phase);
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
    const previousPhase = previousPhaseRef.current;
    previousPhaseRef.current = phase;

    if (previousPhase !== 'idle' && phase === 'idle') {
      removedCountRef.current = 0;
      setRemovedCount(0);
    }
  }, [phase]);

  useEffect(() => {
    if (prefersReducedMotion) return;
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const node = buttonRef.current;
    if (!node) return;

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

    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [prefersReducedMotion]);

  const handlePoke = () => {
    if (phase !== 'idle' || removedCountRef.current >= PART_COUNT) return;

    const nextRemoved = removedCountRef.current + 1;
    removedCountRef.current = nextRemoved;
    setRemovedCount(nextRemoved);

    setPoked(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setPoked(false);
      timerRef.current = null;
    }, POKE_DURATION_MS);

    if (nextRemoved === PART_COUNT) onRestart();
  };

  const partsLeft = PART_COUNT - removedCount;
  const partClass = (part: StickmanPart) => {
    const classes = ['stickman__part', `stickman__part--${part}`];
    if (PART_ORDER.indexOf(part) < removedCount) classes.push('stickman__part--gone');
    return classes.join(' ');
  };

  const note = NOTE_BY_PARTS_LEFT[partsLeft] ?? 'say hi!';
  const label =
    partsLeft === 0
      ? 'Stickman is out of parts. Restarting the loop.'
      : partsLeft === 1
        ? 'Say hi to the stickman, 1 part left. This restarts the loop.'
        : 'Say hi to the stickman';

  return (
    <button
      ref={buttonRef}
      type="button"
      className={`stickman stickman--parts-${partsLeft}${poked ? ' stickman--poked' : ''}`}
      onClick={handlePoke}
      aria-label={label}
      title={label}
      aria-disabled={phase !== 'idle' ? true : undefined}
      data-parts-left={partsLeft}
    >
      <span className="stickman__note" aria-hidden="true">
        {note}
      </span>
      <svg className="stickman__figure" viewBox="0 0 48 60" fill="none" aria-hidden="true">
        <g className={partClass('head')} data-part="head">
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
        </g>
        <g className={partClass('torso')} data-part="torso">
          <path
            d="M24 19.5v20"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
        <g className={partClass('arm-left')} data-part="arm-left">
          <path
            d="M24 25.5l-8.5 6.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
        <g className={partClass('arm-right')} data-part="arm-right">
          <path
            d="M24 25.5l8.5-5.5"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
        <g className={partClass('leg-left')} data-part="leg-left">
          <path
            d="M24 39.5l-7 12"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
        <g className={partClass('leg-right')} data-part="leg-right">
          <path
            d="M24 39.5l7 12"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
      </svg>
    </button>
  );
}
