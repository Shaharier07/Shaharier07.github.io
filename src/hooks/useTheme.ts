import { useSyncExternalStore } from 'react';

export type Theme = 'dark' | 'light';

const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => void listeners.delete(fn);
};
const current = (): Theme => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark');

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'light' ? '#e9edf2' : '#000000');
  try {
    localStorage.setItem('theme', theme);
  } catch {
    // Storage is blocked: the choice still works until the page closes.
  }
  listeners.forEach((fn) => fn());
}

export function useTheme() {
  const theme = useSyncExternalStore(subscribe, current, () => 'dark' as Theme);
  const toggle = () => {
    const next = theme === 'dark' ? 'light' : 'dark';
    if (document.startViewTransition) document.startViewTransition(() => apply(next));
    else apply(next);
  };
  return { theme, toggle };
}
