import { useEffect, useRef, useState } from 'react';

/**
 * Marks an element with `data-live` while it is on screen and with `data-seen` from the first time it is.
 * The styles in src/styles/motion.css pause every animation inside while it is not live, and start the reveals when it is seen.
 */
export function useLive<T extends HTMLElement>(margin = '0px') {
  const ref = useRef<T>(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    const observer = new IntersectionObserver(([entry]) => {
      el.toggleAttribute('data-live', entry.isIntersecting);
      if (entry.isIntersecting) el.setAttribute('data-seen', '');
      setLive(entry.isIntersecting);
    }, { rootMargin: margin });
    observer.observe(el);
    return () => observer.disconnect();
  }, [margin]);
  return { ref, live };
}
