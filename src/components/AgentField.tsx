import { useEffect, useRef } from 'react';
import { agentCount, agentPhases } from '../data/ai';
import { useTheme } from '../hooks/useTheme';

type Vec = [number, number, number];
type Agent = { name: string; phase: number; at: Vec };

const normalize = ([x, y, z]: Vec): Vec => {
  const l = Math.hypot(x, y, z);
  return [x / l, y / l, z / l];
};
const cross = (a: Vec, b: Vec): Vec => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

/** Phases are spread evenly around the coordinator. Agents of one phase sit close together. */
const phaseAt = agentPhases.map((_, i): Vec => {
  const y = 1 - ((i + 0.5) * 2) / agentPhases.length;
  const r = Math.sqrt(1 - y * y);
  const angle = i * Math.PI * (3 - Math.sqrt(5));
  return [Math.cos(angle) * r, y * 0.92, Math.sin(angle) * r];
});
const agents: Agent[] = agentPhases.flatMap((p, phase) => {
  const centre = normalize(phaseAt[phase]);
  const u = normalize(cross(centre, [0.21, 1, 0.13]));
  const v = cross(centre, u);
  return p.agents.map((name, i) => {
    const spread = p.agents.length === 1 ? 0 : 0.13 + 0.115 * Math.sqrt(i);
    const angle = i * 2.4;
    const [a, b] = [Math.cos(angle) * spread, Math.sin(angle) * spread];
    const d = normalize([0, 1, 2].map((k) => centre[k] + u[k] * a + v[k] * b) as Vec);
    const shell = 0.94 + ((i * 7) % 5) * 0.035;
    return { name, phase, at: [d[0] * shell, d[1] * shell, d[2] * shell] };
  });
});

const alpha = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${n >> 16} ${(n >> 8) & 255} ${n & 255} / ${a})`;
};
const ease = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));

type Colours = { cool: string; glow: string; warm: string; ink: string; muted: string; dark: boolean };

/** The coordinator: a dark glass sphere with a prismatic rim. */
function drawCore(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, c: Colours) {
  const glow = ctx.createRadialGradient(x, y, r * 0.7, x, y, r * 2.5);
  glow.addColorStop(0, alpha(c.glow, c.dark ? 0.34 : 0.2));
  glow.addColorStop(1, alpha(c.glow, 0));
  ctx.fillStyle = glow;
  ctx.fillRect(x - r * 2.5, y - r * 2.5, r * 5, r * 5);

  const disc = () => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
  };
  ctx.save();
  disc();
  ctx.clip();
  const body = ctx.createRadialGradient(x - r * 0.2, y - r * 0.25, r * 0.1, x, y, r);
  body.addColorStop(0, c.dark ? '#141b24' : '#ffffff');
  body.addColorStop(0.62, c.dark ? '#05070a' : '#dfe9f3');
  body.addColorStop(0.9, c.dark ? '#20384f' : '#a9c7e2');
  body.addColorStop(1, c.dark ? '#86bbe8' : '#5f93c2');
  ctx.fillStyle = body;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  // Warm light passing through the lower edge.
  const warm = ctx.createRadialGradient(x + r * 0.42, y + r * 0.62, 0, x + r * 0.42, y + r * 0.62, r * 0.85);
  warm.addColorStop(0, 'rgb(255 168 104 / 0.85)');
  warm.addColorStop(0.45, 'rgb(255 140 80 / 0.22)');
  warm.addColorStop(1, 'rgb(255 140 80 / 0)');
  ctx.fillStyle = warm;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  // Softbox reflection.
  ctx.translate(x - r * 0.3, y - r * 0.5);
  ctx.rotate(-0.55);
  ctx.scale(1, 0.46);
  const shine = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.52);
  shine.addColorStop(0, 'rgb(255 255 255 / 0.95)');
  shine.addColorStop(0.55, 'rgb(255 255 255 / 0.35)');
  shine.addColorStop(1, 'rgb(255 255 255 / 0)');
  ctx.fillStyle = shine;
  ctx.fillRect(-r, -r, r * 2, r * 2);
  ctx.restore();

  const rim = ctx.createConicGradient(-2.2, x, y);
  for (const [stop, colour] of [[0, '#ffffff'], [0.16, '#9fd4ff'], [0.34, '#c9b8ff'], [0.5, '#ffb07a'], [0.62, '#ffe0b8'], [0.8, '#8fe0d8'], [1, '#ffffff']] as const) rim.addColorStop(stop, colour);
  disc();
  ctx.strokeStyle = rim;
  ctx.lineWidth = Math.max(1.5, r * 0.035);
  ctx.stroke();
}

function drawBead(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, tint: string, light: number, c: Colours) {
  if (light > 0.02) {
    const halo = ctx.createRadialGradient(x, y, 0, x, y, r * 4.6);
    halo.addColorStop(0, alpha(tint, 0.5 * light));
    halo.addColorStop(1, alpha(tint, 0));
    ctx.fillStyle = halo;
    ctx.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
  }
  const bead = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.05, x, y, r);
  bead.addColorStop(0, '#ffffff');
  bead.addColorStop(0.42, tint);
  bead.addColorStop(1, c.dark ? alpha(tint, 0.22) : tint);
  ctx.fillStyle = bead;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

type Props = {
  /** Agent names that start together, step by step. Without it, the network idles and names its phases. */
  steps?: string[][];
  /** Leaves the middle empty and spreads the agents around whatever stands in front, such as the portrait. */
  around?: boolean;
};

/** The QA agent team as a slowly turning network. It fills its parent, which has to be positioned. */
export function AgentField({ steps, around = false }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();
  const key = JSON.stringify(steps ?? null);

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext('2d');
    if (!el || !ctx) return;
    const order: string[][] | null = JSON.parse(key);
    const stepOf = new Map<string, number>();
    order?.forEach((names, i) => names.forEach((n) => stepOf.has(n) || stepOf.set(n, i)));

    const css = getComputedStyle(document.documentElement);
    const read = (name: string) => css.getPropertyValue(name).trim();
    const c: Colours = { cool: read('--accent'), glow: theme === 'dark' ? '#3f86c8' : '#5a97cc', warm: theme === 'dark' ? read('--warm') : '#dc6a22', ink: read('--ink'), muted: read('--muted'), dark: theme === 'dark' };
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const labels = around
      ? []
      : order
      ? agents.filter((a) => stepOf.has(a.name) && (order[stepOf.get(a.name)!]?.length ?? 0) <= 3).map((a) => ({ text: a.name, at: a.at, step: stepOf.get(a.name)! }))
      : agentPhases.map((p, i) => ({ text: p.name, at: phaseAt[i], step: -1 }));
    const shown = labels.map(() => 0);

    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = false;
    let last = 0;
    let time = 0;
    let yaw = 4.9; // A start angle with no agent in front of the coordinator.
    const lean = { x: 0, y: 0, tx: 0, ty: 0 };

    const draw = () => {
      const size = Math.min(width, height);
      const R = size * (width < 420 ? 0.33 : 0.36);
      const [Rx, Ry] = around ? [width * 0.44, height * 0.44] : [R, R];
      const [cx, cy, core] = [width / 2, height / 2, size * 0.125];
      const [sy, cosy] = [Math.sin(yaw + lean.x), Math.cos(yaw + lean.x)];
      const tilt = -0.3 + lean.y;
      const [sx, cosx] = [Math.sin(tilt), Math.cos(tilt)];
      const project = ([x, y, z]: Vec) => {
        const X = x * cosy + z * sy;
        const Z = z * cosy - x * sy;
        const Y = y * cosx - Z * sx;
        const depth = y * sx + Z * cosx;
        const k = 3.4 / (3.4 - depth);
        return { x: cx + X * Rx * k, y: cy + Y * Ry * k, z: depth, k };
      };
      ctx.clearRect(0, 0, width, height);

      // Orbits
      for (const [tiltBy, squash, reach] of [[-0.42, 0.3, 1.12], [0.62, 0.24, 1.2]] as const) {
        const ring = ctx.createConicGradient(tiltBy + 0.6, cx, cy);
        const strength = c.dark ? 0.5 : 0.6;
        ring.addColorStop(0, alpha(c.cool, strength));
        ring.addColorStop(0.24, alpha(c.cool, 0.04));
        ring.addColorStop(0.5, alpha(c.warm, strength));
        ring.addColorStop(0.76, alpha(c.cool, 0.05));
        ring.addColorStop(1, alpha(c.cool, strength));
        ctx.strokeStyle = ring;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(cx, cy, around ? Rx * 1.08 : R * reach, (around ? Rx * 1.3 : R * reach) * squash, tiltBy, 0, Math.PI * 2);
        ctx.stroke();
      }

      const loop = order ? order.length * 0.65 + 3.4 : 0;
      const clock = order ? (still ? loop : time % loop) : time;
      const points = agents.map((a, i) => {
        const p = project(a.at);
        // `travel` moves a light from the coordinator to the agent, `lit` is how brightly the agent works.
        let travel = -1;
        let lit = 0;
        if (order) {
          const step = stepOf.get(a.name);
          if (step !== undefined) {
            const since = clock - step * 0.65;
            travel = still ? -1 : since / 0.55;
            lit = still ? 1 : ease((since - 0.5) / 0.25) * (1 - ease((clock - loop + 0.6) / 0.6));
          }
        } else if (!still) {
          const since = (time - ((i * 13) % agents.length) * 0.42) % (agents.length * 0.42);
          travel = since / 0.8;
          lit = ease((since - 0.7) / 0.2) * (1 - ease((since - 1.2) / 1.6));
        }
        return { ...p, travel, lit, dim: order !== null && !stepOf.has(a.name) };
      }).sort((a, b) => a.z - b.z);

      const paint = (front: boolean) => {
        for (const p of points) {
          if (p.z >= 0 !== front) continue;
          const near = (p.z + 1.1) / 2.2;
          const tint = p.lit > 0.05 ? c.warm : c.cool;
          const base = (c.dark ? 0.08 : 0.14) + near * (c.dark ? 0.2 : 0.24);
          const line = ctx.createLinearGradient(cx, cy, p.x, p.y);
          line.addColorStop(0, alpha(tint, 0));
          line.addColorStop(1, alpha(tint, (p.dim ? 0.35 : 1) * base + p.lit * 0.55));
          ctx.strokeStyle = line;
          ctx.lineWidth = 0.8 + p.lit * 0.9;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          if (p.travel > 0 && p.travel < 1) {
            const at = ease(p.travel);
            drawBead(ctx, cx + (p.x - cx) * at, cy + (p.y - cy) * at, 2.2, c.warm, 1, c);
          }
          ctx.globalAlpha = (p.dim ? 0.4 : 1) * (0.35 + near * 0.65);
          drawBead(ctx, p.x, p.y, (around ? Math.min(7, width * 0.011) : size * 0.0125) * p.k * (0.75 + near * 0.5 + p.lit * 0.5), tint, Math.max(p.lit, c.dark ? 0.1 : 0), c);
          ctx.globalAlpha = 1;
        }
      };
      paint(false);
      if (!around) drawCore(ctx, cx, cy, core, c);
      paint(true);

      // Names, nearest first. One that would cover another stays hidden until there is room.
      ctx.font = `600 ${width < 420 ? 12 : 13.5}px "Archivo Variable", sans-serif`;
      ctx.textBaseline = 'middle';
      const taken: [number, number, number, number][] = [];
      labels
        .map((l, i) => ({ ...l, i, p: project(l.at.map((n) => n * (order ? 1.1 : 1.3)) as Vec) }))
        .sort((a, b) => b.p.z - a.p.z)
        .forEach(({ text, i, p, step }) => {
          const w = ctx.measureText(text).width;
          const x = Math.min(Math.max(p.x > cx ? p.x + 10 : p.x - w - 10, 4), width - w - 4);
          const y = Math.min(Math.max(p.y, 12), height - 12);
          const box: [number, number, number, number] = [x - 8, y - 11, x + w + 8, y + 11];
          const free = !taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1]);
          const coversCore = Math.hypot(Math.max(box[0] - cx, 0, cx - box[2]), Math.max(box[1] - cy, 0, cy - box[3])) < core;
          const ready = order ? still || clock > step * 0.65 + 0.5 : p.z > 0.05;
          const goal = free && ready && !coversCore ? 1 : 0;
          if (goal) taken.push(box);
          shown[i] = still ? goal : shown[i] + (goal - shown[i]) * 0.09;
          if (shown[i] < 0.02) return;
          ctx.globalAlpha = shown[i];
          ctx.fillStyle = c.ink;
          ctx.fillText(text, x, y);
          ctx.globalAlpha = 1;
        });
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      time += dt;
      yaw += dt * (order ? 0.07 : 0.11);
      lean.x += (lean.tx - lean.x) * 0.05;
      lean.y += (lean.ty - lean.y) * 0.05;
      draw();
      frame = requestAnimationFrame(tick);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      if (!width || !visible) return;
      if (still) return draw();
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const resize = new ResizeObserver(([entry]) => {
      ({ width, height } = entry.contentRect);
      const ratio = Math.min(devicePixelRatio, 2);
      el.width = Math.round(width * ratio);
      el.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      update();
    });
    const watch = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    const onMove = (e: PointerEvent) => {
      const box = el.getBoundingClientRect();
      lean.tx = ((e.clientX - box.left) / box.width - 0.5) * 0.7;
      lean.ty = ((e.clientY - box.top) / box.height - 0.5) * -0.4;
    };
    const onLeave = () => void (lean.tx = lean.ty = 0);
    resize.observe(el);
    watch.observe(el);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    void document.fonts.ready.then(() => still && update());
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      watch.disconnect();
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
    };
  }, [key, theme, around]);

  const label = steps
    ? `Agent network with ${new Set(steps.flat()).size} agents lit for the chosen request`
    : `Network of ${agentCount} AI agents: a coordinator linked to ${agentCount - 1} specialists in ${agentPhases.length} testing phases`;
  // Out of the layout flow: its pixel size grows with the screen's density and must never stretch the box it fills.
  return <canvas ref={canvas} role="img" aria-label={label} className="absolute inset-0 size-full" />;
}
