import { ButtonLink } from '../components/Button';

export const NotFoundPage = () => (
  <section className="shell grid min-h-[65vh] content-center justify-items-start gap-5 py-20">
    <h1 className="text-[clamp(2rem,1.3rem+3vw,3.4rem)] font-bold tracking-tight">This page does not exist</h1>
    <p className="text-lg text-muted">Expected a page, got nothing. The address may have changed or been mistyped.</p>
    <ButtonLink href="/">Go to the home page</ButtonLink>
  </section>
);
