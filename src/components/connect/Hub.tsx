import { Check, Mail, Send } from 'lucide-react';

const turn = 2 * Math.PI * 25;

/** Where all lines meet. Its ring closes part by part with every field of the form that is complete. */
export const Hub = ({ ready, sent, direct }: { ready: boolean[]; sent: boolean; direct: boolean }) => {
  const Icon = sent ? Check : direct ? Send : Mail;
  const part = turn / ready.length;
  return (
    <span aria-hidden="true" data-spot="hub" className="link-hub" data-complete={sent || ready.every(Boolean) || undefined}>
      <svg viewBox="0 0 56 56">
        {ready.map((done, i) => (
          <circle
            key={i} cx="28" cy="28" r="25" data-on={sent || done || undefined}
            strokeDasharray={`${(part - 7).toFixed(2)} ${(turn - part + 7).toFixed(2)}`} strokeDashoffset={(-i * part - 3.5).toFixed(2)}
          />
        ))}
      </svg>
      <Icon size={20} />
    </span>
  );
};
