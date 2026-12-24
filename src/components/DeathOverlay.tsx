import type { LoopPhase } from '../hooks/useReturnByDeath';

interface DeathOverlayProps {
  phase: LoopPhase;
  loopCount: number;
}

export function DeathOverlay({ phase, loopCount }: DeathOverlayProps) {
  if (phase === 'idle') return null;

  const isDying = phase === 'dying';
  const loopLabel = String(loopCount + 1).padStart(2, '0');

  return (
    <div
      className={`death-overlay death-overlay--${phase}`}
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    >
      <div className="death-overlay__veil" aria-hidden="true" />

      <svg
        className="death-overlay__hand"
        viewBox="0 0 420 520"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="210" cy="250" r="168" stroke="currentColor" strokeOpacity="0.18" />
        <circle cx="210" cy="250" r="132" stroke="currentColor" strokeOpacity="0.28" strokeDasharray="3 9" />
        <path
          d="M210 38v54M210 408v54M12 250h54M354 250h54M70 110l38 38M312 352l38 38M350 110l-38 38M108 352l-38 38"
          stroke="currentColor"
          strokeOpacity="0.35"
          strokeLinecap="round"
        />
        <path
          d="M183 350V222c0-11 7-19 17-19s17 8 17 19v-52c0-11 7-19 17-19s17 8 17 19v58c6-14 17-22 28-17 11 5 13 18 8 31l-27 71c-9 25-30 45-66 45-43 0-74-30-74-78v-42c0-11 7-19 17-19s17 8 17 19v38"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <circle cx="210" cy="250" r="88" stroke="currentColor" strokeOpacity="0.12" />
      </svg>

      <div className="death-overlay__content">
        <p className="death-overlay__kicker">
          {isDying ? 'The world stops' : 'Checkpoint restored'}
        </p>
        <p className="death-overlay__title" data-text="RETURN BY DEATH">
          RETURN BY DEATH
        </p>
        <p className="death-overlay__meta">
          {isDying ? 'Rewinding the moment' : 'Returning to the beginning'}
        </p>
      </div>

      <span className="death-overlay__loop" aria-hidden="true">
        LOOP {loopLabel}
      </span>
    </div>
  );
}
