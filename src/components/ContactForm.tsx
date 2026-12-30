import { Mail, Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { site } from '../data/site';
import { Button } from './Button';

const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT;

type Fields = { name: string; email: string; message: string };
type Errors = Partial<Fields>;
type State = 'idle' | 'sending' | 'sent' | 'drafted' | 'failed';

const empty: Fields = { name: '', email: '', message: '' };

function validate(v: Fields): Errors {
  const errors: Errors = {};
  if (!v.name.trim()) errors.name = 'Enter your name.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) errors.email = 'Enter an email address like name@company.com.';
  if (v.message.trim().length < 10) errors.message = 'Write a message of at least 10 characters.';
  return errors;
}

const inputClass =
  'mt-1.5 block w-full rounded-xl border border-line bg-well px-3.5 py-3 text-ink hover:border-muted aria-invalid:border-fail';

/** Posts to VITE_CONTACT_ENDPOINT when it is set. Otherwise it opens a ready-to-send email. */
export function ContactForm() {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<State>('idle');

  const set = (key: keyof Fields) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    if (errors[key]) setErrors((x) => ({ ...x, [key]: undefined }));
  };

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const found = validate(values);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      setState('idle');
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    if (!endpoint) {
      const subject = `Message from ${values.name.trim()}`;
      const body = `${values.message.trim()}\n\n${values.name.trim()}\n${values.email.trim()}`;
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      setState('drafted');
      return;
    }
    if (new FormData(form).get('_gotcha')) return;
    setState('sending');
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(values),
      });
      if (!res.ok) throw new Error(String(res.status));
      setValues(empty);
      setState('sent');
    } catch {
      setState('failed');
    }
  }

  const field = (key: keyof Fields) => ({
    id: `contact-${key}`,
    name: key,
    value: values[key],
    onChange: set(key),
    'aria-invalid': errors[key] ? true : undefined,
    'aria-describedby': errors[key] ? `contact-${key}-error` : undefined,
    className: inputClass,
  });
  const error = (key: keyof Fields) =>
    errors[key] && <p id={`contact-${key}-error`} className="mt-1.5 font-medium text-fail">{errors[key]}</p>;

  const messages: Record<State, string> = {
    idle: '',
    sending: '',
    sent: 'Your message was sent. I will reply to the address you gave.',
    drafted: `Your email app should now show the message, ready to send. If nothing opened, write to ${site.email}.`,
    failed: `The message was not sent. Try again, or write to ${site.email}. Your text is still here.`,
  };

  return (
    <form noValidate onSubmit={onSubmit} className="glass grid gap-5 rounded-2xl p-6 sm:p-8" aria-label="Contact form">
      <div className="grid gap-5 sm:grid-cols-2">
        <div><label htmlFor="contact-name" className="font-semibold">Name</label><input type="text" autoComplete="name" {...field('name')} />{error('name')}</div>
        <div><label htmlFor="contact-email" className="font-semibold">Your email</label><input type="email" autoComplete="email" {...field('email')} />{error('email')}</div>
      </div>
      <div><label htmlFor="contact-message" className="font-semibold">Message</label><textarea rows={6} {...field('message')} />{error('message')}</div>
      <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden="true" aria-label="Leave empty" className="hidden" />
      <div>
        <Button type="submit" disabled={state === 'sending'}>
          {endpoint ? <Send size={18} aria-hidden="true" /> : <Mail size={18} aria-hidden="true" />}
          {!endpoint ? 'Open in email app' : state === 'sending' ? 'Sending' : 'Send message'}
        </Button>
        <p role="status" className={`mt-3 ${state === 'failed' ? 'text-fail' : 'text-ink'}`}>{messages[state]}</p>
      </div>
    </form>
  );
}
