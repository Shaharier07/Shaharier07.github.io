import { CircleCheck, CircleDashed, CircleDot } from 'lucide-react';
import type { ProjectStatus } from '../data/projects';
import { Placeholder } from './Placeholder';

const looks = {
  Completed: { Icon: CircleCheck, className: 'text-pass' },
  Ongoing: { Icon: CircleDot, className: 'text-warm' },
  Planned: { Icon: CircleDashed, className: 'text-muted' },
};

/** Keeps a month and its year on one line. */
const keepDates = (text: string) => text.replace(/([A-Z][a-z]{2}) (\d{4})/g, '$1\u00a0$2');

export function StatusTag({ status, period }: { status: ProjectStatus | null; period?: string }) {
  if (!status && period) return <span className="block font-semibold text-balance text-accent">{keepDates(period)}</span>;
  if (!status) return <Placeholder>Set status: Completed, Ongoing or Planned</Placeholder>;
  const { Icon, className } = looks[status];
  return (
    <span className={`inline-flex items-center gap-2 font-semibold ${className}`}>
      <Icon size={18} aria-hidden="true" />
      {status}
      {period && <span className="font-normal text-muted">{period}</span>}
    </span>
  );
}
