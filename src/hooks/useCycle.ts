import { useEffect, useState } from 'react';

/**
 * Goes through the steps of a process by itself while it is on screen. The first choice of the visitor ends that for good,
 * and with reduced motion it never starts. Returns the current step, a function to choose one, and whether it runs by itself.
 */
export function useCycle(count: number, live: boolean, ms = 3600) {
  const [step, setStep] = useState(0);
  const [taken, setTaken] = useState(false);
  useEffect(() => {
    if (!live || taken || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = setInterval(() => setStep((s) => (s + 1) % count), ms);
    return () => clearInterval(timer);
  }, [count, live, taken, ms]);
  const choose = (next: number) => {
    setTaken(true);
    setStep(next);
  };
  return [step, choose, !taken] as const;
}
