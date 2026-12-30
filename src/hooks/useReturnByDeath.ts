import { useCallback, useEffect, useRef, useState } from 'react';

export type LoopPhase = 'idle' | 'dying' | 'rewinding';

export interface UseReturnByDeathOptions {
  maxLoops?: number;
  dyingMs?: number;
  rewindMs?: number;
  onCheckpoint?: () => void;
}

export interface UseReturnByDeathResult {
  loopCount: number;
  phase: LoopPhase;
  secretUnlocked: boolean;
  triggerDeath: () => void;
}

export function useReturnByDeath({
  maxLoops = 3,
  dyingMs = 2000,
  rewindMs = 1000,
  onCheckpoint,
}: UseReturnByDeathOptions = {}): UseReturnByDeathResult {
  const [loopCount, setLoopCount] = useState(0);
  const [phase, setPhase] = useState<LoopPhase>('idle');

  const phaseRef = useRef<LoopPhase>('idle');
  const timersRef = useRef<number[]>([]);
  const checkpointRef = useRef(onCheckpoint);

  useEffect(() => {
    checkpointRef.current = onCheckpoint;
  }, [onCheckpoint]);

  const clearTimers = useCallback(() => {
    for (const timer of timersRef.current) {
      window.clearTimeout(timer);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const triggerDeath = useCallback(() => {
    if (phaseRef.current !== 'idle') return;

    phaseRef.current = 'dying';
    setPhase('dying');

    const dyingTimer = window.setTimeout(() => {
      checkpointRef.current?.();
      phaseRef.current = 'rewinding';
      setPhase('rewinding');

      const rewindTimer = window.setTimeout(() => {
        phaseRef.current = 'idle';
        setPhase('idle');
        setLoopCount((count) => count + 1);
        timersRef.current = [];
      }, rewindMs);

      timersRef.current = [rewindTimer];
    }, dyingMs);

    timersRef.current = [dyingTimer];
  }, [dyingMs, rewindMs]);

  return {
    loopCount,
    phase,
    secretUnlocked: loopCount >= maxLoops,
    triggerDeath,
  };
}
