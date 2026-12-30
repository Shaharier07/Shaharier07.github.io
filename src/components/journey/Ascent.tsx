import { ArrowUpRight } from 'lucide-react';
import { useEffect, useState, type CSSProperties } from 'react';
import { Link } from 'react-router';
import { jobs } from '../../data/experience';
import { CheckList } from '../CheckList';
import { Flow } from '../Flow';
import { Placeholder } from '../Placeholder';
import { RoleSketch } from './RoleSketch';
import { curves, useSpots } from './wires';

/** From the first job up to the present one. */
const steps = jobs.toReversed();
/** Columns that give a job with more to say more room, but not all of it. */
const columns = steps.map((job) => `minmax(0, ${(0.7 + Math.sqrt(job.duties.join().length) / 17).toFixed(2)}fr)`).join(' ');

/**
 * The career as a climb: one line that draws itself with the scroll and rises from job to job, with the work of each job under it.
 * On small screens it runs down along the jobs.
 */
export function Ascent() {
  const { ref, chart } = useSpots<HTMLDivElement>();
  const current = steps.findIndex((job) => job.current);
  const [chosen, choose] = useState(current < 0 ? steps.length - 1 : current);

  // Beside the running line, the job in the middle of the screen is the chosen one. In the climb all of them are in view, and the visitor chooses.
  useEffect(() => {
    const narrow = matchMedia('(width < 64rem)');
    const items = [...ref.current!.querySelectorAll('li[data-on]')];
    const observer = new IntersectionObserver((entries) => {
      const middle = entries.findLast((entry) => entry.isIntersecting);
      if (middle && narrow.matches) choose(items.indexOf(middle.target));
    }, { rootMargin: '-40% 0px -59% 0px' });
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, [ref]);

  const points = chart ? steps.map((_, i) => chart.at[i]) : [];
  const segments = curves(points);
  const start = points[0] && `M${points[0].x} ${points[0].y}`;
  const end = points.at(-1);
  const upwards = end && end.y < points[0].y;
  // The present job is still going on, so the line runs on beyond it.
  const beyond = upwards ? (chart!.width - end.x) / 2 : 0;
  const whole = end && `${start}${segments.join('')}${upwards ? `c${beyond} 0 ${beyond * 1.4} -6 ${beyond * 2 + 24} -26` : ''}`;
  // How far along the line each job is, so that its light goes on when the tip gets there.
  const parts = points.map((p, i) => (i ? Math.hypot(p.x - points[i - 1].x, p.y - points[i - 1].y) : 0));
  const total = parts.reduce((sum, part) => sum + part, beyond * 2) || 1;
  const reached = (i: number) => (parts.slice(0, i + 1).reduce((sum, part) => sum + part, 0) / total).toFixed(3);

  return (
    <div ref={ref} className="ascent relative" style={{ '--steps': steps.length, '--columns': columns, '--length': end && `${end.y - points[0].y}px` } as CSSProperties}>
      {whole && (
        <svg aria-hidden="true" className="pointer-events-none absolute inset-0 size-full overflow-visible">
          <defs>
            <linearGradient id="ascent-line" gradientUnits="userSpaceOnUse" x1={points[0].x} y1={points[0].y} x2={upwards ? chart!.width + 24 : 0} y2={end.y}>
              <stop stopColor="var(--comet-cool)" />
              <stop offset="0.6" stopColor="var(--type-mid)" />
              <stop offset="0.8" stopColor="var(--comet-warm)" />
              <stop offset="1" stopColor="var(--comet-warm)" stopOpacity={upwards ? 0 : 1} />
            </linearGradient>
            <linearGradient id="ascent-hill" x2="0" y2="1">
              <stop stopColor="var(--comet-cool)" stopOpacity="0.16" />
              <stop offset="0.8" stopColor="var(--comet-cool)" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="ascent-sides"><stop stopColor="#fff" stopOpacity="0" /><stop offset="0.12" stopColor="#fff" /><stop offset="0.8" stopColor="#fff" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></linearGradient>
            <mask id="ascent-fade"><rect y={-60} width={chart!.width} height={chart!.height + 60} fill="url(#ascent-sides)" /></mask>
          </defs>
          {upwards && <path d={`${whole}V${chart!.height}H${points[0].x}Z`} fill="url(#ascent-hill)" mask="url(#ascent-fade)" />}
          <path d={whole} className="ascent-ghost" />
          <path d={whole} pathLength={1} stroke="url(#ascent-line)" className="ascent-line" />
          <path d={whole} pathLength={1} className="ascent-tip" />
          <g className="ascent-lights"><g key={chosen} className="fact-way"><Flow d={`${start}${segments.slice(0, chosen).join('')}`} tone="warm" count={chosen + 1} seconds={3 + chosen * 2} width={2} /></g></g>
        </svg>
      )}
      <ol className="ascent-steps">
        {steps.map((job, i) => (
          <li
            key={`${job.role}-${job.company}`}
            data-on={i === chosen}
            style={{ '--i': i } as CSSProperties}
            onClick={() => choose(i)}
            onPointerEnter={(e) => e.pointerType === 'mouse' && choose(i)}
            className="ascent-step"
          >
            <span aria-hidden="true" data-spot={i} style={{ '--at': reached(i) } as CSSProperties} className="ascent-stop">
              {Array.from({ length: i + 1 }, (_, ring) => <span key={ring} style={{ '--ring': ring } as CSSProperties} className="ascent-ring" />)}
              <span className={`bead size-4 ${job.current ? 'bead-warm' : ''}`} />
            </span>
            <div>
              {job.sketch && <RoleSketch name={job.sketch} />}
              <h3 className="mt-4 text-2xl font-bold lg:max-xl:text-xl">
                <button type="button" aria-pressed={i === chosen} className="min-h-11 text-left lg:min-h-0">{job.role}</button>
              </h3>
              <p className="mt-1 text-lg">{job.company ?? <Placeholder>Add company name</Placeholder>}</p>
              {job.current && <p className="mt-3 font-semibold text-warm">Current position</p>}
              {job.experience && <p className="text-muted">{job.experience}</p>}
              <p className="mt-2 text-muted">{job.dates ?? <Placeholder>Add start date</Placeholder>}</p>
            </div>
            <div className="md:[&_ul]:grid-cols-1">
              <CheckList items={job.duties} columns />
              {job.projects && (
                <p className="mt-3 flex flex-wrap gap-x-5">
                  {job.projects.map(({ slug, label }) => (
                    <Link key={slug} to={`/projects/${slug}`} className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-accent underline decoration-line underline-offset-4 hover:decoration-accent active:decoration-accent">
                      {label}<span className="sr-only">, project details</span><ArrowUpRight size={17} aria-hidden="true" />
                    </Link>
                  ))}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
