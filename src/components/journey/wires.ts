import { useEffect, useRef, useState } from 'react';

/** The middle of an element inside its drawing, and its size. */
export type Spot = { x: number; y: number; w: number; h: number };
export type Chart = { width: number; height: number; at: Record<string, Spot> };

/**
 * Finds the elements marked with `data-spot` inside a box, so that an SVG behind them can connect real texts.
 * CSS does the layout and the lines follow, at every width. Null until the first measurement, so the server draws no lines.
 */
export function useSpots<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [chart, setChart] = useState<Chart | null>(null);
  useEffect(() => {
    const box = ref.current!;
    const marked = [...box.querySelectorAll<HTMLElement>('[data-spot]')];
    const observer = new ResizeObserver(() => {
      const at = Object.fromEntries(marked.map((el) => {
        let [x, y] = [el.offsetWidth / 2, el.offsetHeight / 2];
        // Offsets, not the painted box: an element that is just moving in is measured at its final place.
        for (let node: HTMLElement | null = el; node && node !== box; node = node.offsetParent as HTMLElement | null) {
          x += node.offsetLeft;
          y += node.offsetTop;
        }
        return [el.dataset.spot!, { x, y, w: el.offsetWidth, h: el.offsetHeight }];
      }));
      setChart({ width: box.clientWidth, height: box.clientHeight, at });
    });
    for (const el of [box, ...marked]) observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, chart };
}

type Point = { x: number; y: number };

/** Smooth steps from point to point, one path segment each. `sway` lets a level line swing a little between its stops. */
export const curves = (points: Point[], sway = 0) =>
  points.slice(1).map((b, i) => {
    const a = points[i];
    const [dx, dy] = [b.x - a.x, b.y - a.y];
    return Math.abs(dx) >= Math.abs(dy)
      ? `C${a.x + dx / 2} ${a.y + sway} ${b.x - dx / 2} ${b.y - sway} ${b.x} ${b.y}`
      : `C${a.x} ${a.y + dy / 2} ${b.x} ${b.y - dy / 2} ${b.x} ${b.y}`;
  });
