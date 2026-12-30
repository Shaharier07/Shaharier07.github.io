import { skillEvidence, skillGroups } from '../../data/skills';

/**
 * The star map of the skills. Each group of skills is a constellation, and a line between two constellations means that
 * one piece of work used skills of both. Nothing here says how good anybody is at a skill: all stars are the same size.
 */
type Side = 'l' | 'r' | 't' | 'b';
/** Place inside the constellation, the side the name stands on, and after how many letters (em) the name may wrap. */
type Star = readonly [x: number, y: number, side: Side, wrap?: number];
type Shape = {
  size: readonly [number, number];
  title: readonly [x: number, y: number, align: 'left' | 'center'];
  /** Another place for the title on the tall map, to leave room for a line. */
  tallTitle?: readonly [number, number];
  /** Where the constellation lies on the wide and on the tall map. */
  wide: readonly [number, number];
  tall: readonly [number, number];
  stars: readonly Star[];
  /** Pairs of stars that are joined besides each star and the next one, and the steps that are not joined. */
  extra?: readonly (readonly [number, number])[];
  gaps?: readonly number[];
};

export const sheets = { wide: { width: 1184, height: 776 }, tall: { width: 760, height: 1440 } } as const;
export type Sheet = keyof typeof sheets;

const shapes: Record<string, Shape> = {
  // The Plough, the first one everybody finds in the sky.
  'AI-driven testing': {
    size: [340, 400], title: [6, 0, 'left'], wide: [6, 44], tall: [0, 30],
    stars: [[212, 66, 'r', 6.5], [152, 112, 'r'], [170, 176, 'r', 7.5], [144, 238, 'l', 8.6], [118, 306, 'l', 6], [200, 342, 'b', 9.5], [226, 268, 'r', 8]],
    extra: [[6, 3]],
  },
  // A magnifying glass.
  'Manual testing': {
    size: [590, 420], title: [250, 4, 'center'], tallTitle: [420, 34], wide: [308, 0], tall: [16, 424],
    stars: [
      [356, 209, 'r'], [344, 140, 'r'], [292, 88, 'r'], [208, 88, 'l'], [156, 140, 'l'], [144, 209, 'l'], [181, 272, 'l'], [250, 298, 'b'],
      [319, 272, 'r'], [368, 320, 'r'], [418, 366, 'r'], [468, 412, 'r'],
    ],
    extra: [[8, 0]],
  },
  // A robot arm: base, elbow, wrist and gripper.
  'Automation testing': {
    size: [345, 400], title: [40, 0, 'left'], wide: [826, 18], tall: [408, 0],
    stars: [[200, 286, 'r'], [240, 352, 'r'], [160, 352, 'l'], [132, 186, 'l'], [188, 112, 'l'], [246, 84, 'r', 6], [252, 152, 'r', 6]],
    extra: [[2, 0], [0, 3], [4, 6]], gaps: [2, 5],
  },
  // A request goes out, turns around and comes back as a response.
  'API testing': {
    size: [400, 260], title: [6, 0, 'left'], wide: [6, 478], tall: [160, 1190],
    stars: [[66, 100, 't'], [186, 82, 't'], [268, 140, 'r', 6.5], [190, 200, 'b'], [62, 182, 'b', 8]],
  },
  // A branch that leaves the main line.
  'Development and version control': {
    size: [345, 330], title: [142, 200, 'left'], wide: [828, 436], tall: [410, 850],
    stars: [[112, 300, 'r'], [118, 212, 'l'], [70, 128, 'l'], [166, 118, 'l'], [246, 96, 'r']],
    extra: [[1, 3]], gaps: [2],
  },
  // A shield.
  'SQA management': {
    size: [460, 320], title: [226, -16, 'center'], wide: [396, 460], tall: [0, 880],
    stars: [[314, 78, 'r'], [318, 142, 'r'], [292, 208, 'r'], [240, 262, 'b'], [188, 208, 'l', 8], [162, 142, 'l'], [166, 78, 'l'], [240, 60, 't']],
    extra: [[7, 0]],
  },
};

/** For a group whose number of skills no longer fits its drawing: stars on a zigzag, with names on both sides. */
const zigzag = (count: number, [width, height]: Shape['size']): Star[] =>
  Array.from({ length: count }, (_, i) => [width / 2 + (i % 2 ? 22 : -22), 64 + ((height - 74) * (i + 0.5)) / count, i % 2 ? 'r' : 'l', 8]);

export type Point = { group: number; star: number };
export type Constellation = { name: string; skills: string[]; stars: readonly Star[]; lines: (readonly [number, number])[]; title: Shape['title']; shape?: Shape };

export const constellations: Constellation[] = skillGroups.map(({ name, skills }) => {
  const shape = shapes[name];
  const fits = shape?.stars.length === skills.length;
  const next = skills.slice(1).map((_, i) => [i, i + 1] as const);
  return {
    name, skills, shape: fits ? shape : shape && { ...shape, tallTitle: undefined },
    title: fits ? shape.title : [0, 0, 'left'],
    stars: fits ? shape.stars : zigzag(skills.length, shape?.size ?? [300, 400]),
    lines: fits ? [...next.filter(([i]) => !shape.gaps?.includes(i)), ...(shape.extra ?? [])] : next,
  };
});

/** A group without a place on the map: then all sizes of screen get the simple drawing of the phone. */
export const hasMap = constellations.every((c) => c.shape);

const find = (skill: string): Point[] => constellations.flatMap((c, group) => (c.skills.includes(skill) ? [{ group, star: c.skills.indexOf(skill) }] : []));

/** Each piece of work as a path from skill to skill. A skill that stands in two constellations also joins its two stars. */
export const works = skillEvidence.map(({ id, label, skills }) => {
  const path: Point[] = [];
  const twins: [Point, Point][] = [];
  for (const places of skills.map(find)) {
    const here = places.find((p) => p.group === path.at(-1)?.group) ?? places[0];
    path.push(here);
    twins.push(...places.filter((p) => p !== here).map((p): [Point, Point] => [here, p]));
  }
  return { id, label, skills, path, twins, groups: [...new Set([...path, ...twins.map(([, p]) => p)].map((p) => p.group))] };
});
export type Work = (typeof works)[number];

/** The lines between constellations. */
export const bridges = works.flatMap((w) =>
  [...w.path.slice(1).map((to, i): [Point, Point] => [w.path[i], to]), ...w.twins].filter(([a, b]) => a.group !== b.group).map(([from, to]) => ({ from, to, work: w.id })));

export const usedIn = (skill: string) => works.filter((w) => w.skills.includes(skill));
export const related = (group: number) => [...new Set(bridges.flatMap(({ from, to }) => (from.group === group ? [to.group] : to.group === group ? [from.group] : [])))];

/** When the light on the path of a work reaches each of its skills, from 0 at the first to 1 at the last. */
export function arrival(work: Work, skill: string) {
  if (!hasMap) return 0;
  const lengths = work.path.map((p, i) => {
    const [[ax, ay], [bx, by]] = [at('wide', work.path[Math.max(0, i - 1)]), at('wide', p)];
    return Math.hypot(bx - ax, by - ay);
  });
  const sum = (part: number[]) => part.reduce((a, b) => a + b, 0);
  return Number((sum(lengths.slice(0, work.skills.indexOf(skill) + 1)) / (sum(lengths) || 1)).toFixed(2));
}

export const at = (sheet: Sheet, { group, star }: Point) => {
  const { shape, stars } = constellations[group];
  const [x, y] = shape![sheet];
  return [x + stars[star][0], y + stars[star][1]] as const;
};

/** Bends that keep the long lines clear of the names: two control points, as steps from the start and from the end. */
const bends: Record<string, Record<Sheet, readonly [number, number, number, number]>> = {
  'Persistent Testing History>Retesting': { wide: [34, -80, -66, 46], tall: [64, 102, 110, -73] },
  'Test Case Design>Test Planning': { wide: [22, 64, 50, -62], tall: [22, 40, 50, -40] },
  'TypeScript>TypeScript': { wide: [22, 60, 22, -60], tall: [90, 200, 60, -200] },
  'Node.js>Node.js': { wide: [22, 60, 22, -60], tall: [90, 200, 90, -200] },
};

export function line(sheet: Sheet, from: Point, to: Point) {
  const [[ax, ay], [bx, by]] = [at(sheet, from), at(sheet, to)];
  if (from.group === to.group) return `L${bx} ${by}`;
  const names = [from, to].map((p) => constellations[p.group].skills[p.star]);
  const bend = bends[names.join('>')]?.[sheet] ?? [(by - ay) * 0.12, (by - ay) * 0.35, (by - ay) * 0.12, (ay - by) * 0.35];
  return `C${[ax + bend[0], ay + bend[1], bx + bend[2], by + bend[3], bx, by].map((n) => n.toFixed(1)).join(' ')}`;
}
