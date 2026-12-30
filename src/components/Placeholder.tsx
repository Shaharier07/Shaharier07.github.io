import { PencilLine } from 'lucide-react';
import { site } from '../data/site';

/** A clearly marked gap in the content. Hidden everywhere once `showPlaceholders` is false. */
export const Placeholder = ({ children }: { children: string }) =>
  site.showPlaceholders ? (
    <span className="inline-flex items-center gap-2 rounded border border-dashed border-muted px-2.5 py-1 text-sm text-muted">
      <PencilLine size={15} aria-hidden="true" className="shrink-0" />
      {children}
    </span>
  ) : null;
