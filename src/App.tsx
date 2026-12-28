import { useCallback, useRef } from 'react';
import { About } from './components/About';
import { Approach } from './components/Approach';
import { CheckpointNav } from './components/CheckpointNav';
import { Contact } from './components/Contact';
import { CursorSigil } from './components/CursorSigil';
import { DeathOverlay } from './components/DeathOverlay';
import { GitHubActivity } from './components/GitHubActivity';
import { Hero } from './components/Hero';
import { LoopCheckpoint } from './components/LoopCheckpoint';
import { Now } from './components/Now';
import { Projects } from './components/Projects';
import { Reveal } from './components/Reveal';
import { Skills } from './components/Skills';
import { Stickman } from './components/Stickman';
import { TopMarquee } from './components/TopMarquee';
import { profile } from './data/profile';
import { usePortfolioMotion } from './hooks/usePortfolioMotion';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';
import { useReturnByDeath } from './hooks/useReturnByDeath';

export default function App() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const scopeRef = useRef<HTMLDivElement | null>(null);

  usePortfolioMotion(scopeRef, prefersReducedMotion);

  const handleCheckpoint = useCallback(() => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }, [prefersReducedMotion]);

  const { loopCount, phase, secretUnlocked, triggerDeath } = useReturnByDeath({
    dyingMs: prefersReducedMotion ? 0 : 900,
    rewindMs: prefersReducedMotion ? 0 : 450,
    onCheckpoint: handleCheckpoint,
  });

  return (
    <div className="site" ref={scopeRef}>
      <TopMarquee />
      <CheckpointNav />
      <main>
        <Hero />
        <Reveal>
          <About />
        </Reveal>
        <Reveal>
          <Projects />
        </Reveal>
        <Reveal>
          <GitHubActivity />
        </Reveal>
        <Reveal>
          <Skills />
        </Reveal>
        <Reveal>
          <Approach />
        </Reveal>
        <Reveal>
          <Now />
        </Reveal>
        <Reveal>
          <Contact />
        </Reveal>
        <Reveal>
          <LoopCheckpoint
            onTriggerDeath={triggerDeath}
            loopCount={loopCount}
            secretUnlocked={secretUnlocked}
            phase={phase}
          />
        </Reveal>
      </main>
      <footer className="site-footer site-footer--page">
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <span>Built loop by loop.</span>
      </footer>
      <Stickman />
      <CursorSigil />
      <DeathOverlay phase={phase} loopCount={loopCount} />
    </div>
  );
}
