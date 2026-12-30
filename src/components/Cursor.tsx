import { useEffect, useRef } from 'react';

const wanted = '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) and (forced-colors: none)';
const clickable = 'a[href], button:not(:disabled), summary, label, select, [role="button"], [role="tab"]';
const writable = 'textarea, input:not([type="radio"], [type="checkbox"])';

/**
 * A small light that sits exactly on the pointer, and a glass ring that glides after it.
 * Touch screens, reduced motion and high contrast mode keep the normal cursor.
 */
export function Cursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const media = matchMedia(wanted);
    const target = { x: 0, y: 0 };
    const at = { x: 0, y: 0, stretch: 0, angle: 0 };
    let frame = 0;
    let last = 0;
    let shown = false;

    const draw = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      // The same glide on 60 Hz and 120 Hz screens.
      const follow = 1 - Math.exp(-dt * 13);
      const [dx, dy] = [target.x - at.x, target.y - at.y];
      at.x += dx * follow;
      at.y += dy * follow;
      const distance = Math.hypot(dx, dy);
      if (distance > 1) at.angle = Math.atan2(dy, dx);
      at.stretch += (Math.min(distance / 220, 0.35) - at.stretch) * (1 - Math.exp(-dt * 18));
      ring.current!.style.transform =
        `translate(${at.x}px, ${at.y}px) rotate(${at.angle}rad) scale(${1 + at.stretch}, ${1 - at.stretch * 0.6})`;
      // Sleeps as soon as the ring has caught up, so a resting pointer costs nothing.
      frame = distance > 0.1 || at.stretch > 0.004 ? requestAnimationFrame(draw) : 0;
    };

    const hide = () => {
      shown = false;
      delete root.dataset.cursor;
    };
    const describe = (el: EventTarget | null) => {
      if (!shown || !(el instanceof Element)) return;
      root.dataset.cursor = el.closest(writable) ? 'text' : el.closest(clickable) ? 'link' : 'plain';
    };
    const onMove = (e: PointerEvent) => {
      if (!media.matches || e.pointerType !== 'mouse') return hide();
      [target.x, target.y] = [e.clientX, e.clientY];
      if (!shown) {
        shown = true;
        [at.x, at.y] = [target.x, target.y];
        describe(e.target);
      }
      dot.current!.style.transform = `translate(${target.x}px, ${target.y}px)`;
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(draw);
      }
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
      cancelAnimationFrame(frame);
      hide();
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
    <div aria-hidden="true" data-testid="cursor">
      <div ref={ring} className="cursor"><div className="cursor-ring" /></div>
      <div ref={dot} className="cursor"><div className="cursor-dot" /></div>
    </div>
  );
}
