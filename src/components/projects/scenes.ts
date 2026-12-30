import type { ComponentType } from 'react';
import type { Project } from '../../data/projects';
import { useCycle } from '../../hooks/useCycle';
import { useLive } from '../../hooks/useLive';
import { Customization } from './Customization';
import { Ecosystem } from './Ecosystem';
import type { SceneProps } from './kit';
import { Pipeline } from './Pipeline';
import { PointOfSale } from './PointOfSale';
import { Requests } from './Requests';

export type Scene = {
  Drawing: ComponentType<SceneProps>;
  /** `wide` runs across the page. The others stand on one side of the text. */
  layout: 'wide' | 'left' | 'right';
  /** How long each stage stays, in milliseconds. */
  pace: number;
  /** The drawing itself shows the text of its stages, so nothing is added under it. */
  complete?: boolean;
};

/** The marketplace is not here: it has two views and runs by itself. */
export const scenes: Record<Exclude<NonNullable<Project['illustration']>, 'marketplace'>, Scene> = {
  agents: { Drawing: Ecosystem, layout: 'wide', pace: 2600, complete: true },
  layers: { Drawing: Pipeline, layout: 'wide', pace: 3200 },
  customization: { Drawing: Customization, layout: 'left', pace: 4200 },
  pos: { Drawing: PointOfSale, layout: 'right', pace: 3800 },
  requests: { Drawing: Requests, layout: 'wide', pace: 3400, complete: true },
};

/** Runs the story of one project. Only a scene near the middle of the screen moves, so there is one at a time to look at. */
export function useStory({ stages = [] }: Project, pace = 4000) {
  const { ref, live } = useLive<HTMLDivElement>('-30% 0px');
  const [step, choose] = useCycle(Math.max(1, stages.length), live, pace);
  return { stage: { ref, 'data-stage': '' }, scene: { stages, step, choose }, scope: stages[step]?.scope ?? [] };
}
