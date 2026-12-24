import { useCallback } from 'react';
import { About } from './components/About';
import { CheckpointNav } from './components/CheckpointNav';
import { Contact } from './components/Contact';
import { DeathOverlay } from './components/DeathOverlay';
import { Hero } from './components/Hero';
import { Projects } from './components/Projects';
import { Skills } from './components/Skills';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';
import { useReturnByDeath } from './hooks/useReturnByDeath';

export default function App() {
  const prefersReducedMotion = usePrefersReducedMotion();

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
    <>
      <CheckpointNav />
      <main>
        <Hero
          onTriggerDeath={triggerDeath}
          loopCount={loopCount}
          secretUnlocked={secretUnlocked}
        />
        <About />
        <Projects />
        <Skills />
        <Contact />
      </main>
      <DeathOverlay phase={phase} loopCount={loopCount} />
    </>
  );
}
