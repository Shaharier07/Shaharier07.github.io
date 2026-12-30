import { Check, Copy } from 'lucide-react';
import { useState } from 'react';
import { ContactForm } from '../components/ContactForm';
import { ExternalLink } from '../components/ExternalLink';
import { Section } from '../components/Section';
import { site } from '../data/site';
import { phoneLink } from '../utils/phoneLink.ts';

function CopyEmail() {
  const [copied, setCopied] = useState<boolean | null>(null);
  const copy = () =>
    navigator.clipboard.writeText(site.email).then(() => setCopied(true), () => setCopied(false));
  return (
    <>
      <button type="button" onClick={copy} className="inline-flex min-h-11 items-center gap-2 font-semibold text-accent hover:underline">
        {copied ? <Check size={18} aria-hidden="true" /> : <Copy size={18} aria-hidden="true" />}
        {copied ? 'Copied' : 'Copy address'}
      </button>
      <span role="status" className="sr-only">{copied ? 'Email address copied' : ''}</span>
      {copied === false && <p className="text-fail">The browser blocked copying. Select the address instead.</p>}
    </>
  );
}

export const Contact = () => (
  <Section id="contact" title="Contact me" lead="For SQA Lead, AI-driven testing, Senior SQA Engineer and automation roles, including remote ones, send me a message.">
    <div className="grid gap-14 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
      <dl className="grid content-start gap-6">
        <div>
          <dt className="text-muted">Email</dt>
          <dd><a href={`mailto:${site.email}`} className="text-xl font-bold wrap-anywhere hover:text-accent">{site.email}</a><br /><CopyEmail /></dd>
        </div>
        {site.phone && (
          <div>
            <dt className="text-muted">Phone</dt>
            <dd><a href={phoneLink(site.phone)} className="inline-flex min-h-8 items-center text-xl font-bold hover:text-accent">{site.phone}</a></dd>
          </div>
        )}
        <div><dt className="text-muted">Location</dt><dd className="text-xl font-bold">{site.location}</dd></div>
        <div><dt className="text-muted">Profiles</dt><dd className="mt-1 flex gap-7"><ExternalLink href={site.linkedin}>LinkedIn</ExternalLink><ExternalLink href={site.github}>GitHub</ExternalLink></dd></div>
      </dl>
      <ContactForm />
    </div>
  </Section>
);
