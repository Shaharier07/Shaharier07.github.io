import { useEffect, useState } from 'react';

/** The section currently near the top of the screen, for marking it in the menu. */
export function useActiveSection(ids: string[], enabled: boolean) {
  const [active, setActive] = useState<string | null>(null);
  const key = ids.join();

  useEffect(() => {
    if (!enabled) return setActive(null);
    const visible = new Set<string>();
    let observer: IntersectionObserver;
    // A section link stops 6.5rem below the top. On a short screen, such as a phone on its side, that is lower than usual.
    const short = matchMedia('(max-height: 25rem)');
    const watch = () => {
      observer?.disconnect();
      visible.clear();
      observer = new IntersectionObserver(
        (entries) => {
          for (const e of entries) {
            if (e.isIntersecting) visible.add(e.target.id);
            else visible.delete(e.target.id);
          }
          setActive(key.split(',').findLast((id) => visible.has(id)) ?? null);
        },
        { rootMargin: `-30% 0px -${short.matches ? 50 : 65}% 0px` },
      );
      for (const id of key.split(',')) {
        const el = document.getElementById(id);
        if (el) observer.observe(el);
      }
    };
    watch();
    short.addEventListener('change', watch);
    return () => {
      observer.disconnect();
      short.removeEventListener('change', watch);
    };
  }, [key, enabled]);

  return active;
}
