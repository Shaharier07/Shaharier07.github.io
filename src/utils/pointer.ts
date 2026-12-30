export type Over = 'plain' | 'card' | 'link' | 'text';

/** The mouse as the comet and the background lights see it. `src/components/Cursor.tsx` keeps it up to date. */
export const pointer = {
  x: 0,
  y: 0,
  shown: false,
  over: 'plain' as Over,
  /** Counts how often the mouse came into the window, so that nothing flies in from where it left. */
  entries: 0,
  /** 0 at rest, 1 in a fast sweep. */
  energy: 0,
  /** 0 in the open, 1 over something to click. */
  heat: 0,
};

/** How far to move towards a goal in this frame. The same glide on 60 Hz and 120 Hz screens. */
export const glide = (seconds: number, speed: number) => 1 - Math.exp(-seconds * speed);

/** Draws one frame. Returns whether there is more to draw. */
type Step = (seconds: number, now: number) => boolean;

const steps = new Set<Step>();
const from = { x: 0, y: 0, entries: 0 };
let frame = 0;
let last = 0;

function tick(now: number) {
  const seconds = Math.min(Math.max((now - last) / 1000, 0.001), 0.05);
  last = now;
  const moved = from.entries === pointer.entries ? Math.hypot(pointer.x - from.x, pointer.y - from.y) : 0;
  Object.assign(from, { x: pointer.x, y: pointer.y, entries: pointer.entries });
  const goal = pointer.shown && pointer.over === 'link' ? 1 : 0;
  pointer.energy += (Math.min(moved / seconds / 1600, 1) - pointer.energy) * glide(seconds, 6);
  pointer.heat += (goal - pointer.heat) * glide(seconds, 7);
  let busy = pointer.energy > 0.01 || Math.abs(goal - pointer.heat) > 0.01;
  for (const step of steps) busy = step(seconds, now) || busy;
  frame = busy ? requestAnimationFrame(tick) : 0;
}

/** Starts the one clock that everything following the mouse runs on. It stops by itself when all of it has come to rest. */
export function wake() {
  if (frame) return;
  last = performance.now();
  frame = requestAnimationFrame(tick);
}

export function onFrame(step: Step) {
  steps.add(step);
  return () => void steps.delete(step);
}
