import { glide, pointer } from './pointer';

/** How long the tail lives in seconds, and the longest it gets in pixels. A faster mouse leaves a longer tail. */
const life = 0.48;
const reach = 460;
const moteCount = 22;

type Point = { x: number; y: number; at: number };
type Mote = Point & { vx: number; vy: number; size: number; life: number };

/** A soft round light, drawn once and then stamped along the tail. Far cheaper than blurring every frame. */
function softLight(colour: string) {
  const size = 64;
  const el = document.createElement('canvas');
  el.width = el.height = size;
  const ctx = el.getContext('2d')!;
  const fade = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  for (const [at, a] of [[0, 1], [0.15, 0.86], [0.3, 0.57], [0.45, 0.3], [0.6, 0.12], [0.8, 0.025], [1, 0]]) fade.addColorStop(at, `rgb(0 0 0 / ${a})`);
  ctx.fillStyle = fade;
  ctx.fillRect(0, 0, size, size);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = colour;
  ctx.fillRect(0, 0, size, size);
  return el;
}

/** A point on the smooth curve through a and b. */
const curve = (before: number, a: number, b: number, after: number, t: number) =>
  a + 0.5 * t * (b - before + t * (2 * before - 5 * a + 4 * b - after + t * (3 * (a - b) + after - before)));

/**
 * The tail of the comet: a cool one along the path and a fainter warm one that drifts away from it, as real comets have,
 * with a few sparks. The canvas is made on the first move of a mouse, so touch screens never have one.
 */
export function createComet(host: HTMLElement) {
  const root = document.documentElement;
  const el = document.createElement('canvas');
  el.className = 'comet';
  const ctx = el.getContext('2d')!;
  let theme: string | undefined;
  let lights: Record<'core' | 'cool' | 'warm', HTMLCanvasElement>;
  let points: Point[] = [];
  let motes: Mote[] = [];
  let entries = 0;
  let presence = 0;
  let owed = 0;
  let pace = 1 / 60;

  // One canvas pixel per CSS pixel. Soft light gains nothing from more, and sharp screens would draw four times as much.
  const resize = () => {
    el.width = innerWidth;
    el.height = innerHeight;
  };
  const stamp = (light: HTMLCanvasElement, x: number, y: number, radius: number, alpha: number) => {
    ctx.globalAlpha = alpha;
    ctx.drawImage(light, x - radius, y - radius, radius * 2, radius * 2);
  };
  const readColours = () => {
    theme = root.dataset.theme;
    const css = getComputedStyle(root);
    const light = (name: string) => softLight(css.getPropertyValue(`--comet-${name}`));
    lights = { core: light('core'), cool: light('cool'), warm: light('warm') };
  };

  resize();
  readColours();
  host.prepend(el);
  window.addEventListener('resize', resize);

  return {
    /** Remembers where the mouse has been. */
    move(x: number, y: number, now: number) {
      if (entries !== pointer.entries) [entries, points] = [pointer.entries, []];
      const end = points.at(-1);
      if (end && Math.hypot(x - end.x, y - end.y) < 4) return;
      // After a rest the tail starts at the resting place, now.
      if (end && now - end.at > 60) points.push({ ...end, at: now - 16 });
      points.push({ x, y, at: now });
    },

    step(seconds: number, now: number) {
      if (theme !== root.dataset.theme) readColours();
      // Slow computers get fewer stamps and no sparks.
      pace += (seconds - pace) * 0.04;
      const rough = pace > 1 / 38;
      const goal = pointer.shown && pointer.over !== 'text' ? 1 : 0;
      presence += (goal - presence) * glide(seconds, 12);
      const { energy, heat } = pointer;
      points = points.filter((p) => now - p.at < life * 1000);

      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, el.width, el.height);
      ctx.globalCompositeOperation = theme === 'light' ? 'source-over' : 'lighter';

      const path = [...points, { x: pointer.x, y: pointer.y, at: now }];
      const strength = presence * (0.5 + energy * 0.5);
      let done = 0;
      let next = 0;
      draw: for (let i = path.length - 1; i > 0; i--) {
        const [a, b] = [path[i], path[i - 1]];
        const [before, after] = [path[i + 1] ?? a, path[i - 2] ?? b];
        const length = Math.hypot(b.x - a.x, b.y - a.y);
        while (next < done + length) {
          const t = (next - done) / length;
          // 0 at the head, 1 at the end of the tail.
          const f = Math.max((now - a.at + (a.at - b.at) * t) / (life * 1000), next / reach);
          if (f >= 1) break draw;
          const x = curve(before.x, a.x, b.x, after.x, t);
          const y = curve(before.y, a.y, b.y, after.y, t);
          const fade = (1 - f) ** 2 * strength * (rough ? 1.6 : 1);
          const width = 18 * (1 - f) ** 0.8 + 3;
          stamp(lights.cool, x, y, width, fade * 0.13 * (1 - heat * 0.7));
          stamp(lights.warm, x + f * f * 14, y + f * f * 34, width * 0.9, fade * (f * 0.14 + heat * 0.1));
          if (f < 0.55) stamp(lights.core, x, y, 5 * (1 - f / 0.55) + 1, (1 - f / 0.55) ** 1.6 * strength * 0.2);
          next += Math.max(2, width * 0.14) * (rough ? 1.6 : 1);
        }
        done += length;
      }

      const end = path.at(-2);
      if (end && goal && !rough && energy > 0.12) {
        owed += energy * seconds * 34;
        while (owed > 1) {
          owed -= 1;
          if (motes.length >= moteCount) continue;
          const angle = Math.random() * Math.PI * 2;
          const push = 8 + Math.random() * 20;
          motes.push({
            x: end.x + Math.cos(angle) * 6,
            y: end.y + Math.sin(angle) * 6,
            vx: (pointer.x - end.x) * 1.2 + Math.cos(angle) * push,
            vy: (pointer.y - end.y) * 1.2 + Math.sin(angle) * push + 8,
            at: now,
            size: 1.6 + Math.random() * 2.2,
            life: 450 + Math.random() * 550,
          });
        }
      }
      motes = motes.filter((m) => now - m.at < m.life);
      motes.forEach((m, i) => {
        const left = 1 - Math.max(now - m.at, 0) / m.life;
        m.x += m.vx * seconds;
        m.y += m.vy * seconds;
        m.vx *= 1 - seconds * 2;
        m.vy *= 1 - seconds * 2;
        stamp(i % 3 ? lights.cool : lights.warm, m.x, m.y, m.size * 2.4 * (0.4 + left * 0.6), left * presence * 0.55);
        stamp(lights.core, m.x, m.y, m.size * (0.4 + left * 0.6), left * presence * 0.9);
      });

      return points.length > 0 || motes.length > 0 || Math.abs(goal - presence) > 0.01;
    },

    remove() {
      window.removeEventListener('resize', resize);
      el.remove();
    },
  };
}
