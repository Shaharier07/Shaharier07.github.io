import { ArrowRight, Crosshair, X } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { automationSteps } from '../../data/automation';
import { Flow } from '../Flow';
import { Stage } from '../Stage';

const Line = ({ w }: { w: number }) => <span className="file-line" style={{ width: `${w}%` }} />;
const Row = ({ lit, children }: { lit?: boolean; children: ReactNode }) => <span className="file-row" data-lit={lit}>{children}</span>;

/** What the inside of each file looks like. The lit row is the piece that is handed on. */
const insides: ReactNode[] = [
  <><Row><Line w={62} /></Row><Row lit><b>1</b><Line w={66} /></Row><Row><b>2</b><Line w={52} /></Row><Row><b>3</b><Line w={60} /></Row></>,
  <><Row><b>Scenario</b><Line w={34} /></Row><Row><b>Given</b><Line w={42} /></Row><Row lit><b>When</b><Line w={46} /></Row><Row><b>Then</b><Line w={36} /></Row></>,
  <><Row><b>When</b><Line w={50} /></Row><Row lit><ArrowRight size={14} /><Line w={58} /></Row><Row><b>Then</b><Line w={38} /></Row><Row><ArrowRight size={14} /><Line w={46} /></Row></>,
  <><Row><b>class</b><Line w={44} /></Row><Row><Crosshair size={14} /><Line w={52} /></Row><Row lit><Crosshair size={14} /><Line w={60} /></Row><Row><Crosshair size={14} /><Line w={40} /></Row></>,
  <><Row><i className="file-failed"><X size={12} strokeWidth={3} /></i><Line w={56} /></Row><span className="file-shot"><Line w={50} /><Line w={34} /><span /></span></>,
];

/** The height of the lit row in each file, in px. The rows are 1.75rem high and start below the head, see .file. */
const lit = [92, 120, 92, 120, 134];
const HEIGHT = 184;

/**
 * Five files next to each other. One piece is handed from file to file, and the ID of the test case runs through all of them.
 * Lights run only into and out of the chosen file.
 */
export const FileFlow = ({ stage, onStage }: { stage: number; onStage: (stage: number) => void }) => (
  <Stage>
    <ol className="files">
      {automationSteps.map((step, i) => (
        <li key={step.name} data-now={stage === i} className="file-step rise" style={{ '--i': i } as CSSProperties}>
          <span aria-hidden="true" className="file">
            <span className="file-head"><b>ID</b></span>
            {insides[i]}
          </span>
          {i < 4 && (
            <span aria-hidden="true" className="file-join">
              <svg className="max-md:hidden" width="100%" height={HEIGHT} viewBox={`0 0 40 ${HEIGHT}`} preserveAspectRatio="none">
                <Flow d={`M0 ${lit[i]}C20 ${lit[i]} 20 ${lit[i + 1]} 40 ${lit[i + 1]}`} count={1} seconds={2.8} active={stage === i || stage === i + 1} />
              </svg>
              <svg className="md:hidden" width="100%" height="36" viewBox="0 0 128 36"><Flow d="M84 0V36" count={1} seconds={2.8} active={stage === i || stage === i + 1} /></svg>
            </span>
          )}
          <h3 className="file-name">
            <button type="button" aria-pressed={stage === i} aria-controls="code-panel" onClick={() => onStage(i)}>{i + 1}. {step.name}</button>
          </h3>
          <p className="file-text">{step.text}</p>
        </li>
      ))}
      <li aria-hidden="true" className="file-thread"><i /></li>
    </ol>
  </Stage>
);
