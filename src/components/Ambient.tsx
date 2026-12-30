import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';
import { glide, onFrame, pointer } from '../utils/pointer';

/** The first section of a page has the opening light. The ones after it take turns, so a new section needs no setting. */
const moods = ['cool', 'deep', 'warm'];

/**
 * The lights behind the page. They change a little from section to section, on every device.
 * With a mouse, a soft light follows the comet and the far lights lean with it.
 */
export function Ambient() {
  const box = useRef<HTMLDivElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const parts = [...document.querySelectorAll('main section, main > article > header')];
    const visible = new Set<Element>();
    // A thin band across the middle of the screen: the section in it sets the light.
    const observer = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) visible.add(e.target);
        else visible.delete(e.target);
      }
      const i = parts.findLastIndex((part) => visible.has(part));
      if (i >= 0) box.current!.dataset.mood = i ? moods[(i - 1) % moods.length] : 'opening';
    }, { rootMargin: '-50% 0px -45% 0px' });
    parts.forEach((part) => observer.observe(part));
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    const [cool, warm, deep, spot] = [...box.current!.children] as HTMLElement[];
    const spotWarm = spot.firstElementChild as HTMLElement;
    const at = { x: 0, y: 0, light: 0, entries: 0 };
    const lean = { x: 0, y: 0 };
    return onFrame((seconds) => {
      const { shown, energy, heat } = pointer;
      if (at.entries !== pointer.entries && at.light < 0.05) [at.x, at.y] = [pointer.x, pointer.y];
      at.entries = pointer.entries;
      const [dx, dy] = [pointer.x - at.x, pointer.y - at.y];
      const follow = glide(seconds, 6);
      at.x += dx * follow;
      at.y += dy * follow;
      const goal = shown ? 0.7 + Math.max(energy, heat) * 0.3 : 0;
      at.light += (goal - at.light) * glide(seconds, 4);
      spot.style.transform = `translate(${at.x}px, ${at.y}px)`;
      spot.style.opacity = at.light.toFixed(3);
      spotWarm.style.opacity = (0.08 + energy * 0.2 + heat * 0.72).toFixed(3);

      // The far lights answer slowly and by different amounts, which gives the background its depth.
      const [lx, ly] = shown ? [pointer.x / innerWidth - 0.5, pointer.y / innerHeight - 0.5] : [0, 0];
      const [ex, ey] = [lx - lean.x, ly - lean.y];
      lean.x += ex * glide(seconds, 1.8);
      lean.y += ey * glide(seconds, 1.8);
      cool.style.transform = `translate(${lean.x * -90}px, ${lean.y * -60}px)`;
      warm.style.transform = `translate(${lean.x * 80}px, ${lean.y * 50}px)`;
      deep.style.transform = `translate(${lean.x * 170}px, ${lean.y * 120}px)`;
      return Math.hypot(dx, dy) > 0.3 || Math.abs(goal - at.light) > 0.01 || Math.hypot(ex, ey) > 0.004;
    });
  }, []);

  return (
    <div ref={box} className="ambient" data-mood="opening" aria-hidden="true">
      <div className="ambient-light ambient-cool" />
      <div className="ambient-light ambient-warm" />
      <div className="ambient-light ambient-deep" />
      <div className="spotlight"><div className="spotlight-warm" /></div>
    </div>
  );
}
