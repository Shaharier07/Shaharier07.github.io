import { ArrowUpRight, Check, Copy, Mail, MapPin, Phone } from 'lucide-react';
import { useState, type ComponentType, type CSSProperties, type PointerEvent } from 'react';
import { Lines } from '../components/connect/Lines';
import { ContactForm } from '../components/ContactForm';
import { GitHubIcon, LinkedInIcon } from '../components/icons';
import { useSpots } from '../components/journey/wires';
import { Section } from '../components/Section';
import { site } from '../data/site';
import { useCycle } from '../hooks/useCycle';
import { useLive } from '../hooks/useLive';
import { phoneLink } from '../utils/phoneLink.ts';

/** On the line of the label, so that the email has the same two lines as every other way. */
function CopyEmail() {
  const [copied, setCopied] = useState<boolean | null>(null);
  const copy = () =>
    navigator.clipboard.writeText(site.email).then(() => setCopied(true), () => setCopied(false));
  return (
    <>
      <dd className="reach-copy">
        <button type="button" onClick={copy} className="inline-flex items-end gap-1.5 text-[0.9375rem] font-semibold text-accent hover:underline active:underline">
          {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          {copied ? 'Copied' : 'Copy address'}
        </button>
        <span role="status" className="sr-only">{copied ? 'Email address copied' : ''}</span>
      </dd>
      {copied === false && <dd className="reach-note text-fail">The browser blocked copying. Select the address instead.</dd>}
    </>
  );
}

type Way = { id: string; label: string; Icon: ComponentType; text: string; href?: string; profile?: boolean };
const handle = (url: string) => url.split('/').filter(Boolean).at(-1)!;

const ways: Way[] = [
  { id: 'email', label: 'Email', Icon: Mail, text: site.email, href: `mailto:${site.email}` },
  ...(site.phone ? [{ id: 'phone', label: 'Phone', Icon: Phone, text: site.phone, href: phoneLink(site.phone) }] : []),
  { id: 'location', label: 'Location', Icon: MapPin, text: site.location },
  { id: 'linkedin', label: 'LinkedIn', Icon: LinkedInIcon, text: handle(site.linkedin), href: site.linkedin, profile: true },
  { id: 'github', label: 'GitHub', Icon: GitHubIcon, text: handle(site.github), href: site.github, profile: true },
];

/** The text and its icon. They share one grid row, which keeps them on one line at every width. */
function Row({ i, way: { label, Icon, text, href, profile } }: { i: number; way: Way }) {
  const content = (
    <>
      <span data-spot={`text-${i}`} className="reach-text">
        {profile && <span className="sr-only">{label}: </span>}
        <span className={profile ? 'reach-profile' : undefined}>{text}</span>
        {profile && <><ArrowUpRight size={17} aria-hidden="true" className="shrink-0" /><span className="sr-only">(opens in a new tab)</span></>}
      </span>
      <span data-spot={`icon-${i}`} aria-hidden="true" className="reach-node"><Icon /></span>
    </>
  );
  if (!href) return <div className="reach-row">{content}</div>;
  return <a href={href} className="reach-row" {...(profile && { target: '_blank', rel: 'noopener noreferrer' })}>{content}</a>;
}

export function Contact() {
  const { ref: stage, live } = useLive<HTMLDivElement>();
  const { ref, chart } = useSpots<HTMLDivElement>();
  // The lines light up in turn until the visitor points at one or starts to write.
  const [step, choose, running] = useCycle(ways.length, live, 3000);
  const [pointed, setPointed] = useState(-1);
  const [trip, setTrip] = useState({ sent: false, runs: 0 });
  const lit = pointed >= 0 ? pointed : trip.sent ? 0 : running ? step : -1;

  const events = (i: number) => {
    const point = () => {
      choose(i);
      setPointed(i);
    };
    return {
      onPointerEnter: point,
      onFocus: point,
      onPointerLeave: (e: PointerEvent) => e.pointerType === 'mouse' && setPointed(-1),
      onBlur: () => setPointed(-1),
    };
  };

  return (
    <Section id="contact" title="Contact me" lead="For SQA Lead, AI-driven testing, Senior SQA Engineer and automation roles, including remote ones, send me a message.">
      <div ref={stage} data-stage="">
        <div ref={ref} className="reach" style={{ '--ways': ways.length } as CSSProperties}>
          {chart && <Lines chart={chart} ways={ways.length} lit={lit} runs={trip.runs} />}
          <dl data-spot="list" className="reach-ways">
            {ways.map((way, i) => (
              <div key={way.id} data-lit={lit === i || undefined} className={`reach-way reach-${way.id}`} {...events(i)}>
                <dt>{way.label}</dt>
                <dd className="reach-value"><Row i={i} way={way} /></dd>
                {way.id === 'email' && <CopyEmail />}
              </div>
            ))}
          </dl>
          <div className="reach-form" onFocus={() => choose(0)}>
            <ContactForm runs={trip.runs} onSend={(sent) => setTrip((t) => ({ sent, runs: t.runs + Number(sent) }))} />
          </div>
        </div>
      </div>
    </Section>
  );
}
