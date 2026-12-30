import { Check } from 'lucide-react';

export const CheckList = ({ items, columns = false }: { items: string[]; columns?: boolean }) => (
  <ul className={`grid gap-x-8 gap-y-2.5 text-pretty ${columns ? 'sm:grid-cols-2' : ''}`}>
    {items.map((item) => (
      <li key={item} className="flex gap-3">
        <Check size={19} aria-hidden="true" className="mt-1 shrink-0 text-pass" />
        {item}
      </li>
    ))}
  </ul>
);
