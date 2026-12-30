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
import { LoopSound } from './components/LoopSound';
import { Now } from './components/Now';
import { Projects } from './components/Projects';
import { Reveal } from './components/Reveal';
import { Skills } from './components/Skills';
import ClickSpark from './components/reactbits/ClickSpark/ClickSpark';
import { Stickman } from './components/Stickman';
import { TopMarquee } from './components/TopMarquee';
import { profile } from './data/profile';
import { usePortfolioMotion } from './hooks/usePortfolioMotion';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';
import { useReturnByDeath } from './hooks/useReturnByDeath';
import { scrollToPageTop, useSmoothScroll } from './hooks/useSmoothScroll';
import { canUseVisualMotion } from './lib/env';

export default function App() {
  const prefersReducedMotion = usePrefersReducedMotion();
  const scopeRef = useRef<HTMLDivElement | null>(null);

  usePortfolioMotion(scopeRef, prefersReducedMotion);
  useSmoothScroll(!prefersReducedMotion);

  const handleCheckpoint = useCallback(() => {
    scrollToPageTop(prefersReducedMotion);
  }, [prefersReducedMotion]);

  const { loopCount, phase, secretUnlocked, triggerDeath } = useReturnByDeath({
    dyingMs: prefersReducedMotion ? 0 : 2000,
    rewindMs: prefersReducedMotion ? 0 : 1000,
    onCheckpoint: handleCheckpoint,
  });

  const site = (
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
      <Stickman onRestart={triggerDeath} phase={phase} />
      <LoopSound phase={phase} />
      <CursorSigil />
      <DeathOverlay phase={phase} loopCount={loopCount} />
    </div>
  );

  if (prefersReducedMotion || !canUseVisualMotion()) return site;

  return (
    <ClickSpark
      className="site-spark"
      sparkColor={['#f08a24', '#2f6b4f', '#f5c163']}
      sparkSize={9}
      sparkRadius={26}
      sparkCount={8}
      sparkWidth={1.5}
      duration={480}
      easing="ease-out"
      shape="line"
      randomness={0.55}
      glow={0.35}
      layer="front"
    >
      {site}
    </ClickSpark>
  );
}
