import type { HTMLAttributes, ReactNode } from 'react';
import { useLive } from '../hooks/useLive';

type Props = HTMLAttributes<HTMLDivElement> & { children: ReactNode };

/** A place for a moving picture inside a section. Everything in it rests while it is off screen. */
export function Stage({ children, ...rest }: Props) {
  const { ref } = useLive<HTMLDivElement>();
  return <div ref={ref} data-stage="" {...rest}>{children}</div>;
}
