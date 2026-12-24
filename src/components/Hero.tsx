import { HERO_LOOP_LINES, profile } from '../data/profile';

interface HeroProps {
  onTriggerDeath: () => void;
  loopCount: number;
  secretUnlocked: boolean;
}

export function Hero({ onTriggerDeath, loopCount, secretUnlocked }: HeroProps) {
  const loopLine = HERO_LOOP_LINES[Math.min(loopCount, HERO_LOOP_LINES.length - 1)];
  const loopLabel = String(loopCount + 1).padStart(2, '0');
  const status =
    loopCount === 0
      ? 'Checkpoint zero. The loop is quiet.'
      : secretUnlocked
        ? `Loop ${loopCount} complete. Memory echo unlocked.`
        : `Loop ${loopCount} complete. The checkpoint remembers you.`;

  return (
    <section id="top" className="hero" aria-labelledby="hero-title">
      <div className="hero__backdrop" aria-hidden="true">
        <svg viewBox="0 0 900 900" fill="none">
          <circle cx="450" cy="450" r="392" stroke="currentColor" strokeOpacity="0.35" />
          <circle cx="450" cy="450" r="326" stroke="currentColor" strokeOpacity="0.18" strokeDasharray="2 12" />
          <circle cx="450" cy="450" r="244" stroke="currentColor" strokeOpacity="0.12" />
          <path
            d="M450 58v116M450 726v116M58 450h116M726 450h116M173 173l82 82M645 645l82 82M727 173l-82 82M255 645l-82 82"
            stroke="currentColor"
            strokeOpacity="0.22"
          />
          <path
            d="M450 128l91 322-91 322-91-322z"
            stroke="currentColor"
            strokeOpacity="0.16"
          />
          <path
            d="M450 196c86 0 156 70 156 156 0 114-156 238-156 238S294 466 294 352c0-86 70-156 156-156z"
            stroke="currentColor"
            strokeOpacity="0.14"
          />
        </svg>
      </div>

      <div className="hero__inner">
        <header className="hero__masthead">
          <a className="hero__brand" href="#top">
            Re:Portfolio
          </a>
          <span className="hero__chapter">A modern fantasy portfolio</span>
        </header>

        <div className="hero__grid">
          <div className="hero__copy">
            <p className="hero__role">{profile.role}</p>
            <h1 id="hero-title" className="hero__name">
              {profile.name}
            </h1>
            <p className="hero__loop-line" key={loopCount}>
              {loopLine}
            </p>
            <p className="hero__tagline">{profile.tagline}</p>

            <div className="hero__actions">
              <a className="btn btn--primary" href="#projects">
                View selected work
              </a>
              <a className="btn btn--ghost" href="#contact">
                Open a channel
              </a>
            </div>

            {secretUnlocked ? (
              <p className="hero__echo">
                MEMORY ECHO // You kept going. The loop remembers.
              </p>
            ) : null}
          </div>

          <aside className="hero__checkpoint" aria-label="Return by Death checkpoint">
            <div className="hero__sigil-wrap">
              <svg className="hero__sigil-art" viewBox="0 0 320 320" fill="none" aria-hidden="true">
                <circle cx="160" cy="160" r="148" stroke="var(--amber)" strokeOpacity="0.35" />
                <circle cx="160" cy="160" r="132" stroke="var(--amber-soft)" strokeOpacity="0.22" strokeDasharray="2 8" />
                <path
                  d="M160 18l34 108 108 34-108 34-34 108-34-108-108-34 108-34z"
                  stroke="var(--amber)"
                  strokeOpacity="0.28"
                />
                <path
                  d="M160 46v46M160 228v46M46 160h46M228 160h46"
                  stroke="var(--amber-soft)"
                  strokeOpacity="0.5"
                  strokeLinecap="round"
                />
              </svg>

              <button
                type="button"
                className="hero__sigil"
                onClick={onTriggerDeath}
                aria-label="Touch the sigil — return by death"
              >
                <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
                  <path
                    d="M32 7c13.8 0 25 11.2 25 25 0 16-25 27-25 27S7 48 7 32C7 18.2 18.2 7 32 7z"
                    stroke="currentColor"
                    strokeWidth="2"
                  />
                  <path
                    d="M32 19v26M20 32h24"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <circle cx="32" cy="32" r="5" fill="currentColor" />
                </svg>
                <span className="hero__sigil-label">Touch the sigil</span>
              </button>
            </div>

            <div className="hero__counter">
              <span className="hero__counter-caption">Checkpoint</span>
              <span className="hero__counter-value">LOOP {loopLabel}</span>
            </div>

            <p className="hero__hint">
              Every reset returns you here. Three loops wake an echo.
            </p>

            <p className="sr-only" role="status" aria-live="polite">
              {status}
            </p>
          </aside>
        </div>

        <div className="hero__foot">
          <a className="hero__scroll" href="#about">
            Continue to Loop Log
          </a>
          <span>{profile.location}</span>
        </div>
      </div>
    </section>
  );
}
