import { apiRequests } from '../../data/apiRequests';
import { Flow } from '../Flow';
import { Box, Caption, Part, Screen, Token, Wall, iso, path, type SceneProps } from './kit';

const apis = ['Booking', 'Student'] as const;
/** The two APIs stand side by side on the server. */
const places = { Booking: [0, 0], Student: [168, 0] } as const;
const origin = { x: 142, y: 96 };
const fields = [22, 42, 62, 82];
/** What a request does to the record: which of its fields change, and whether the record is there afterwards. */
const changes: Record<string, number[]> = { POST: [0, 1, 2, 3], PUT: [0, 1, 2, 3], PATCH: [2] };

/** The record of one API: a sheet with four fields on its platform. */
function Store({ api, method, on }: { api: (typeof apis)[number]; method: string | null; on: boolean }) {
  const [x, y] = places[api];
  const changed = (on && method && changes[method]) || [];
  return (
    <g transform={`translate(${iso(x, y).join(' ')})`}>
      <Part on={on}>
        <Box at={[0, 0, -20]} size={[128, 128, 20]} />
        <path d={`${path(iso(14, 14), iso(114, 14), iso(114, 114), iso(14, 114))}Z`} className="record-seat" />
        <g className="record" data-method={on ? method : null} key={on ? method : 'rest'}>
          <Box at={[14, 14, 0]} size={[100, 100, 10]} />
          {fields.map((f, i) => <path key={f} d={path(iso(28, f + 12, 10), iso(i % 2 ? 80 : 98, f + 12, 10))} className="record-field" data-changed={changed.includes(i)} />)}
        </g>
        {on && method === 'GET' && <path d={`${path(iso(14, 14, 10), iso(114, 14, 10), iso(114, 114, 10), iso(14, 114, 10))}Z`} className="record-copy" />}
        {on && method === 'KEY' && (
          <Wall at={[30, 74, 12]} h={56}>
            <path d="M14 26V16a16 16 0 0 1 32 0v10" className="record-lock" /><rect x="6" y="26" width="48" height="32" rx="6" fill="url(#project-warm)" /><path d="M30 38v8" stroke="#3a1804" strokeWidth="5" />
          </Wall>
        )}
      </Part>
    </g>
  );
}

/** The ten requests of the two collections. The chosen one goes to its API, changes the record there and comes back with an answer. */
export function Requests({ stages, step, choose, large }: SceneProps) {
  const request = apiRequests[step];
  const method = request.name === 'Authentication' ? 'KEY' : request.method;
  const [tx, ty] = iso(places[request.api as 'Booking'][0] + 64, 128);
  const [x, y] = [origin.x + tx, origin.y + ty];
  return (
    <div className="requests">
      <ol aria-label="Requests in the collections">
        {apiRequests.map((r, i) => (
          <li key={r.name} data-on={i === step} data-first={i > 0 && r.api !== apiRequests[i - 1].api}>
            <button type="button" aria-pressed={i === step} onClick={() => choose(i)}>
              <span className="request-method">{r.method}</span> <span>{r.name}</span> <span className="request-api">{r.api}</span>
            </button>
            {large && <p>{stages[i].text}</p>}
          </li>
        ))}
      </ol>
      <div className="requests-stage">
        <svg viewBox="0 0 420 448" aria-hidden="true" className="block w-full overflow-visible">
          <Flow key={`go${step}`} d={`M176 366C176 320 ${x - 14} 330 ${x - 14} ${y + 8}`} seconds={1.6} width={2} />
          <Flow key={`back${step}`} d={`M${x + 14} ${y + 8}C${x + 14} 330 206 330 206 366`} tone="warm" seconds={1.6} width={2} />
          <g transform={`translate(${origin.x} ${origin.y})`}>
            {apis.map((api) => <Store key={api} api={api} on={api === request.api} method={method} />)}
          </g>
          <Screen x={128} y={340} w={126} h={76} lines="M42 24H106M42 44H92M42 60H70">
            <path d="M16 18h10M16 24h10M16 30h10" className="project-pane-key" />
          </Screen>
          <Part on={step === 9}>
            <Screen x={316} y={304} w={92} h={122} lines="M14 18H52">
              {apiRequests.map((r, i) => <path key={r.name} d={`M14 ${34 + i * 8.6}H${i < 6 ? 78 : 64}`} className="report-line" data-run={i <= step} />)}
            </Screen>
          </Part>
          <Flow d="M254 380H316" active={false} />
          <Token points={[[176, 356], [x - 14, y + 4]]} seconds={0.9} />
        </svg>
        <p style={{ left: '14%', top: '6%' }}>Booking API</p>
        <p style={{ left: '86%', top: '26%' }}>Student API</p>
        <p style={{ left: '45.5%', top: '96.5%' }}>Collection</p>
        <p style={{ left: '86%', top: '98.5%' }}>Report</p>
      </div>
      {!large && <Caption stages={stages} step={step} />}
    </div>
  );
}
