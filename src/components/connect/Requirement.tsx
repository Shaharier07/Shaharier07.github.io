/** What a requirement looks like at each stop of the bridge, from the first message to the checked product. */
const forms = [
  <><path d="M12 13h32a5 5 0 0 1 5 5v17a5 5 0 0 1-5 5H27l-9 8v-8h-6a5 5 0 0 1-5-5V18a5 5 0 0 1 5-5Z" /><path d="M16 23h24M16 31h14" /></>,
  <><rect x="11" y="6" width="34" height="44" rx="5" />{[17, 28, 39].map((y) => <g key={y}><circle cx="19.5" cy={y} r="2.6" /><path d={`M27 ${y}h11`} /></g>)}</>,
  <>
    <rect x="11" y="6" width="34" height="44" rx="5" />
    <path d="M27 17h11M27 39h11M18 28h20" />
    <circle cx="31" cy="28" r="4.2" className="requirement-solid" />
    <path d="m17 17 2.2 2.2 3.6-4.2M17 39l2.2 2.2 3.6-4.2" className="requirement-pass" />
  </>,
  <>
    <rect x="7" y="7" width="17" height="17" rx="4" /><rect x="7" y="32" width="17" height="17" rx="4" /><rect x="32" y="32" width="17" height="17" rx="4" />
    <rect x="32" y="7" width="17" height="17" rx="4" className="requirement-solid" />
    <path d="M24 15.5h8M24 40.5h8M15.5 24v8M40.5 24v8" />
  </>,
  <>
    <path d="M44.5 14.5A21 21 0 1 0 49 28M45.5 6v9h-9" />
    <path d="M28 19v11M28 37v.1" className="requirement-fault" />
    <path d="m20 28.5 6 6 10.5-12" className="requirement-fixed" />
  </>,
  <><path d="m28 5 19 7v14c0 12-8 20-19 25C17 46 9 38 9 26V12Z" /><path d="m19.5 28 6.5 6.5L37.5 21" className="requirement-pass" /></>,
];

/** The thing that crosses the bridge. It changes its form at every stop, and its colour from the client's light to the light of quality. */
export const Requirement = ({ stage }: { stage: number }) => (
  <span className="requirement" style={{ '--part': `${stage * 20}%` } as React.CSSProperties}>
    <svg viewBox="0 0 56 56" aria-hidden="true">
      {forms.map((form, i) => <g key={i} data-on={i === stage || undefined}>{form}</g>)}
    </svg>
  </span>
);
