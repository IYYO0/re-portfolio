import { HERO_LOOP_LINES, profile } from '../data/profile';
import type { LoopPhase } from '../hooks/useReturnByDeath';
import { TextReveal } from './TextReveal';

interface LoopCheckpointProps {
  onTriggerDeath: () => void;
  loopCount: number;
  secretUnlocked: boolean;
  phase?: LoopPhase;
}

export function LoopCheckpoint({
  onTriggerDeath,
  loopCount,
  secretUnlocked,
  phase = 'idle',
}: LoopCheckpointProps) {
  const loopLine = HERO_LOOP_LINES[Math.min(loopCount, HERO_LOOP_LINES.length - 1)];
  const loopLabel = String(loopCount + 1).padStart(2, '0');

  const status =
    loopCount === 0
      ? 'Loop zero. Poke the loop to return to the top.'
      : secretUnlocked
        ? `Loop ${loopCount} complete. Memory echo unlocked.`
        : `Loop ${loopCount} complete. Back at the top.`;

  return (
    <section id="loop" className="section loop-checkpoint" aria-labelledby="loop-title">
      <div className="section__inner">
        <h2 id="loop-title" className="sr-only">
          Loop checkpoint
        </h2>
        <div
          className={`hero__card hero__reveal${secretUnlocked ? ' hero__card--unlocked' : ''}`}
        >
          <div className="hero__portrait-stage">
            <div className="hero__portrait-frame">
              <button
                type="button"
                className="hero__portrait"
                onClick={onTriggerDeath}
                aria-label="Restart the loop from the top"
                aria-disabled={phase !== 'idle' ? true : undefined}
              >
                <img
                  className="hero__portrait-img"
                  src={profile.portrait.src}
                  alt=""
                  width={profile.portrait.width}
                  height={profile.portrait.height}
                  decoding="async"
                  loading="lazy"
                />
                <span className="hero__portrait-scan" aria-hidden="true" />
                <span className="hero__portrait-sweep" aria-hidden="true" />
                <span className="hero__portrait-caption" aria-hidden="true">
                  <svg viewBox="0 0 16 16" fill="none">
                    <path
                      d="M13 8a5 5 0 1 1-1.6-3.67M13 2.8v2.9h-2.9"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Restart loop
                </span>
              </button>
            </div>
            <span className="hero__hand hero__hand--poke" aria-hidden="true">
              poke me ↺
            </span>
          </div>

          <div className="hero__loop">
            <div className="hero__loop-head">
              <span className="hero__counter-caption">Loop</span>
              <div className="hero__counter-right">
                <span className="hero__pips" aria-hidden="true">
                  {[0, 1, 2].map((pip) => (
                    <span
                      key={pip}
                      className={`hero__pip${loopCount > pip ? ' hero__pip--filled' : ''}`}
                    />
                  ))}
                </span>
                <span className="hero__counter-value">LOOP {loopLabel}</span>
              </div>
            </div>

            <TextReveal
              key={loopCount}
              as="p"
              className="hero__loop-line"
              text={loopLine}
              trigger="load"
              delay={36}
              stepDuration={0.56}
              blur={6}
              distance={8}
            />
            <p className="hero__hint">
              Poke the portrait to rewind to the top. Three loops wake an echo.
            </p>

            {secretUnlocked ? (
              <p className="hero__echo">
                MEMORY ECHO // You kept going. The loop remembers you.
              </p>
            ) : null}
          </div>

          <p className="sr-only" role="status" aria-live="polite">
            {status}
          </p>
        </div>
      </div>
    </section>
  );
}
