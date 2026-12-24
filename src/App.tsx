import { useCallback } from 'react';
import { DeathOverlay } from './components/DeathOverlay';
import { Hero } from './components/Hero';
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
      <Hero
        onTriggerDeath={triggerDeath}
        loopCount={loopCount}
        secretUnlocked={secretUnlocked}
      />
      <DeathOverlay phase={phase} loopCount={loopCount} />
    </>
  );
}
