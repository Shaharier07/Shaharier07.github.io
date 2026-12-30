import type { ReactNode } from 'react';

type Props = { id: string; title: string; lead?: ReactNode; children: ReactNode };

export const Section = ({ id, title, lead, children }: Props) => (
  <section id={id} tabIndex={-1} aria-labelledby={`${id}-title`} className="py-16 md:py-24">
    <div className="shell">
      <div className="mb-10 max-w-3xl md:mb-14">
        <h2 id={`${id}-title`} className="text-[clamp(1.95rem,1.4rem+2.2vw,3.25rem)] font-semibold tracking-tight">{title}</h2>
        {lead && <p className="mt-4 text-lg text-muted">{lead}</p>}
      </div>
      {children}
    </div>
  </section>
);
