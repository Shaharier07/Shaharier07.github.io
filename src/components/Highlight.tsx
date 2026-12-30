type Props = { text: string; words: readonly string[]; className?: string };

/** Colours the given words inside a text, so that texts can stay plain in src/data. Words that do not occur are ignored. */
export function Highlight({ text, words, className = 'type-key' }: Props) {
  const parts: { value: string; key: boolean }[] = [{ value: text, key: false }];
  for (const word of words) {
    const i = parts.findIndex((p) => !p.key && p.value.includes(word));
    if (i < 0) continue;
    const { value } = parts[i];
    const at = value.indexOf(word);
    parts.splice(i, 1, { value: value.slice(0, at), key: false }, { value: word, key: true }, { value: value.slice(at + word.length), key: false });
  }
  return parts.map((p, i) => (p.key ? <span key={i} className={className}>{p.value}</span> : p.value));
}
