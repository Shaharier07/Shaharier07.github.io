import { useEffect, useImperativeHandle, useRef, type Ref } from 'react';
import { agentCount, agentPhases } from '../data/ai';
import { useTheme } from '../hooks/useTheme';
import { glide } from '../utils/pointer';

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
/** The agents, and after them the coordinator in the middle. */
export const networkNames = [...agents.map((a) => a.name), 'Coordinator'];
const hub = agents.length;

const ease = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x));

type Colours = { cool: string; glow: string; warm: string; ink: string; muted: string; dark: boolean };

/** The coordinator: a dark glass sphere with a prismatic rim. The warm light inside leans towards the chosen agent. */
function drawCore(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, c: Colours, towards: { x: number; y: number; pull: number }) {
  const glow = ctx.createRadialGradient(x, y, r * 0.7, x, y, r * 2.5);
  glow.addColorStop(0, alpha(c.glow, (c.dark ? 0.34 : 0.2) + towards.pull * 0.14));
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
  const [wx, wy] = [x + r * (0.42 + (towards.x - 0.42) * towards.pull), y + r * (0.62 + (towards.y - 0.62) * towards.pull)];
  const warm = ctx.createRadialGradient(wx, wy, 0, wx, wy, r * (0.85 + towards.pull * 0.25));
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

/** A picked agent and where everything is in the drawing, so that a card can be placed next to it. */
export type Pick = { name: string; x: number; y: number; r: number; others: { x: number; y: number; weight: number }[] };
export type NetworkControl = { choose: (name: string | null) => void };

type Props = {
  /** Agent names that start together, step by step. Without it, the network idles and names its phases. */
  steps?: string[][];
  /** Leaves the middle empty and spreads the agents around whatever stands in front, such as the portrait. */
  around?: boolean;
  /** Makes the agents answer to the mouse and to taps. Called when another agent is picked, or none. */
  onPick?: (pick: Pick | null) => void;
  /** Picks an agent from outside, for the keyboard. */
  control?: Ref<NetworkControl>;
};

/** The QA agent team as a slowly turning network. It fills its parent, which has to be positioned. */
export function AgentField({ steps, around = false, onPick, control }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const report = useRef(onPick);
  const choose = useRef<NetworkControl['choose']>(() => {});
  useEffect(() => void (report.current = onPick));
  useImperativeHandle(control, () => ({ choose: (name) => choose.current(name) }), []);
  const interactive = onPick !== undefined;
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

    // The picked agent, and how far each agent has faded into being picked or connected to it. All 0 to 1.
    let active: number | null = null;
    type Relatives = Map<number, 'chain' | 'phase'>;
    let relatives: Relatives = new Map();
    // The connections on show. Those of the agent before fade out while the new ones come up.
    let links: { from: number; to: Relatives; light: number }[] = [];
    let since = 0;
    let quiet = 0;
    let spin = 1;
    const focus = new Float32Array(agents.length + 1);
    const near = new Float32Array(agents.length + 1);
    const mouse = { x: 0, y: 0, inside: false };
    const coarse = matchMedia('(pointer: coarse)').matches;
    let placed: { i: number; x: number; y: number; r: number; front: boolean }[] = [];

    /** Who works with an agent: the steps before and after it in the chosen request, and the rest of its phase. */
    const relativesOf = (i: number) => {
      const found: Relatives = new Map();
      if (i === hub) {
        agents.forEach((a, k) => stepOf.has(a.name) && found.set(k, 'chain'));
        return found;
      }
      agents.forEach((a, k) => k !== i && a.phase === agents[i].phase && found.set(k, 'phase'));
      order?.forEach((names, step) => {
        if (!names.includes(agents[i].name)) return;
        for (const team of [names, order[step - 1], order[step + 1]]) {
          // Lines to a whole crowd of testers would say nothing.
          if (team && team.length <= 3) for (const n of team) if (n !== agents[i].name) found.set(agents.findIndex((a) => a.name === n), 'chain');
        }
      });
      return found;
    };

    const settle = (seconds: number) => {
      const k = still ? 1 : glide(seconds, 9);
      for (let i = 0; i <= hub; i++) {
        focus[i] += ((active === i ? 1 : 0) - focus[i]) * k;
        near[i] += ((relatives.has(i) ? 1 : 0) - near[i]) * k;
      }
      for (const link of links) link.light += ((link.to === relatives ? 1 : 0) - link.light) * k;
      links = links.filter((link) => link.to === relatives || link.light > 0.01);
      quiet += ((active === null ? 0 : 1) - quiet) * k;
      // The network slows down for a visitor, and holds still while an agent is picked.
      spin += ((active !== null ? 0 : mouse.inside ? 0.35 : 1) - spin) * k;
      since += seconds;
    };

    let frameTime = 1 / 60;
    const draw = () => {
      const size = Math.min(width, height);
      const R = size * (width < 420 ? 0.33 : 0.36);
      // A wide panel, as on tablets, gives the agents more room to be tapped.
      const [Rx, Ry] = around ? [width * 0.44, height * 0.44] : [R * Math.min(Math.max(width / height, 1), 1.3), R];
      const [cx, cy, core] = [width / 2, height / 2, size * 0.125 * (1 + focus[hub] * 0.1 + quiet * 0.02 * Math.sin(time * 3.2))];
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
        ctx.ellipse(cx, cy, around ? Rx * 1.08 : Rx * reach, (around ? Rx * 1.3 : R * reach) * squash, tiltBy, 0, Math.PI * 2);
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
        // A picked agent leans a few pixels towards the mouse.
        if (focus[i] > 0.01 && mouse.inside) {
          p.x += Math.max(-6, Math.min(6, (mouse.x - p.x) * 0.3)) * focus[i];
          p.y += Math.max(-6, Math.min(6, (mouse.y - p.y) * 0.3)) * focus[i];
        }
        const own = Math.max(focus[i], near[i], focus[hub]);
        return { ...p, i, travel, lit: Math.max(lit * (1 - quiet * (1 - own) * 0.6), focus[i]), dim: order !== null && !stepOf.has(a.name), fade: 1 - quiet * (1 - own) * 0.55 };
      }).sort((a, b) => a.z - b.z);
      const sizeOf = (p: (typeof points)[number]) =>
        (around ? Math.min(7, width * 0.011) : size * 0.0125 * (coarse ? 1.2 : 1)) * p.k * (0.75 + ((p.z + 1.1) / 2.2) * 0.5 + p.lit * 0.5)
        * (1 + focus[p.i] * 0.45 + near[p.i] * (0.14 + 0.1 * Math.sin(time * 4 + p.i)));
      placed = points.map((p) => ({ i: p.i, x: p.x, y: p.y, r: sizeOf(p), front: p.z >= 0 }));

      // Light on the wall behind the picked agent.
      for (const p of points) {
        if (focus[p.i] < 0.01) continue;
        const wall = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, size * 0.3);
        wall.addColorStop(0, alpha(c.warm, (c.dark ? 0.3 : 0.26) * focus[p.i]));
        wall.addColorStop(0.45, alpha(c.warm, 0.09 * focus[p.i]));
        wall.addColorStop(1, alpha(c.warm, 0));
        ctx.fillStyle = wall;
        ctx.fillRect(p.x - size * 0.3, p.y - size * 0.3, size * 0.6, size * 0.6);
      }

      /** Lights that run along a line, one after another. */
      const stream = (at: (t: number) => [number, number], tint: string, count: number, strength: number) => {
        if (still) return;
        const was = ctx.globalAlpha;
        for (let n = 0; n < count; n++) {
          const t = (time * 0.55 + n / count) % 1;
          ctx.globalAlpha = was * strength * Math.sin(t * Math.PI);
          drawBead(ctx, ...at(t), 2, tint, 1, c);
        }
        ctx.globalAlpha = was;
      };

      /** Curved lines from the picked agent to the ones it works with: warm along the request, cool within its phase. */
      const paintLinks = () => {
        for (const { from: start, to: ends, light: strength } of links) {
          const from = points.find((p) => p.i === start);
          if (!from) continue;
          for (const to of points) {
            const kind = ends.get(to.i);
            if (!kind) continue;
            const tint = kind === 'chain' ? c.warm : c.cool;
            // Bent away from the middle, so that no line runs through the coordinator.
            const [mx, my] = [(from.x + to.x) / 2 - cx, (from.y + to.y) / 2 - cy];
            const push = Math.max(1.12, (core * 2.1) / Math.max(Math.hypot(mx, my), 1));
            const [bx, by] = [cx + mx * Math.min(push, 4), cy + my * Math.min(push, 4)];
            ctx.strokeStyle = alpha(tint, (kind === 'chain' ? 0.7 : 0.5) * strength);
            ctx.lineWidth = kind === 'chain' ? 1.6 : 1.1;
            ctx.beginPath();
            ctx.moveTo(from.x, from.y);
            ctx.quadraticCurveTo(bx, by, to.x, to.y);
            ctx.stroke();
            stream((t) => [(1 - t) ** 2 * from.x + 2 * t * (1 - t) * bx + t * t * to.x, (1 - t) ** 2 * from.y + 2 * t * (1 - t) * by + t * t * to.y], tint, 2, strength);
          }
        }
      };

      const paint = (front: boolean) => {
        for (const p of points) {
          if (p.z >= 0 !== front) continue;
          const depth = (p.z + 1.1) / 2.2;
          const tint = p.lit > 0.05 ? c.warm : c.cool;
          const base = (c.dark ? 0.08 : 0.14) + depth * (c.dark ? 0.2 : 0.24);
          const line = ctx.createLinearGradient(cx, cy, p.x, p.y);
          line.addColorStop(0, alpha(tint, 0));
          line.addColorStop(1, alpha(tint, Math.min(((p.dim ? 0.35 : 1) * base + p.lit * 0.55 + near[p.i] * 0.2) * p.fade, 1)));
          ctx.strokeStyle = line;
          ctx.lineWidth = 0.8 + p.lit * 0.9 + focus[p.i] * 0.8;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          if (p.travel > 0 && p.travel < 1) {
            const at = ease(p.travel);
            drawBead(ctx, cx + (p.x - cx) * at, cy + (p.y - cy) * at, 2.2, c.warm, 1, c);
          }
          const own = Math.max(focus[p.i], near[p.i]);
          if (own > 0.02) stream((t) => [cx + (p.x - cx) * t, cy + (p.y - cy) * t], focus[p.i] > near[p.i] ? c.warm : c.cool, focus[p.i] > near[p.i] ? 3 : 1, own);
          const r = sizeOf(p);
          ctx.globalAlpha = Math.max((p.dim ? 0.4 : 1) * (0.35 + depth * 0.65) * p.fade, own);
          drawBead(ctx, p.x, p.y, r, tint, Math.max(p.lit, near[p.i] * 0.6, c.dark ? 0.1 : 0), c);
          if (focus[p.i] > 0.02) {
            // A ring closes around the picked agent while a ripple runs outwards.
            ctx.strokeStyle = alpha(c.warm, 0.85 * focus[p.i]);
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.arc(p.x, p.y, r * (2.6 - focus[p.i] * 0.8), 0, Math.PI * 2);
            ctx.stroke();
            const ripple = since / 0.8;
            if (!still && active === p.i && ripple < 1) {
              ctx.strokeStyle = alpha(c.warm, 0.5 * (1 - ripple));
              ctx.beginPath();
              ctx.arc(p.x, p.y, r * (1.8 + ease(ripple) * 4), 0, Math.PI * 2);
              ctx.stroke();
            }
          }
          ctx.globalAlpha = 1;
        }
      };
      paint(false);
      if (!around) {
        const chosen = points.reduce((sum, p) => ({ x: sum.x + (p.x - cx) * focus[p.i], y: sum.y + (p.y - cy) * focus[p.i], pull: Math.max(sum.pull, focus[p.i]) }), { x: 0, y: 0, pull: focus[hub] });
        const reach = Math.hypot(chosen.x, chosen.y) || 1;
        drawCore(ctx, cx, cy, core, c, { x: (chosen.x / reach) * 0.72, y: (chosen.y / reach) * 0.72, pull: chosen.pull });
        paintLinks();
      }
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
          const x = Math.min(Math.max(p.x > cx ? p.x + 10 : p.x - w - 10, 12), width - w - 12);
          const y = Math.min(Math.max(p.y, 12), height - 12);
          const box: [number, number, number, number] = [x - 8, y - 11, x + w + 8, y + 11];
          const free = !taken.some((t) => box[0] < t[2] && box[2] > t[0] && box[1] < t[3] && box[3] > t[1]);
          const coversCore = Math.hypot(Math.max(box[0] - cx, 0, cx - box[2]), Math.max(box[1] - cy, 0, cy - box[3])) < core;
          const ready = order ? still || clock > step * 0.65 + 0.5 : p.z > 0.05;
          const goal = free && ready && !coversCore ? 1 : 0;
          if (goal) taken.push(box);
          shown[i] = still ? goal : shown[i] + (goal - shown[i]) * glide(frameTime, 5.6);
          if (shown[i] < 0.02) return;
          const own = text === networkNames[active ?? -1] || relatives.has(networkNames.indexOf(text)) || active === hub;
          ctx.globalAlpha = shown[i] * (own ? 1 : 1 - quiet * 0.6);
          // A soft edge in the colour of the page keeps names readable where they cross a light.
          ctx.strokeStyle = c.dark ? 'rgb(6 8 11 / 0.7)' : 'rgb(244 247 251 / 0.8)';
          ctx.lineWidth = 4;
          ctx.lineJoin = 'round';
          ctx.strokeText(text, x, y);
          ctx.fillStyle = c.ink;
          ctx.fillText(text, x, y);
          ctx.globalAlpha = 1;
        });
    };

    // Touch devices and slow computers draw every second frame. That takes about 40% off the work, and nothing here is fast.
    const pause = coarse || navigator.hardwareConcurrency <= 4 ? 1000 / 30 : 1000 / 60;
    const tick = (now: number) => {
      if (now - last < pause * 0.8) return void (frame = requestAnimationFrame(tick));
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      time += dt;
      frameTime = dt;
      settle(dt);
      yaw += dt * (order ? 0.07 : 0.11) * spin;
      // Holds the view while an agent is picked, or it would slip away from under the mouse.
      lean.x += (lean.tx - lean.x) * glide(dt, 3) * (1 - quiet);
      lean.y += (lean.ty - lean.y) * glide(dt, 3) * (1 - quiet);
      draw();
      frame = requestAnimationFrame(tick);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      if (!width || !visible) return;
      if (still) return settle(1), draw();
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
      if (!visible) pick(null);
      update();
    });

    const pick = (i: number | null) => {
      if (i === active) return;
      active = i;
      since = 0;
      relatives = i === null ? new Map() : relativesOf(i);
      if (i !== null) links.push({ from: i, to: relatives, light: 0 });
      el.toggleAttribute('data-hot', i !== null);
      if (still) update();
      const at = i === hub ? { x: width / 2, y: height / 2, r: Math.min(width, height) * 0.125 } : placed.find((p) => p.i === i);
      report.current?.(i === null || !at ? null : {
        name: networkNames[i],
        x: at.x,
        y: at.y,
        r: at.r,
        others: [...placed.filter((p) => p.i !== i).map((p) => ({ x: p.x, y: p.y, weight: relatives.has(p.i) ? 4 : 1 })), { x: width / 2, y: height / 2, weight: 6 }],
      });
    };
    choose.current = (name) => pick(name === null ? null : networkNames.indexOf(name));

    /** The agent at a point: the nearest within reach. The picked one keeps hold a little longer, so nothing flickers. */
    const agentAt = (x: number, y: number, reach: number) => {
      const core = Math.min(width, height) * 0.125;
      const inCore = Math.hypot(x - width / 2, y - height / 2) < core;
      let best: number | null = null;
      let least = Infinity;
      for (const p of placed) {
        if (inCore && !p.front) continue;
        const away = Math.hypot(x - p.x, y - p.y);
        if (away < Math.max(p.r * 1.5, reach) * (p.i === active ? 1.5 : 1) && away < least) [best, least] = [p.i, away];
      }
      return best ?? (inCore ? hub : null);
    };
    let leaving = 0;
    const point = (i: number | null) => {
      clearTimeout(leaving);
      if (i !== null) pick(i);
      // A short grace on the way from one agent to the next.
      else if (active !== null) leaving = window.setTimeout(() => pick(null), 140);
      el.toggleAttribute('data-hot', i !== null);
    };
    const place = (e: MouseEvent) => {
      const box = el.getBoundingClientRect();
      [mouse.x, mouse.y] = [e.clientX - box.left, e.clientY - box.top];
      return box;
    };
    // After a tap, Safari leaves a mouse that nobody holds at the same spot. It must not close the card when the page scrolls.
    const touch = { x: -99, y: -99 };
    const onTouch = (e: PointerEvent) => {
      [touch.x, touch.y] = e.pointerType === 'mouse' ? [-99, -99] : [e.clientX, e.clientY];
    };
    const byFinger = (e: PointerEvent) => e.pointerType === 'touch' || Math.hypot(e.clientX - touch.x, e.clientY - touch.y) < 2;
    const onMove = (e: PointerEvent) => {
      if (byFinger(e)) return;
      const box = place(e);
      mouse.inside = true;
      lean.tx = (mouse.x / box.width - 0.5) * 0.7;
      lean.ty = (mouse.y / box.height - 0.5) * -0.4;
      if (interactive) point(agentAt(mouse.x, mouse.y, 18));
    };
    const onLeave = (e: PointerEvent) => {
      if (byFinger(e)) return;
      lean.tx = lean.ty = 0;
      mouse.inside = false;
      if (interactive) point(null);
    };
    // Taps. A mouse has already picked by moving, and a scrolling finger sends no click.
    const onClick = (e: MouseEvent) => {
      if (!interactive || mouse.inside) return;
      place(e);
      const i = agentAt(mouse.x, mouse.y, 30);
      pick(i === active ? null : i);
    };
    resize.observe(el);
    watch.observe(el);
    document.addEventListener('pointerdown', onTouch, true);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('click', onClick);
    void document.fonts.ready.then(() => still && update());
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(leaving);
      if (active !== null) report.current?.(null);
      resize.disconnect();
      watch.disconnect();
      document.removeEventListener('pointerdown', onTouch, true);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('click', onClick);
    };
  }, [key, theme, around, interactive]);

  const label = steps
    ? `Agent network with ${new Set(steps.flat()).size} agents lit for the chosen request`
    : `Network of ${agentCount} AI agents: a coordinator linked to ${agentCount - 1} specialists in ${agentPhases.length} testing phases`;
  // Out of the layout flow: its pixel size grows with the screen's density and must never stretch the box it fills.
  return <canvas ref={canvas} role="img" aria-label={label} className="absolute inset-0 size-full" />;
}
