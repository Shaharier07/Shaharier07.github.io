import { useId } from 'react';

type Props<T extends string> = {
  legend: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

/** A small either/or switch built on radio buttons, so arrow keys work. */
export function Segmented<T extends string>({ legend, options, value, onChange }: Props<T>) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="mb-1.5 text-sm text-muted">{legend}</legend>
      <div className="inline-flex flex-wrap rounded-full border border-line bg-well p-1">
        {options.map((o) => (
          <label
            key={o.value}
            className="relative flex min-h-9 cursor-pointer items-center rounded-full px-3 pointer-coarse:min-h-11 sm:px-3.5 text-[0.9375rem] text-muted transition-colors hover:text-ink active:text-ink has-checked:bg-marker has-checked:font-semibold has-checked:text-marker-ink has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
          >
            <input
              type="radio"
              name={name}
              value={o.value}
              checked={o.value === value}
              onChange={() => onChange(o.value)}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
            {o.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
