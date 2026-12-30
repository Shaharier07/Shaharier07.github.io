import type { AnchorHTMLAttributes, ButtonHTMLAttributes } from 'react';
import { Link } from 'react-router';

const base =
  'inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full px-6 text-base font-semibold transition duration-150 motion-safe:active:scale-[0.97]';
const variants = {
  primary: 'bg-marker text-marker-ink shadow-[inset_0_-10px_18px_-12px_rgb(0_0_0/0.35)] hover:opacity-85 active:opacity-75',
  secondary: 'border border-line bg-panel text-ink hover:border-accent hover:text-accent active:border-accent active:text-accent',
};
type Variant = { variant?: keyof typeof variants };

export const Button = ({ variant = 'primary', className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & Variant) => (
  <button type="button" className={`${base} ${variants[variant]} ${className}`} {...rest} />
);

/** Internal paths use the router. Files and other sites use a normal link. */
export function ButtonLink({
  href, variant = 'primary', className = '', ...rest
}: AnchorHTMLAttributes<HTMLAnchorElement> & Variant & { href: string }) {
  const classes = `${base} ${variants[variant]} ${className}`;
  if (href.startsWith('/') && !('download' in rest)) return <Link to={href} className={classes} {...rest} />;
  return <a href={href} className={classes} {...rest} />;
}
