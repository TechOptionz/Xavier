'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from './useReducedMotion';

/**
 * State for the auto-advancing step tabs ("How to get started", service process tabs).
 * While the section is on screen the active step advances every `ms`; choosing a tab restarts the
 * timer from that step. With reduced motion nothing advances automatically.
 */
export function useAutoSteps(count: number, { threshold = 0.35, ms = 4000 }: { threshold?: number; ms?: number } = {}) {
  const sectionRef = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const [run, setRun] = useState(false);
  const still = useReducedMotion();
  // Bumped on manual selection so the timer (and the progress-bar transition) restarts.
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return undefined;
    const io = new IntersectionObserver((entries) => setRun(entries[0].isIntersecting), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  useEffect(() => {
    if (!run || still) return undefined;
    const timer = window.setTimeout(() => {
      if (!document.hidden) setStep((s) => (s + 1) % count);
      else setTick((t) => t + 1);
    }, ms);
    return () => window.clearTimeout(timer);
  }, [run, still, step, tick, count, ms]);

  const select = useCallback((i: number) => { setStep(i); setTick((t) => t + 1); }, []);

  /** Inline style values for a step's progress bar. */
  const bar = (i: number) => {
    const on = i === step;
    return {
      width: on && (run || still) ? '100%' : '0%',
      transition: on && run && !still ? `width ${ms / 1000}s cubic-bezier(.44,0,.56,1)` : 'none',
    };
  };

  return { sectionRef, step, select, bar };
}
