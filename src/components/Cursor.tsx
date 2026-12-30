import { useEffect, useRef } from 'react';
import { createComet } from '../utils/comet';
import { glide, onFrame, pointer, wake, type Over } from '../utils/pointer';

const wanted = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)';
const clickable = 'a[href], button:not(:disabled), summary, label, select, [role="button"], [role="tab"], canvas[data-hot]';
const writable = 'textarea, input:not([type="radio"], [type="checkbox"])';
const card = '.glass:not(.glass-bar), article img';

/**
 * A comet: a bright head that sits exactly on the pointer, a halo that glides after it and a tail of light.
 * Touch screens, reduced motion and high contrast mode keep the normal cursor.
 */
export function Cursor() {
  const box = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const media = matchMedia(wanted);
    const at = { x: 0, y: 0, stretch: 0, angle: 0 };
    let comet: ReturnType<typeof createComet> | undefined;

    const stopDrawing = onFrame((seconds, now) => {
      const [dx, dy] = [pointer.x - at.x, pointer.y - at.y];
      const follow = glide(seconds, 18);
      at.x += dx * follow;
      at.y += dy * follow;
      const distance = Math.hypot(dx, dy);
      if (distance > 1) at.angle = Math.atan2(dy, dx);
      at.stretch += (Math.min(distance / 220, 0.35) - at.stretch) * glide(seconds, 18);
      ring.current!.style.transform =
        `translate(${at.x}px, ${at.y}px) rotate(${at.angle}rad) scale(${1 + at.stretch}, ${1 - at.stretch * 0.6})`;
      // At speed the halo melts into the tail, and it gathers again around a slower head.
      ring.current!.style.opacity = (1 - pointer.energy * 0.9).toFixed(2);
      const tail = comet?.step(seconds, now) ?? false;
      return tail || distance > 0.1 || at.stretch > 0.004;
    });

    const hide = () => {
      if (!pointer.shown) return;
      pointer.shown = false;
      delete root.dataset.cursor;
      delete root.dataset.comet;
      wake();
    };
    const describe = (el: EventTarget | null) => {
      if (!pointer.shown || !(el instanceof Element)) return;
      const over: Over = el.closest(writable) ? 'text' : el.closest(clickable) ? 'link' : el.closest(card) ? 'card' : 'plain';
      if (over === root.dataset.cursor) return;
      pointer.over = over;
      root.dataset.cursor = over;
      // Apart from data-cursor, because hiding the normal cursor restyles the whole page. This changes far less often.
      root.toggleAttribute('data-comet', over !== 'text');
      wake();
    };
    const onMove = (e: PointerEvent) => {
      if (!media.matches || e.pointerType !== 'mouse') return hide();
      [pointer.x, pointer.y] = [e.clientX, e.clientY];
      if (!pointer.shown) {
        pointer.shown = true;
        pointer.entries += 1;
        [at.x, at.y] = [pointer.x, pointer.y];
        describe(e.target);
      }
      // The agents in the network are drawn, so moving between them fires no pointerover.
      else if (e.target instanceof HTMLCanvasElement) describe(e.target);
      dot.current!.style.transform = `translate(${pointer.x}px, ${pointer.y}px)`;
      comet ??= createComet(box.current!);
      // Fast mice report several places per frame. All of them together make a rounder tail.
      const places = e.getCoalescedEvents?.() ?? [];
      for (const p of places.length ? places : [e]) comet.move(p.clientX, p.clientY, p.timeStamp);
      wake();
    };
    // Also fires when the page scrolls or changes under a resting pointer.
    const onOver = (e: PointerEvent) => describe(e.target);
    const press = (e: PointerEvent) => void (root.dataset.pressed = String(e.type === 'pointerdown'));

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerover', onOver, { passive: true });
    window.addEventListener('pointerdown', press, { passive: true });
    window.addEventListener('pointerup', press, { passive: true });
    window.addEventListener('pointercancel', press, { passive: true });
    root.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);
    media.addEventListener('change', hide);
    return () => {
      hide();
      stopDrawing();
      comet?.remove();
      delete root.dataset.pressed;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerover', onOver);
      window.removeEventListener('pointerdown', press);
      window.removeEventListener('pointerup', press);
      window.removeEventListener('pointercancel', press);
      root.removeEventListener('pointerleave', hide);
      window.removeEventListener('blur', hide);
      media.removeEventListener('change', hide);
    };
  }, []);

  return (
    <div ref={box} aria-hidden="true" data-testid="cursor">
      <div ref={ring} className="cursor"><div className="cursor-ring" /></div>
      <div ref={dot} className="cursor"><div className="cursor-dot" /></div>
    </div>
  );
}
