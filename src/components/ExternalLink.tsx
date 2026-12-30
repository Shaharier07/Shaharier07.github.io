import { ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';

export const ExternalLink = ({ href, children }: { href: string; children: ReactNode }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="inline-flex min-h-6 items-center gap-1 font-semibold text-accent underline decoration-line decoration-2 underline-offset-4 hover:decoration-accent"
  >
    {children}
    <ArrowUpRight size={17} aria-hidden="true" className="shrink-0" />
    <span className="sr-only">(opens in a new tab)</span>
  </a>
);
