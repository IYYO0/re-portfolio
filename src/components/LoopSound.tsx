import { useEffect, useRef } from 'react';
import type { LoopPhase } from '../hooks/useReturnByDeath';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';

export const LOOP_SOUND_SRC = '/audio/return-by-death-season-4.mp3';

interface LoopSoundProps {
  phase: LoopPhase;
}

export function LoopSound({ phase }: LoopSoundProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const prefersReducedMotion = usePrefersReducedMotion();

  useEffect(() => {
    if (phase !== 'dying' || prefersReducedMotion) return;
    const audio = audioRef.current;
    if (!audio) return;

    audio.currentTime = 0;
    const playback = audio.play();
    if (playback && typeof playback.catch === 'function') {
      void playback.catch(() => {});
    }
  }, [phase, prefersReducedMotion]);

  return (
    <audio
      ref={audioRef}
      src={LOOP_SOUND_SRC}
      preload="auto"
      aria-hidden="true"
    />
  );
}
